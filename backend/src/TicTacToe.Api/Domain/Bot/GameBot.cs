using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Domain.Bot;

/// <summary>
/// Computer opponent. Pure logic over a board string: no database, no HTTP.
/// Every level first narrows the free cells down to "good enough" candidates, then picks one at random,
/// so the bot does not play the same game every time.
/// </summary>
public class GameBot(Random random)
{
    /// <exception cref="InvalidOperationException">The game is already over: there is no move to make.</exception>
    public int ChooseMove(string board, PlayerSymbol symbol, BotDifficulty difficulty)
    {
        var candidates = GetCandidateMoves(board, symbol, difficulty);
        return candidates[random.Next(candidates.Count)];
    }

    /// <summary>All moves the bot may pick at this level. Public so tests can check every possible choice.</summary>
    public static IReadOnlyList<int> GetCandidateMoves(string board, PlayerSymbol symbol, BotDifficulty difficulty)
    {
        if (GameRules.Evaluate(board) != GameStatus.InProgress)
        {
            throw new InvalidOperationException("The game is already over.");
        }

        return difficulty switch
        {
            BotDifficulty.Easy => FreeCells(board),
            BotDifficulty.Medium => MediumCandidates(board, symbol),
            BotDifficulty.Hard => BestMoves(board, symbol),
            _ => throw new ArgumentOutOfRangeException(nameof(difficulty), difficulty, null)
        };
    }

    private static List<int> FreeCells(string board) =>
        Enumerable.Range(0, GameSession.BoardSize).Where(i => board[i] == GameSession.EmptyCell).ToList();

    private static List<int> MediumCandidates(string board, PlayerSymbol symbol)
    {
        var winning = WinningMoves(board, symbol);
        if (winning.Count > 0)
        {
            return winning;
        }

        // The opponent's winning cells are exactly the cells we must block.
        var blocking = WinningMoves(board, GameRules.Opponent(symbol));
        return blocking.Count > 0 ? blocking : FreeCells(board);
    }

    /// <summary>Free cells that complete a line of <paramref name="symbol"/> right now.</summary>
    private static List<int> WinningMoves(string board, PlayerSymbol symbol) =>
        FreeCells(board).Where(cell => GameRules.Evaluate(Place(board, cell, symbol)) == WinStatus(symbol)).ToList();

    /// <summary>Moves with the best minimax score. Ties are all returned, so the bot can vary its play.</summary>
    private static List<int> BestMoves(string board, PlayerSymbol symbol)
    {
        var best = new List<int>();
        var bestScore = int.MinValue;

        foreach (var cell in FreeCells(board))
        {
            var score = Minimax(Place(board, cell, symbol), symbol, GameRules.Opponent(symbol), depth: 1);
            if (score > bestScore)
            {
                bestScore = score;
                best.Clear();
            }

            if (score == bestScore)
            {
                best.Add(cell);
            }
        }

        return best;
    }

    /// <summary>
    /// Score of a position for <paramref name="bot"/> when both sides play perfectly: positive = bot wins, 0 = draw.
    /// Depth makes a quick win better than a slow one (and a slow loss better than a quick one),
    /// so the bot finishes the game instead of "playing with its food".
    /// The full tree from an empty board has under 550 000 nodes, so no pruning or caching is needed.
    /// </summary>
    private static int Minimax(string board, PlayerSymbol bot, PlayerSymbol toMove, int depth)
    {
        var status = GameRules.Evaluate(board);
        if (status == WinStatus(bot)) return 10 - depth;
        if (status == WinStatus(GameRules.Opponent(bot))) return depth - 10;
        if (status == GameStatus.Draw) return 0;

        var next = GameRules.Opponent(toMove);
        var scores = FreeCells(board).Select(cell => Minimax(Place(board, cell, toMove), bot, next, depth + 1));
        return toMove == bot ? scores.Max() : scores.Min();
    }

    private static string Place(string board, int cell, PlayerSymbol symbol)
    {
        var cells = board.ToCharArray();
        cells[cell] = GameRules.ToCell(symbol);
        return new string(cells);
    }

    private static GameStatus WinStatus(PlayerSymbol symbol) =>
        symbol == PlayerSymbol.X ? GameStatus.XWon : GameStatus.OWon;
}
