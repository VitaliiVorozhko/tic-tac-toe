using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Entities;

namespace TicTacToe.Api.Features.Games;

public class GameService(AppDbContext db, GameBot bot, Random random, TimeProvider timeProvider)
{
    public async Task<GameDto> CreateAsync(Guid userId, CreateGameRequest request, CancellationToken ct)
    {
        // Random is decided here, on the server: the client only says what it wants.
        var ownerSymbol = GameRules.ResolveSide(request.Side, random);
        // If the bot plays X, Start also makes its opening move; the move is saved together with the game.
        var game = GameSession.Start(userId, request.Mode, request.Difficulty, ownerSymbol, bot, Now());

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
        // In a bot game this is the player's move plus the bot's reply, saved together in one transaction.
        var moves = game.PlayTurn(position, bot, Now());
        db.Moves.AddRange(moves);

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
