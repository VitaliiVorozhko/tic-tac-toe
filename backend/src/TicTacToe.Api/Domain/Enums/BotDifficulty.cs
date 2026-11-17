namespace TicTacToe.Api.Domain.Enums;

public enum BotDifficulty
{
    /// <summary>Any free cell at random.</summary>
    Easy,

    /// <summary>Wins when it can, blocks the opponent's win, otherwise plays at random.</summary>
    Medium,

    /// <summary>Perfect play (minimax): never loses.</summary>
    Hard
}
