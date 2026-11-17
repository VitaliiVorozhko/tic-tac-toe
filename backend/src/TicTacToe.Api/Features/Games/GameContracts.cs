using System.ComponentModel.DataAnnotations;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Games;

/// <summary>An empty body starts a hotseat game where the user plays X, as before modes and sides existed.</summary>
public record CreateGameRequest(
    [EnumDataType(typeof(GameMode))]
    GameMode Mode = GameMode.Hotseat,
    [EnumDataType(typeof(BotDifficulty))]
    BotDifficulty? Difficulty = null,
    [EnumDataType(typeof(SideChoice))]
    SideChoice Side = SideChoice.X) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Mode == GameMode.VsBot && Difficulty is null)
        {
            yield return new ValidationResult("Choose a difficulty for a game against the bot.", [nameof(Difficulty)]);
        }

        if (Mode == GameMode.Hotseat && Difficulty is not null)
        {
            yield return new ValidationResult("A two-player game has no difficulty.", [nameof(Difficulty)]);
        }
    }
}

/// <param name="Position">Nullable, so a missing value is a 400 rather than a move to cell 0.</param>
public record MakeMoveRequest(
    [Required]
    [Range(0, GameSession.BoardSize - 1)]
    int? Position);

public record MoveDto(int Order, int Position, PlayerSymbol Symbol, DateTime CreatedAt);

public record GameDto(
    Guid Id,
    GameMode Mode,
    BotDifficulty? BotDifficulty,
    PlayerSymbol OwnerSymbol,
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
        game.BotDifficulty,
        game.OwnerSymbol,
        game.Board.Select(c => c == GameSession.EmptyCell ? null : c.ToString()).ToArray(),
        game.CurrentTurn,
        game.Status,
        GameRules.ResultForOwner(game.Status, game.OwnerSymbol),
        GameRules.FindWinningLine(game.Board),
        game.CreatedAt,
        game.FinishedAt,
        game.Moves
            .OrderBy(m => m.Order)
            .Select(m => new MoveDto(m.Order, m.Position, m.Symbol, m.CreatedAt))
            .ToList());
}
