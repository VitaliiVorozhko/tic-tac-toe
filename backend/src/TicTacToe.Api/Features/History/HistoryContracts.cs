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
}

public record GameHistoryItemDto(
    Guid Id,
    GameMode Mode,
    BotDifficulty? BotDifficulty,
    PlayerSymbol OwnerSymbol,
    GameStatus Status,
    GameResult Result,
    int MovesCount,
    DateTime CreatedAt,
    DateTime FinishedAt);
