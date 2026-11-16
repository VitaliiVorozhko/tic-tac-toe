using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

namespace TicTacToe.Api.Common.Security;

public static class ClaimsPrincipalExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return Guid.TryParse(value, out var userId)
            ? userId
            : throw new InvalidOperationException("Authenticated user has no valid 'sub' claim.");
    }

    public static string GetTokenId(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(JwtRegisteredClaimNames.Jti)
        ?? throw new InvalidOperationException("Authenticated user has no 'jti' claim.");

    public static DateTime GetTokenExpiresAt(this ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(JwtRegisteredClaimNames.Exp);
        return long.TryParse(value, out var unixSeconds)
            ? DateTimeOffset.FromUnixTimeSeconds(unixSeconds).UtcDateTime
            : throw new InvalidOperationException("Authenticated user has no valid 'exp' claim.");
    }
}
