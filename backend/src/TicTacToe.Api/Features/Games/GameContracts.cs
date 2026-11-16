using System.ComponentModel.DataAnnotations;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Games;

/// <param name="Position">Nullable, so a missing value is a 400 rather than a move to cell 0.</param>
public record MakeMoveRequest(
    [Required]
    [Range(0, GameSession.BoardSize - 1)]
    int? Position);

public record MoveDto(int Order, int Position, PlayerSymbol Symbol, DateTime CreatedAt);

public record GameDto(
    Guid Id,
    GameMode Mode,
    string?[] Board,
    PlayerSymbol CurrentTurn,
    GameStatus Status,
    GameResult? Result,
    int[]? WinningLine,
    DateTime CreatedAt,
    DateTime? FinishedAt,
    IReadOnlyList<MoveDto> Moves)
{
    public static GameDto From(GameSession game) => new(
        game.Id,
        game.Mode,
        game.Board.Select(c => c == GameSession.EmptyCell ? null : c.ToString()).ToArray(),
        game.CurrentTurn,
        game.Status,
        GameRules.ResultForOwner(game.Status),
        GameRules.FindWinningLine(game.Board),
        game.CreatedAt,
        game.FinishedAt,
        game.Moves
            .OrderBy(m => m.Order)
            .Select(m => new MoveDto(m.Order, m.Position, m.Symbol, m.CreatedAt))
            .ToList());
}
