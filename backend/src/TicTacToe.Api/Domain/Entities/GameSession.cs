using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain.Entities;

public class GameSession
{
    public const int BoardSize = 9;
    public const char EmptyCell = '-';

    /// <summary>The owner always plays X and moves first; profile statistics are counted for this side.</summary>
    public const PlayerSymbol OwnerSymbol = PlayerSymbol.X;

    public Guid Id { get; set; }

    public Guid OwnerId { get; set; }
    public User Owner { get; set; } = null!;

    public GameMode Mode { get; set; }

    /// <summary>9 cells row by row: 'X', 'O' or <see cref="EmptyCell"/>.</summary>
    public string Board { get; set; } = new(EmptyCell, BoardSize);

    public PlayerSymbol CurrentTurn { get; set; } = PlayerSymbol.X;

    public GameStatus Status { get; set; } = GameStatus.InProgress;

    public DateTime CreatedAt { get; set; }

    public DateTime? FinishedAt { get; set; }

    public List<Move> Moves { get; set; } = [];

    public static GameSession Start(Guid ownerId, GameMode mode, DateTime now) => new()
    {
        Id = Guid.CreateVersion7(),
        OwnerId = ownerId,
        Mode = mode,
        CreatedAt = now
    };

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
