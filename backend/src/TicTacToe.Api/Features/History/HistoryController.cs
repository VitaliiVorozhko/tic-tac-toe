using Microsoft.AspNetCore.Mvc;
using TicTacToe.Api.Common;
using TicTacToe.Api.Common.Security;

namespace TicTacToe.Api.Features.History;

[ApiController]
[Route("api/history")]
public class HistoryController(HistoryService historyService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<GameHistoryItemDto>>> Get(
        [FromQuery] HistoryQuery query,
        CancellationToken ct)
    {
        return await historyService.GetFinishedGamesAsync(User.GetUserId(), query, ct);
    }
}
