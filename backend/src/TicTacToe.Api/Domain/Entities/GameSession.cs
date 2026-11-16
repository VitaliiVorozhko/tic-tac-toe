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

    /// <summary>9 cells row by row: 'X', 'O' or <see cref="EmptyCell"/>.</summary>
    public string Board { get; set; } = new(EmptyCell, BoardSize);

    public PlayerSymbol CurrentTurn { get; set; } = PlayerSymbol.X;

    public GameStatus Status { get; set; } = GameStatus.InProgress;

    public DateTime CreatedAt { get; set; }

    public DateTime? FinishedAt { get; set; }

    public List<Move> Moves { get; set; } = [];
}
