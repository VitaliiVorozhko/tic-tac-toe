using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Tests.Domain;

public class GameSessionTests
{
    private static readonly DateTime Now = new(2026, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    private static GameSession NewGame() =>
        GameSession.Start(Guid.NewGuid(), GameMode.Hotseat, botDifficulty: null, PlayerSymbol.X, new GameBot(new Random(1)), Now);

    private static GameSession Play(params int[] positions)
    {
        var game = NewGame();
        foreach (var position in positions)
        {
            game.MakeMove(position, Now);
        }

        return game;
    }

    [Fact]
    public void Start_CreatesEmptyGameWithXToMove()
    {
        var game = NewGame();

        Assert.Equal("---------", game.Board);
        Assert.Equal(PlayerSymbol.X, game.CurrentTurn);
        Assert.Equal(GameStatus.InProgress, game.Status);
        Assert.Null(game.FinishedAt);
        Assert.Empty(game.Moves);
    }

    [Fact]
    public void MakeMove_PlacesSymbolAndSwitchesTurn()
    {
        var game = NewGame();

        var move = game.MakeMove(4, Now);

        Assert.Equal("----X----", game.Board);
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
        Assert.Equal(PlayerSymbol.X, move.Symbol);
        Assert.Equal(4, move.Position);
        Assert.Equal(1, move.Order);
    }

    [Fact]
    public void MakeMove_PlayersAlternateAndMovesAreNumbered()
    {
        var game = Play(0, 4, 8);

        Assert.Equal("X---O---X", game.Board);
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
        Assert.Equal([1, 2, 3], game.Moves.Select(m => m.Order));
        Assert.Equal([PlayerSymbol.X, PlayerSymbol.O, PlayerSymbol.X], game.Moves.Select(m => m.Symbol));
    }

    [Fact]
    public void MakeMove_WinningMove_FinishesGame()
    {
        // X: 0, 1, 2 (top row); O: 3, 4
        var finishedAt = Now.AddMinutes(1);
        var game = Play(0, 3, 1, 4);

        game.MakeMove(2, finishedAt);

        Assert.Equal(GameStatus.XWon, game.Status);
        Assert.Equal(finishedAt, game.FinishedAt);
        // The turn does not pass to the loser after the game is over.
        Assert.Equal(PlayerSymbol.X, game.CurrentTurn);
    }

    [Fact]
    public void MakeMove_OWins()
    {
        // X: 0, 1, 8; O: 3, 4, 5 (middle row)
        var game = Play(0, 3, 1, 4, 8, 5);

        Assert.Equal(GameStatus.OWon, game.Status);
        Assert.NotNull(game.FinishedAt);
    }

    [Fact]
    public void MakeMove_LastCellWithoutLine_IsDraw()
    {
        // X O X
        // X O O
        // O X X
        var game = Play(0, 1, 2, 4, 3, 5, 7, 6, 8);

        Assert.Equal("XOXXOOOXX", game.Board);
        Assert.Equal(GameStatus.Draw, game.Status);
        Assert.NotNull(game.FinishedAt);
        Assert.Equal(9, game.Moves.Count);
    }

    [Fact]
    public void MakeMove_TakenCell_ThrowsAndKeepsState()
    {
        var game = Play(4);

        var ex = Assert.Throws<GameRuleException>(() => game.MakeMove(4, Now));

        Assert.Contains("taken", ex.Message);
        Assert.Equal("----X----", game.Board);
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
        Assert.Single(game.Moves);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(9)]
    [InlineData(100)]
    public void MakeMove_PositionOutOfRange_Throws(int position)
    {
        var game = NewGame();

        Assert.Throws<GameRuleException>(() => game.MakeMove(position, Now));
        Assert.Empty(game.Moves);
    }

    [Fact]
    public void MakeMove_AfterGameFinished_Throws()
    {
        var game = Play(0, 3, 1, 4, 2); // X won

        var ex = Assert.Throws<GameRuleException>(() => game.MakeMove(8, Now));

        Assert.Contains("finished", ex.Message);
        Assert.Equal(5, game.Moves.Count);
    }
}
