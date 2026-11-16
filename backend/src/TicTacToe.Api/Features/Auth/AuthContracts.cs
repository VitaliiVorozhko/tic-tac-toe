using System.ComponentModel.DataAnnotations;

namespace TicTacToe.Api.Features.Auth;

public record RegisterRequest(
    [Required]
    [RegularExpression("^[a-zA-Z0-9_]{3,32}$",
        ErrorMessage = "Username must be 3-32 characters: latin letters, digits or underscore.")]
    string Username,

    [Required]
    [StringLength(100, MinimumLength = 8)]
    string Password,

    [StringLength(64)]
    string? DisplayName);

public record LoginRequest(
    [Required] string Username,
    [Required] string Password);

public record UserDto(Guid Id, string Username, string DisplayName);

public record AuthResponse(string AccessToken, DateTime ExpiresAt, UserDto User);
