using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Tests.Domain;

public class GameSessionBotTests
{
    private static readonly DateTime Now = new(2026, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    private static readonly GameBot Bot = new(new Random(42));

    private static GameSession NewBotGame(BotDifficulty difficulty = BotDifficulty.Medium) =>
        GameSession.Start(Guid.NewGuid(), GameMode.VsBot, difficulty, Now);

    [Fact]
    public void Start_BotGame_StoresDifficulty()
    {
        var game = NewBotGame(BotDifficulty.Hard);

        Assert.Equal(GameMode.VsBot, game.Mode);
        Assert.Equal(BotDifficulty.Hard, game.BotDifficulty);
    }

    [Theory]
    [InlineData(GameMode.VsBot, null)]
    [InlineData(GameMode.Hotseat, BotDifficulty.Easy)]
    public void Start_DifficultyDoesNotMatchMode_Throws(GameMode mode, BotDifficulty? difficulty)
    {
        Assert.Throws<ArgumentException>(() => GameSession.Start(Guid.NewGuid(), mode, difficulty, Now));
    }

    [Fact]
    public void PlayTurn_BotGame_BotRepliesInTheSameTurn()
    {
        var game = NewBotGame();

        var moves = game.PlayTurn(4, Bot, Now);

        Assert.Equal(2, moves.Count);
        Assert.Equal((PlayerSymbol.X, 4, 1), (moves[0].Symbol, moves[0].Position, moves[0].Order));
        Assert.Equal((PlayerSymbol.O, 2), (moves[1].Symbol, moves[1].Order));
        Assert.Equal('O', game.Board[moves[1].Position]);
        Assert.Equal(PlayerSymbol.X, game.CurrentTurn);
        Assert.False(game.IsBotTurn);
    }

    [Fact]
    public void PlayTurn_PlayerWins_BotDoesNotMove()
    {
        // Easy plays at random, so the position is set up move by move with the low-level MakeMove.
        var game = NewBotGame(BotDifficulty.Easy);
        game.MakeMove(0, Now); // X
        game.MakeMove(3, Now); // O
        game.MakeMove(1, Now); // X
        game.MakeMove(4, Now); // O

        var moves = game.PlayTurn(2, Bot, Now);

        Assert.Single(moves);
        Assert.Equal(GameStatus.XWon, game.Status);
    }

    [Fact]
    public void PlayTurn_BotFinishesGame_PlayerLoses()
    {
        // O threatens the middle row; X ignores it and Medium takes the win.
        var game = NewBotGame(BotDifficulty.Medium);
        game.MakeMove(0, Now); // X
        game.MakeMove(3, Now); // O
        game.MakeMove(8, Now); // X
        game.MakeMove(4, Now); // O

        var moves = game.PlayTurn(1, Bot, Now);

        Assert.Equal(5, moves[1].Position);
        Assert.Equal(GameStatus.OWon, game.Status);
        Assert.Equal(GameResult.Loss, GameRules.ResultForOwner(game.Status));
    }

    [Fact]
    public void PlayTurn_HotseatGame_OnlyOneMove()
    {
        var game = GameSession.Start(Guid.NewGuid(), GameMode.Hotseat, botDifficulty: null, Now);

        var moves = game.PlayTurn(4, Bot, Now);

        Assert.Single(moves);
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
    }

    [Fact]
    public void PlayTurn_WhenItIsTheBotsTurn_Throws()
    {
        var game = NewBotGame();
        game.MakeMove(4, Now); // X moved without the bot answering

        Assert.Throws<GameRuleException>(() => game.PlayTurn(0, Bot, Now));
        Assert.Single(game.Moves);
    }
}
