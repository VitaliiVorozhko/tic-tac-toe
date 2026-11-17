using TicTacToe.Api.Domain.Enums;
using TicTacToe.Api.Features.Profile;

namespace TicTacToe.Api.Tests.Features;

public class ProfileStatsCalculatorTests
{
    private static FinishedGamesCount Count(GameMode mode, GameStatus status, PlayerSymbol side, int count) =>
        new(mode, status, side, count);

    [Fact]
    public void Calculate_WinsAndLossesFollowTheOwnersSide()
    {
        var (total, _) = ProfileStatsCalculator.Calculate(
        [
            Count(GameMode.VsBot, GameStatus.XWon, PlayerSymbol.X, 3), // played X, X won: wins
            Count(GameMode.VsBot, GameStatus.XWon, PlayerSymbol.O, 2), // played O, X won: losses
            Count(GameMode.VsBot, GameStatus.OWon, PlayerSymbol.O, 4), // played O, O won: wins
            Count(GameMode.VsBot, GameStatus.OWon, PlayerSymbol.X, 1), // played X, O won: loss
            Count(GameMode.VsBot, GameStatus.Draw, PlayerSymbol.O, 5),
        ]);

        Assert.Equal(new ProfileStatsDto(GamesPlayed: 15, Wins: 7, Losses: 3, Draws: 5), total);
    }

    [Fact]
    public void Calculate_SplitsByMode()
    {
        var (total, byMode) = ProfileStatsCalculator.Calculate(
        [
            Count(GameMode.Hotseat, GameStatus.XWon, PlayerSymbol.X, 2),
            Count(GameMode.Hotseat, GameStatus.XWon, PlayerSymbol.O, 1),
            Count(GameMode.VsBot, GameStatus.OWon, PlayerSymbol.O, 1),
            Count(GameMode.VsBot, GameStatus.Draw, PlayerSymbol.X, 2),
        ]);

        Assert.Equal(new ProfileStatsDto(3, Wins: 2, Losses: 1, Draws: 0), byMode.Hotseat);
        Assert.Equal(new ProfileStatsDto(3, Wins: 1, Losses: 0, Draws: 2), byMode.VsBot);
        Assert.Equal(new ProfileStatsDto(6, Wins: 3, Losses: 1, Draws: 2), total);
    }

    [Fact]
    public void Calculate_NoGames_AllZero()
    {
        var (total, byMode) = ProfileStatsCalculator.Calculate([]);

        var zero = new ProfileStatsDto(0, 0, 0, 0);
        Assert.Equal(zero, total);
        Assert.Equal(zero, byMode.Hotseat);
        Assert.Equal(zero, byMode.VsBot);
    }
}
