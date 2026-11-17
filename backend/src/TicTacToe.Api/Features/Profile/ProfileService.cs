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

        var counts = await GetCountsAsync(userId, ct);

        return new ProfileDto(
            user.Id,
            user.Username,
            user.DisplayName,
            user.CreatedAt,
            Stats: ToStats(counts),
            StatsByMode: new ProfileStatsByModeDto(
                Hotseat: ToStats(counts.Where(c => c.Mode == GameMode.Hotseat)),
                VsBot: ToStats(counts.Where(c => c.Mode == GameMode.VsBot))));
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

    private record StatusCount(GameMode Mode, GameStatus Status, int Count);

    /// <summary>One GROUP BY query instead of loading all games: at most 2 modes × 3 final statuses rows.</summary>
    private async Task<List<StatusCount>> GetCountsAsync(Guid userId, CancellationToken ct)
    {
        return await db.GameSessions
            .Where(g => g.OwnerId == userId && g.Status != GameStatus.InProgress)
            .GroupBy(g => new { g.Mode, g.Status })
            .Select(group => new StatusCount(group.Key.Mode, group.Key.Status, group.Count()))
            .ToListAsync(ct);
    }

    private static ProfileStatsDto ToStats(IEnumerable<StatusCount> counts)
    {
        var list = counts.ToList();

        int CountOf(GameResult result) => list
            .Where(x => GameRules.ResultForOwner(x.Status) == result)
            .Sum(x => x.Count);

        return new ProfileStatsDto(
            GamesPlayed: list.Sum(x => x.Count),
            Wins: CountOf(GameResult.Win),
            Losses: CountOf(GameResult.Loss),
            Draws: CountOf(GameResult.Draw));
    }
}
