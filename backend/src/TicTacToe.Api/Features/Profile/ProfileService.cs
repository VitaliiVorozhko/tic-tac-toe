using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Profile;

public class ProfileService(AppDbContext db)
{
    public async Task<ProfileDto> GetAsync(Guid userId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw new NotFoundException("User not found.");

        var stats = await GetStatsAsync(userId, ct);
        return new ProfileDto(user.Id, user.Username, user.DisplayName, user.CreatedAt, stats);
    }

    public async Task<ProfileDto> UpdateAsync(Guid userId, UpdateProfileRequest request, CancellationToken ct)
    {
        var displayName = request.DisplayName.Trim();
        if (displayName.Length == 0)
        {
            throw new BadRequestException("Display name cannot be empty.");
        }

        var user = await db.Users.SingleOrDefaultAsync(u => u.Id == userId, ct)
                   ?? throw new NotFoundException("User not found.");

        user.DisplayName = displayName;
        await db.SaveChangesAsync(ct);

        return await GetAsync(userId, ct);
    }

    private async Task<ProfileStatsDto> GetStatsAsync(Guid userId, CancellationToken ct)
    {
        // One GROUP BY query instead of loading all games.
        var countsByStatus = await db.GameSessions
            .Where(g => g.OwnerId == userId && g.Status != GameStatus.InProgress)
            .GroupBy(g => g.Status)
            .Select(group => new { Status = group.Key, Count = group.Count() })
            .ToListAsync(ct);

        int CountOf(GameResult result) => countsByStatus
            .Where(x => GameRules.ResultForOwner(x.Status) == result)
            .Sum(x => x.Count);

        return new ProfileStatsDto(
            GamesPlayed: countsByStatus.Sum(x => x.Count),
            Wins: CountOf(GameResult.Win),
            Losses: CountOf(GameResult.Loss),
            Draws: CountOf(GameResult.Draw));
    }
}
