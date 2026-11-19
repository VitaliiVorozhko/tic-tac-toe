using System.Linq.Expressions;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.History;

/// <summary>
/// History filters as expressions, so EF Core turns them into SQL instead of loading games to filter in memory.
/// "Win" depends on the side the owner played: X won is a win only for an owner who played X.
/// Keep in sync with <see cref="Domain.GameRules.ResultForOwner"/>.
/// </summary>
public static class HistoryFilters
{
    public static Expression<Func<GameSession, bool>> HasResult(GameResult result) => result switch
    {
        GameResult.Win => g =>
            (g.Status == GameStatus.XWon && g.OwnerSymbol == PlayerSymbol.X) ||
            (g.Status == GameStatus.OWon && g.OwnerSymbol == PlayerSymbol.O),
        GameResult.Loss => g =>
            (g.Status == GameStatus.XWon && g.OwnerSymbol == PlayerSymbol.O) ||
            (g.Status == GameStatus.OWon && g.OwnerSymbol == PlayerSymbol.X),
        GameResult.Draw => g => g.Status == GameStatus.Draw,
        _ => throw new ArgumentOutOfRangeException(nameof(result), result, null)
    };

    public static IQueryable<GameSession> Apply(IQueryable<GameSession> games, HistoryQuery query)
    {
        if (query.Result is { } result)
        {
            games = games.Where(HasResult(result));
        }

        if (query.Mode is { } mode)
        {
            games = games.Where(g => g.Mode == mode);
        }

        return games;
    }
}
