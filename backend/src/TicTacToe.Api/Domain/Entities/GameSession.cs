using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain.Entities;

public class GameSession
{
    public const int BoardSize = 9;
    public const char EmptyCell = '-';

    public Guid Id { get; set; }

    public Guid OwnerId { get; set; }
    public User Owner { get; set; } = null!;

    public GameMode Mode { get; set; }

    /// <summary>Set only for <see cref="GameMode.VsBot"/> games.</summary>
    public BotDifficulty? BotDifficulty { get; set; }

    /// <summary>
    /// The side of the game owner; the result and profile statistics are counted for it.
    /// In a bot game the bot plays the other side; in a hotseat game the guest does.
    /// X always moves first, whoever plays it. Games created before sides existed have X here.
    /// </summary>
    public PlayerSymbol OwnerSymbol { get; set; } = PlayerSymbol.X;

    public PlayerSymbol BotSymbol => GameRules.Opponent(OwnerSymbol);

    /// <summary>9 cells row by row: 'X', 'O' or <see cref="EmptyCell"/>.</summary>
    public string Board { get; set; } = new(EmptyCell, BoardSize);

    public PlayerSymbol CurrentTurn { get; set; } = PlayerSymbol.X;

    public GameStatus Status { get; set; } = GameStatus.InProgress;

    public DateTime CreatedAt { get; set; }

    public DateTime? FinishedAt { get; set; }

    public List<Move> Moves { get; set; } = [];

    public bool IsBotTurn => Mode == GameMode.VsBot && Status == GameStatus.InProgress && CurrentTurn == BotSymbol;

    /// <summary>
    /// Creates a game. If the bot plays X, it makes the opening move right away,
    /// so a new game never waits for the bot between requests either.
    /// </summary>
    /// <exception cref="ArgumentException">Difficulty is missing for a bot game or given for a hotseat game.</exception>
    public static GameSession Start(
        Guid ownerId,
        GameMode mode,
        BotDifficulty? botDifficulty,
        PlayerSymbol ownerSymbol,
        GameBot bot,
        DateTime now)
    {
        if ((mode == GameMode.VsBot) != botDifficulty.HasValue)
        {
            throw new ArgumentException("Bot difficulty must be set for bot games and only for them.", nameof(botDifficulty));
        }

        var game = new GameSession
        {
            Id = Guid.CreateVersion7(),
            OwnerId = ownerId,
            Mode = mode,
            BotDifficulty = botDifficulty,
            OwnerSymbol = ownerSymbol,
            CreatedAt = now
        };

        game.PlayBotMoveIfDue(bot, now);
        return game;
    }

    /// <summary>
    /// One turn of the player at this screen. In a bot game the bot answers in the same call,
    /// so a game never waits for the bot between requests.
    /// </summary>
    /// <returns>The new moves: the player's move and, if the game goes on, the bot's reply.</returns>
    /// <exception cref="GameRuleException">The move is not allowed.</exception>
    public IReadOnlyList<Move> PlayTurn(int position, GameBot bot, DateTime now)
    {
        if (IsBotTurn)
        {
            throw new GameRuleException("It is the bot's turn.");
        }

        var moves = new List<Move> { MakeMove(position, now) };

        if (PlayBotMoveIfDue(bot, now) is { } botMove)
        {
            moves.Add(botMove);
        }

        return moves;
    }

    private Move? PlayBotMoveIfDue(GameBot bot, DateTime now)
    {
        if (!IsBotTurn)
        {
            return null;
        }

        var position = bot.ChooseMove(Board, BotSymbol, BotDifficulty!.Value);
        return MakeMove(position, now);
    }

    /// <summary>Places the symbol of whoever's turn it is. Low-level: bot games go through <see cref="PlayTurn"/>.</summary>
    /// <exception cref="GameRuleException">The move is not allowed.</exception>
    public Move MakeMove(int position, DateTime now)
    {
        if (Status != GameStatus.InProgress)
        {
            throw new GameRuleException("The game is already finished.");
        }

        if (position is < 0 or >= BoardSize)
        {
            throw new GameRuleException($"Position must be between 0 and {BoardSize - 1}.");
        }

        if (Board[position] != EmptyCell)
        {
            throw new GameRuleException("This cell is already taken.");
        }

        var symbol = CurrentTurn;
        var cells = Board.ToCharArray();
        cells[position] = GameRules.ToCell(symbol);
        Board = new string(cells);

        var move = new Move
        {
            Id = Guid.CreateVersion7(),
            GameSessionId = Id,
            Position = position,
            Symbol = symbol,
            // Filled cells = move number, so previous moves need not be loaded.
            Order = cells.Count(c => c != EmptyCell),
            CreatedAt = now
        };
        Moves.Add(move);

        Status = GameRules.Evaluate(Board);
        if (Status == GameStatus.InProgress)
        {
            CurrentTurn = GameRules.Opponent(symbol);
        }
        else
        {
            FinishedAt = now;
        }

        return move;
    }
}
