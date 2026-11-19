using System.ComponentModel.DataAnnotations;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.History;

public class HistoryQuery
{
    public const int MaxPageSize = 50;

    [Range(1, int.MaxValue)]
    public int Page { get; init; } = 1;

    [Range(1, MaxPageSize)]
    public int PageSize { get; init; } = 10;

    /// <summary>Only games with this result for the owner; all results when omitted.</summary>
    [EnumDataType(typeof(GameResult))]
    public GameResult? Result { get; init; }

    /// <summary>Only games of this mode; all modes when omitted.</summary>
    [EnumDataType(typeof(GameMode))]
    public GameMode? Mode { get; init; }
}

/// <param name="Board">The final position, 9 cells row by row: "X", "O" or null; for the mini board.</param>
/// <param name="WinningLine">The three cells of the winning line, or null for a draw.</param>
public record GameHistoryItemDto(
    Guid Id,
    GameMode Mode,
    BotDifficulty? BotDifficulty,
    PlayerSymbol OwnerSymbol,
    GameStatus Status,
    GameResult Result,
    string?[] Board,
    int[]? WinningLine,
    int MovesCount,
    DateTime CreatedAt,
    DateTime FinishedAt);
