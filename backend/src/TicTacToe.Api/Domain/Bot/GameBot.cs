using System.Collections.Concurrent;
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
            var score = Minimax(Place(board, cell, symbol), symbol);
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
    /// Scores already worked out, shared by all games. The full game tree from an empty board has about
    /// 550 000 nodes, but they are only ~5 500 distinct positions: without this the bot's opening move took
    /// hundreds of milliseconds, with it every move after the first few games is a dictionary lookup.
    /// Thread-safe; if two requests compute the same position at once, both get the same number.
    /// </summary>
    private static readonly ConcurrentDictionary<(string Board, PlayerSymbol Bot), int> Scores = new();

    /// <summary>
    /// Score of a position for <paramref name="bot"/> when both sides play perfectly: positive = bot wins, 0 = draw.
    /// The number of empty cells left makes a quick win better than a slow one (and a slow loss better than
    /// a quick one), so the bot finishes the game instead of "playing with its food". It depends only on
    /// the position itself, which is what lets the score be cached.
    /// </summary>
    private static int Minimax(string board, PlayerSymbol bot) =>
        Scores.GetOrAdd((board, bot), key =>
        {
            var status = GameRules.Evaluate(key.Board);
            var emptyCells = key.Board.Count(c => c == GameSession.EmptyCell);
            if (status == WinStatus(key.Bot)) return 10 + emptyCells;
            if (status == WinStatus(GameRules.Opponent(key.Bot))) return -10 - emptyCells;
            if (status == GameStatus.Draw) return 0;

            var toMove = WhoseTurn(key.Board);
            var scores = FreeCells(key.Board).Select(cell => Minimax(Place(key.Board, cell, toMove), key.Bot));
            return toMove == key.Bot ? scores.Max() : scores.Min();
        });

    /// <summary>X always moves first, so with equal counts it is X's turn.</summary>
    private static PlayerSymbol WhoseTurn(string board) =>
        board.Count(c => c == 'X') == board.Count(c => c == 'O') ? PlayerSymbol.X : PlayerSymbol.O;

    private static string Place(string board, int cell, PlayerSymbol symbol)
    {
        var cells = board.ToCharArray();
        cells[cell] = GameRules.ToCell(symbol);
        return new string(cells);
    }

    private static GameStatus WinStatus(PlayerSymbol symbol) =>
        symbol == PlayerSymbol.X ? GameStatus.XWon : GameStatus.OWon;
}
