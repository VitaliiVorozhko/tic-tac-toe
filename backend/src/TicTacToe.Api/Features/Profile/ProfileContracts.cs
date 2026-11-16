using System.ComponentModel.DataAnnotations;
using TicTacToe.Api.Data.Configurations;

namespace TicTacToe.Api.Features.Profile;

public record UpdateProfileRequest(
    [Required]
    [StringLength(UserConfiguration.DisplayNameMaxLength, MinimumLength = 1)]
    string DisplayName);

public record ProfileStatsDto(int GamesPlayed, int Wins, int Losses, int Draws);

public record ProfileDto(
    Guid Id,
    string Username,
    string DisplayName,
    DateTime CreatedAt,
    ProfileStatsDto Stats);
