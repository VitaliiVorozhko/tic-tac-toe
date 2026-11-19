using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;
using TicTacToe.Api.Features.History;

namespace TicTacToe.Api.Tests.Features;

public class HistoryFiltersTests
{
    private static GameSession Game(GameStatus status, PlayerSymbol ownerSymbol, GameMode mode = GameMode.Hotseat) =>
        new() { Status = status, OwnerSymbol = ownerSymbol, Mode = mode };

    private static readonly GameSession[] AllCombinations =
    [
        Game(GameStatus.XWon, PlayerSymbol.X),
        Game(GameStatus.XWon, PlayerSymbol.O),
        Game(GameStatus.OWon, PlayerSymbol.X),
        Game(GameStatus.OWon, PlayerSymbol.O),
        Game(GameStatus.Draw, PlayerSymbol.X),
        Game(GameStatus.Draw, PlayerSymbol.O),
    ];

    [Theory]
    [InlineData(GameResult.Win)]
    [InlineData(GameResult.Loss)]
    [InlineData(GameResult.Draw)]
    public void HasResult_MatchesResultForOwner(GameResult result)
    {
        // The SQL-friendly filter must agree with the rule used everywhere else for every status and side.
        var filtered = AllCombinations.AsQueryable().Where(HistoryFilters.HasResult(result)).ToList();
        var expected = AllCombinations.Where(g => GameRules.ResultForOwner(g.Status, g.OwnerSymbol) == result).ToList();

        Assert.Equal(expected, filtered);
        Assert.Equal(2, filtered.Count);
    }

    [Fact]
    public void Apply_CombinesResultAndMode()
    {
        var games = new[]
        {
            Game(GameStatus.XWon, PlayerSymbol.X, GameMode.Hotseat),
            Game(GameStatus.OWon, PlayerSymbol.O, GameMode.VsBot),
            Game(GameStatus.OWon, PlayerSymbol.X, GameMode.VsBot),
        }.AsQueryable();

        var botWins = HistoryFilters.Apply(games, new HistoryQuery { Result = GameResult.Win, Mode = GameMode.VsBot }).ToList();
        var all = HistoryFilters.Apply(games, new HistoryQuery()).ToList();

        Assert.Equal([games.ElementAt(1)], botWins);
        Assert.Equal(3, all.Count);
    }
}
