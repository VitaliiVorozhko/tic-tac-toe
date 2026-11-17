using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Profile;

public class ProfileService(AppDbContext db)
{
    public async Task<ProfileDto> GetAsync(Guid userId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw UnauthorizedException.UserNoLongerExists();

        var counts = await GetCountsAsync(userId, ct);
        var (total, byMode) = ProfileStatsCalculator.Calculate(counts);

        return new ProfileDto(user.Id, user.Username, user.DisplayName, user.CreatedAt, total, byMode);
    }

    public async Task<ProfileDto> UpdateAsync(Guid userId, UpdateProfileRequest request, CancellationToken ct)
    {
        var displayName = request.DisplayName.Trim();
        if (displayName.Length == 0)
        {
            throw new BadRequestException("Display name cannot be empty.");
        }

        var user = await db.Users.SingleOrDefaultAsync(u => u.Id == userId, ct)
                   ?? throw UnauthorizedException.UserNoLongerExists();

        user.DisplayName = displayName;
        await db.SaveChangesAsync(ct);

        return await GetAsync(userId, ct);
    }

    /// <summary>
    /// One GROUP BY query instead of loading all games: at most 2 modes × 3 final statuses × 2 sides = 12 rows.
    /// </summary>
    private async Task<List<FinishedGamesCount>> GetCountsAsync(Guid userId, CancellationToken ct)
    {
        return await db.GameSessions
            .Where(g => g.OwnerId == userId && g.Status != GameStatus.InProgress)
            .GroupBy(g => new { g.Mode, g.Status, g.OwnerSymbol })
            .Select(group => new FinishedGamesCount(group.Key.Mode, group.Key.Status, group.Key.OwnerSymbol, group.Count()))
            .ToListAsync(ct);
    }
}
