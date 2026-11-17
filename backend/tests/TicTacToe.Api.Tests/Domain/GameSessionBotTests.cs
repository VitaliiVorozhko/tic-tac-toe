using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Tests.Domain;

public class GameSessionBotTests
{
    private static readonly DateTime Now = new(2026, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    private static readonly GameBot Bot = new(new Random(42));

    private static GameSession NewBotGame(
        BotDifficulty difficulty = BotDifficulty.Medium,
        PlayerSymbol ownerSymbol = PlayerSymbol.X) =>
        GameSession.Start(Guid.NewGuid(), GameMode.VsBot, difficulty, ownerSymbol, Bot, Now);

    [Fact]
    public void Start_BotGame_StoresDifficultyAndSide()
    {
        var game = NewBotGame(BotDifficulty.Hard, PlayerSymbol.O);

        Assert.Equal(GameMode.VsBot, game.Mode);
        Assert.Equal(BotDifficulty.Hard, game.BotDifficulty);
        Assert.Equal(PlayerSymbol.O, game.OwnerSymbol);
        Assert.Equal(PlayerSymbol.X, game.BotSymbol);
    }

    [Theory]
    [InlineData(GameMode.VsBot, null)]
    [InlineData(GameMode.Hotseat, BotDifficulty.Easy)]
    public void Start_DifficultyDoesNotMatchMode_Throws(GameMode mode, BotDifficulty? difficulty)
    {
        Assert.Throws<ArgumentException>(() =>
            GameSession.Start(Guid.NewGuid(), mode, difficulty, PlayerSymbol.X, Bot, Now));
    }

    [Fact]
    public void Start_PlayerIsX_BoardStaysEmpty()
    {
        var game = NewBotGame(ownerSymbol: PlayerSymbol.X);

        Assert.Empty(game.Moves);
        Assert.Equal(PlayerSymbol.X, game.CurrentTurn);
    }

    [Theory]
    [InlineData(BotDifficulty.Easy)]
    [InlineData(BotDifficulty.Medium)]
    [InlineData(BotDifficulty.Hard)]
    public void Start_PlayerIsO_BotMovesFirst(BotDifficulty difficulty)
    {
        var game = NewBotGame(difficulty, PlayerSymbol.O);

        var opening = Assert.Single(game.Moves);
        Assert.Equal((PlayerSymbol.X, 1), (opening.Symbol, opening.Order));
        Assert.Equal('X', game.Board[opening.Position]);
        // Now it is the player's turn.
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
        Assert.False(game.IsBotTurn);
    }

    [Fact]
    public void Start_HotseatAsO_NoMoveIsMade()
    {
        // In hotseat the side only says whose result is counted; X (the guest) still moves first.
        var game = GameSession.Start(Guid.NewGuid(), GameMode.Hotseat, botDifficulty: null, PlayerSymbol.O, Bot, Now);

        Assert.Empty(game.Moves);
        Assert.Equal(PlayerSymbol.X, game.CurrentTurn);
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
    public void PlayTurn_PlayerIsO_PlacesOAndBotRepliesWithX()
    {
        var game = NewBotGame(BotDifficulty.Easy, PlayerSymbol.O);
        var free = Enumerable.Range(0, 9).First(i => game.Board[i] == '-');

        var moves = game.PlayTurn(free, Bot, Now);

        Assert.Equal(2, moves.Count);
        Assert.Equal((PlayerSymbol.O, 2), (moves[0].Symbol, moves[0].Order));
        Assert.Equal((PlayerSymbol.X, 3), (moves[1].Symbol, moves[1].Order));
        Assert.Equal(PlayerSymbol.O, game.CurrentTurn);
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
        Assert.Equal(GameResult.Win, GameRules.ResultForOwner(game.Status, game.OwnerSymbol));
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
        Assert.Equal(GameResult.Loss, GameRules.ResultForOwner(game.Status, game.OwnerSymbol));
    }

    [Fact]
    public void PlayTurn_HotseatGame_OnlyOneMove()
    {
        var game = GameSession.Start(Guid.NewGuid(), GameMode.Hotseat, botDifficulty: null, PlayerSymbol.X, Bot, Now);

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
