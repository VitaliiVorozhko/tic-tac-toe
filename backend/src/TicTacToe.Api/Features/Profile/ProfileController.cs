using Microsoft.AspNetCore.Mvc;
using TicTacToe.Api.Common.Security;

namespace TicTacToe.Api.Features.Profile;

[ApiController]
[Route("api/profile")]
public class ProfileController(ProfileService profileService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ProfileDto>> Get(CancellationToken ct)
    {
        return await profileService.GetAsync(User.GetUserId(), ct);
    }

    [HttpPut]
    public async Task<ActionResult<ProfileDto>> Update(UpdateProfileRequest request, CancellationToken ct)
    {
        return await profileService.UpdateAsync(User.GetUserId(), request, ct);
    }
}
