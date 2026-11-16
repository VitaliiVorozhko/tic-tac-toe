using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Features.Games;

public class GameService(AppDbContext db, TimeProvider timeProvider)
{
    public async Task<GameDto> CreateAsync(Guid userId, CancellationToken ct)
    {
        var game = GameSession.Start(userId, GameMode.Hotseat, Now());

        db.GameSessions.Add(game);
        await db.SaveChangesAsync(ct);

        return GameDto.From(game);
    }

    public async Task<GameDto> GetAsync(Guid userId, Guid gameId, CancellationToken ct)
    {
        var game = await FindOwnedGameAsync(userId, gameId, ct);
        return GameDto.From(game);
    }

    public async Task<GameDto> MakeMoveAsync(Guid userId, Guid gameId, int position, CancellationToken ct)
    {
        var game = await FindOwnedGameAsync(userId, gameId, ct);

        // Throws GameRuleException (409) before anything is saved.
        var move = game.MakeMove(position, Now());
        db.Moves.Add(move);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.IsUniqueViolation())
        {
            // Concurrent move: the unique (GameSessionId, Order) index let the other request win.
            throw new ConflictException("The game was changed by another request. Reload the game and try again.");
        }

        return GameDto.From(game);
    }

    // Another user's game is "not found" rather than "forbidden": game ids are not revealed.
    private async Task<GameSession> FindOwnedGameAsync(Guid userId, Guid gameId, CancellationToken ct)
    {
        var game = await db.GameSessions
            .Include(g => g.Moves)
            .SingleOrDefaultAsync(g => g.Id == gameId && g.OwnerId == userId, ct);

        return game ?? throw new NotFoundException("Game not found.");
    }

    private DateTime Now() => timeProvider.GetUtcNow().UtcDateTime;
}
