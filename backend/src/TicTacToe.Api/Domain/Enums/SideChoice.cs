namespace TicTacToe.Api.Domain.Enums;

/// <summary>The side the player asks for when starting a game. Only the resolved <see cref="PlayerSymbol"/> is stored.</summary>
public enum SideChoice
{
    X,
    O,
    Random
}
