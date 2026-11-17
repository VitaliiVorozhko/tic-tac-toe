using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain;

/// <summary>Pure game rules. Cells are indexed row by row: 0 is top-left, 8 is bottom-right.</summary>
public static class GameRules
{
    public static readonly IReadOnlyList<int[]> WinningLines =
    [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];

    public static char ToCell(PlayerSymbol symbol) => symbol == PlayerSymbol.X ? 'X' : 'O';

    public static PlayerSymbol Opponent(PlayerSymbol symbol) =>
        symbol == PlayerSymbol.X ? PlayerSymbol.O : PlayerSymbol.X;

    public static int[]? FindWinningLine(string board)
    {
        EnsureValidBoard(board);

        foreach (var line in WinningLines)
        {
            var first = board[line[0]];
            if (first != GameSession.EmptyCell && first == board[line[1]] && first == board[line[2]])
            {
                return line;
            }
        }

        return null;
    }

    public static GameStatus Evaluate(string board)
    {
        var winningLine = FindWinningLine(board);
        if (winningLine is not null)
        {
            return board[winningLine[0]] == 'X' ? GameStatus.XWon : GameStatus.OWon;
        }

        // Check the win first: the 9th move can fill the board and win at the same time.
        return board.Contains(GameSession.EmptyCell) ? GameStatus.InProgress : GameStatus.Draw;
    }

    /// <summary>The outcome for the game owner, who played <paramref name="ownerSymbol"/>.</summary>
    public static GameResult? ResultForOwner(GameStatus status, PlayerSymbol ownerSymbol) => status switch
    {
        GameStatus.InProgress => null,
        GameStatus.Draw => GameResult.Draw,
        GameStatus.XWon => ownerSymbol == PlayerSymbol.X ? GameResult.Win : GameResult.Loss,
        GameStatus.OWon => ownerSymbol == PlayerSymbol.O ? GameResult.Win : GameResult.Loss,
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
    };

    /// <summary>Turns the player's choice into a side; <see cref="SideChoice.Random"/> is a coin toss.</summary>
    public static PlayerSymbol ResolveSide(SideChoice choice, Random random) => choice switch
    {
        SideChoice.X => PlayerSymbol.X,
        SideChoice.O => PlayerSymbol.O,
        SideChoice.Random => random.Next(2) == 0 ? PlayerSymbol.X : PlayerSymbol.O,
        _ => throw new ArgumentOutOfRangeException(nameof(choice), choice, null)
    };

    private static void EnsureValidBoard(string board)
    {
        if (board.Length != GameSession.BoardSize ||
            board.Any(c => c != 'X' && c != 'O' && c != GameSession.EmptyCell))
        {
            throw new ArgumentException($"Invalid board: '{board}'.", nameof(board));
        }
    }
}
