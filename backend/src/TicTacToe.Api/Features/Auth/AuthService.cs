using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Common.Security;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain.Entities;

namespace TicTacToe.Api.Features.Auth;

public class AuthService(
    AppDbContext db,
    IPasswordHasher<User> passwordHasher,
    JwtTokenService tokenService,
    TimeProvider timeProvider)
{
    private const string InvalidCredentialsMessage = "Invalid username or password.";

    // Hash even for unknown usernames, so response time does not reveal which ones exist.
    private static readonly User DummyUser = new();
    private static readonly string DummyPasswordHash =
        new PasswordHasher<User>().HashPassword(DummyUser, "dummy-password-for-timing");

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var username = NormalizeUsername(request.Username);

        if (await db.Users.AnyAsync(u => u.Username == username, ct))
        {
            throw new ConflictException("Username is already taken.");
        }

        var user = new User
        {
            Id = Guid.CreateVersion7(),
            Username = username,
            DisplayName = string.IsNullOrWhiteSpace(request.DisplayName)
                ? request.Username.Trim()
                : request.DisplayName.Trim(),
            CreatedAt = timeProvider.GetUtcNow().UtcDateTime
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException
                                           {
                                               SqlState: PostgresErrorCodes.UniqueViolation
                                           })
        {
            // Concurrent registration with the same username: the unique index decides.
            throw new ConflictException("Username is already taken.");
        }

        return CreateAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var username = NormalizeUsername(request.Username);
        var user = await db.Users.SingleOrDefaultAsync(u => u.Username == username, ct);

        if (user is null)
        {
            passwordHasher.VerifyHashedPassword(DummyUser, DummyPasswordHash, request.Password);
            throw new UnauthorizedException(InvalidCredentialsMessage);
        }

        var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);

        if (result == PasswordVerificationResult.Failed)
        {
            throw new UnauthorizedException(InvalidCredentialsMessage);
        }

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            // Upgrade hashes created with older hasher settings.
            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync(ct);
        }

        return CreateAuthResponse(user);
    }

    public async Task LogoutAsync(string tokenId, DateTime tokenExpiresAt, CancellationToken ct)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;

        // Expired tokens fail lifetime validation anyway, so their rows are useless.
        await db.RevokedTokens
            .Where(t => t.ExpiresAt < now)
            .ExecuteDeleteAsync(ct);

        db.RevokedTokens.Add(new RevokedToken { Jti = tokenId, ExpiresAt = tokenExpiresAt });
        await db.SaveChangesAsync(ct);
    }

    public async Task<UserDto> GetUserAsync(Guid userId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new UserDto(u.Id, u.Username, u.DisplayName))
            .SingleOrDefaultAsync(ct);

        return user ?? throw new NotFoundException("User not found.");
    }

    // Usernames are case-insensitive.
    private static string NormalizeUsername(string username) => username.Trim().ToLowerInvariant();

    private AuthResponse CreateAuthResponse(User user)
    {
        var token = tokenService.CreateAccessToken(user);
        return new AuthResponse(
            token.Token,
            token.ExpiresAt,
            new UserDto(user.Id, user.Username, user.DisplayName));
    }
}
