using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.History;

public class HistoryService(AppDbContext db)
{
    public async Task<PagedResult<GameHistoryItemDto>> GetFinishedGamesAsync(
        Guid userId,
        HistoryQuery query,
        CancellationToken ct)
    {
        var finishedGames = HistoryFilters.Apply(
            db.GameSessions
                .AsNoTracking()
                .Where(g => g.OwnerId == userId && g.Status != GameStatus.InProgress),
            query);

        // The count is for the same filters, so the client knows whether there is more to load.
        var totalCount = await finishedGames.CountAsync(ct);

        var rows = await finishedGames
            // Newest finished first: the client groups games by the day they were finished.
            // Id breaks ties, so pages never overlap or skip a game with the same timestamp.
            .OrderByDescending(g => g.FinishedAt)
            .ThenByDescending(g => g.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(g => new
            {
                g.Id,
                g.Mode,
                g.BotDifficulty,
                g.OwnerSymbol,
                g.Status,
                g.Board,
                MovesCount = g.Moves.Count,
                g.CreatedAt,
                g.FinishedAt
            })
            .ToListAsync(ct);

        // ResultForOwner and FindWinningLine cannot be translated to SQL.
        var items = rows
            .Select(r => new GameHistoryItemDto(
                r.Id,
                r.Mode,
                r.BotDifficulty,
                r.OwnerSymbol,
                r.Status,
                GameRules.ResultForOwner(r.Status, r.OwnerSymbol)!.Value,
                r.Board.Select(c => c == GameSession.EmptyCell ? null : c.ToString()).ToArray(),
                GameRules.FindWinningLine(r.Board),
                r.MovesCount,
                r.CreatedAt,
                r.FinishedAt!.Value))
            .ToList();

        return new PagedResult<GameHistoryItemDto>(items, query.Page, query.PageSize, totalCount);
    }
}
