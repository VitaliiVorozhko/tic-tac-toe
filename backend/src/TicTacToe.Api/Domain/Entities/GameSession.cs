using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain.Entities;

public class GameSession
{
    public const int BoardSize = 9;
    public const char EmptyCell = '-';

    /// <summary>The owner always plays X and moves first; profile statistics are counted for this side.</summary>
    public const PlayerSymbol OwnerSymbol = PlayerSymbol.X;

    /// <summary>In <see cref="GameMode.VsBot"/> the computer plays the other side.</summary>
    public const PlayerSymbol BotSymbol = PlayerSymbol.O;

    public Guid Id { get; set; }

    public Guid OwnerId { get; set; }
    public User Owner { get; set; } = null!;

    public GameMode Mode { get; set; }

    /// <summary>Set only for <see cref="GameMode.VsBot"/> games.</summary>
    public BotDifficulty? BotDifficulty { get; set; }

    /// <summary>9 cells row by row: 'X', 'O' or <see cref="EmptyCell"/>.</summary>
    public string Board { get; set; } = new(EmptyCell, BoardSize);

    public PlayerSymbol CurrentTurn { get; set; } = PlayerSymbol.X;

    public GameStatus Status { get; set; } = GameStatus.InProgress;

    public DateTime CreatedAt { get; set; }

    public DateTime? FinishedAt { get; set; }

    public List<Move> Moves { get; set; } = [];

    public bool IsBotTurn => Mode == GameMode.VsBot && Status == GameStatus.InProgress && CurrentTurn == BotSymbol;

    /// <exception cref="ArgumentException">Difficulty is missing for a bot game or given for a hotseat game.</exception>
    public static GameSession Start(Guid ownerId, GameMode mode, BotDifficulty? botDifficulty, DateTime now)
    {
        if ((mode == GameMode.VsBot) != botDifficulty.HasValue)
        {
            throw new ArgumentException("Bot difficulty must be set for bot games and only for them.", nameof(botDifficulty));
        }

        return new GameSession
        {
            Id = Guid.CreateVersion7(),
            OwnerId = ownerId,
            Mode = mode,
            BotDifficulty = botDifficulty,
            CreatedAt = now
        };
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

        if (IsBotTurn)
        {
            var botPosition = bot.ChooseMove(Board, BotSymbol, BotDifficulty!.Value);
            moves.Add(MakeMove(botPosition, now));
        }

        return moves;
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
