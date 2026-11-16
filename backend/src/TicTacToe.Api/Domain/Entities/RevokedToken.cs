namespace TicTacToe.Api.Domain.Entities;

/// <summary>JWT revoked by logout; the row is needed only until the token expires.</summary>
public class RevokedToken
{
    public string Jti { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }
}
