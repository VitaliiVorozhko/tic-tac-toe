using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Profile;

/// <summary>How many finished games of one mode ended with this status while the owner played this side.</summary>
public record FinishedGamesCount(GameMode Mode, GameStatus Status, PlayerSymbol OwnerSymbol, int Count);

/// <summary>
/// Turns grouped counts into wins/losses/draws. Pure, so it is unit-tested without a database.
/// "XWon" is a win only if the owner played X in that game, so the side is part of the grouping key.
/// </summary>
public static class ProfileStatsCalculator
{
    public static (ProfileStatsDto Total, ProfileStatsByModeDto ByMode) Calculate(IReadOnlyCollection<FinishedGamesCount> counts) =>
        (Summarize(counts),
         new ProfileStatsByModeDto(
             Hotseat: Summarize(counts.Where(c => c.Mode == GameMode.Hotseat)),
             VsBot: Summarize(counts.Where(c => c.Mode == GameMode.VsBot))));

    private static ProfileStatsDto Summarize(IEnumerable<FinishedGamesCount> counts)
    {
        var list = counts.ToList();

        int CountOf(GameResult result) => list
            .Where(c => GameRules.ResultForOwner(c.Status, c.OwnerSymbol) == result)
            .Sum(c => c.Count);

        return new ProfileStatsDto(
            GamesPlayed: list.Sum(c => c.Count),
            Wins: CountOf(GameResult.Win),
            Losses: CountOf(GameResult.Loss),
            Draws: CountOf(GameResult.Draw));
    }
}
