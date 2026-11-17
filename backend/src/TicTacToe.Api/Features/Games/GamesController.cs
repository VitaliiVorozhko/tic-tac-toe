using Microsoft.AspNetCore.Mvc;
using TicTacToe.Api.Common.Security;

namespace TicTacToe.Api.Features.Games;

[ApiController]
[Route("api/games")]
public class GamesController(GameService gameService) : ControllerBase
{
    // The body is optional (nullable): an empty POST starts a hotseat game.
    [HttpPost]
    public async Task<ActionResult<GameDto>> Create(CreateGameRequest? request, CancellationToken ct)
    {
        var game = await gameService.CreateAsync(User.GetUserId(), request ?? new CreateGameRequest(), ct);
        return CreatedAtAction(nameof(Get), new { id = game.Id }, game);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<GameDto>> Get(Guid id, CancellationToken ct)
    {
        return await gameService.GetAsync(User.GetUserId(), id, ct);
    }

    [HttpPost("{id:guid}/moves")]
    public async Task<ActionResult<GameDto>> MakeMove(Guid id, MakeMoveRequest request, CancellationToken ct)
    {
        return await gameService.MakeMoveAsync(User.GetUserId(), id, request.Position!.Value, ct);
    }
}
