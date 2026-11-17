using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.History;

public class HistoryService(AppDbContext db)
{
    public async Task<PagedResult<GameHistoryItemDto>> GetFinishedGamesAsync(
        Guid userId,
        HistoryQuery query,
        CancellationToken ct)
    {
        var finishedGames = db.GameSessions
            .AsNoTracking()
            .Where(g => g.OwnerId == userId && g.Status != GameStatus.InProgress);

        var totalCount = await finishedGames.CountAsync(ct);

        var rows = await finishedGames
            .OrderByDescending(g => g.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(g => new
            {
                g.Id,
                g.Mode,
                g.BotDifficulty,
                g.OwnerSymbol,
                g.Status,
                MovesCount = g.Moves.Count,
                g.CreatedAt,
                g.FinishedAt
            })
            .ToListAsync(ct);

        // ResultForOwner cannot be translated to SQL.
        var items = rows
            .Select(r => new GameHistoryItemDto(
                r.Id,
                r.Mode,
                r.BotDifficulty,
                r.OwnerSymbol,
                r.Status,
                GameRules.ResultForOwner(r.Status, r.OwnerSymbol)!.Value,
                r.MovesCount,
                r.CreatedAt,
                r.FinishedAt!.Value))
            .ToList();

        return new PagedResult<GameHistoryItemDto>(items, query.Page, query.PageSize, totalCount);
    }
}
