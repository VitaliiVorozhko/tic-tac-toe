using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain.Entities;

public class Move
{
    public Guid Id { get; set; }

    public Guid GameSessionId { get; set; }
    public GameSession GameSession { get; set; } = null!;

    public int Position { get; set; }

    public PlayerSymbol Symbol { get; set; }

    public int Order { get; set; }

    public DateTime CreatedAt { get; set; }
}
