using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Tests.Domain;

public class GameBotTests
{
    // Boards are written row by row; '-' is an empty cell. The bot plays O, the player X moves first.

    private const string EmptyBoard = "---------";

    private static readonly Lazy<IReadOnlyList<string>> PositionsWithBotToMove = new(CollectPositionsWithBotToMove);

    [Fact]
    public void Hard_NeverLoses_AgainstEveryPossiblePlayerStrategy()
    {
        // Every X move is tried, and so is every move Hard may pick (it chooses at random among equally good moves),
        // so this walks through every game that can be played against Hard.
        var outcomes = new Dictionary<GameStatus, int>();
        PlayAllGamesAgainstHard(EmptyBoard, outcomes);

        Assert.False(outcomes.ContainsKey(GameStatus.XWon), $"X won {outcomes.GetValueOrDefault(GameStatus.XWon)} games.");
        Assert.True(outcomes.GetValueOrDefault(GameStatus.Draw) > 0);
        // A careless player loses, so the bot is not just playing for a draw.
        Assert.True(outcomes.GetValueOrDefault(GameStatus.OWon) > 0);
    }

    [Theory]
    // O completes the middle row instead of blocking the top row or playing elsewhere.
    [InlineData("XX-" + "OO-" + "X--", 5)]
    // O completes the diagonal 2-4-6.
    [InlineData("XXO" + "-O-" + "-X-", 6)]
    public void Hard_TakesImmediateWin(string board, int winningCell)
    {
        Assert.Equal([winningCell], GameBot.GetCandidateMoves(board, PlayerSymbol.O, BotDifficulty.Hard));
    }

    [Fact]
    public void Medium_AlwaysWinsWhenItCan_AndOtherwiseAlwaysBlocks()
    {
        var checkedWins = 0;
        var checkedBlocks = 0;

        foreach (var board in PositionsWithBotToMove.Value)
        {
            var candidates = GameBot.GetCandidateMoves(board, PlayerSymbol.O, BotDifficulty.Medium);
            var winningCells = CellsCompletingLine(board, PlayerSymbol.O);
            var threatCells = CellsCompletingLine(board, PlayerSymbol.X);

            if (winningCells.Count > 0)
            {
                // Finishing the game beats blocking: a won game cannot be lost.
                Assert.Equal(winningCells, candidates);
                checkedWins++;
            }
            else if (threatCells.Count > 0)
            {
                // With two threats (a fork) only one can be blocked, but the bot still blocks one of them.
                Assert.Equal(threatCells, candidates);
                checkedBlocks++;
            }
            else
            {
                Assert.Equal(FreeCells(board), candidates);
            }
        }

        Assert.True(checkedWins > 0);
        Assert.True(checkedBlocks > 0);
    }

    [Theory]
    [InlineData("XX-" + "-O-" + "---", 2)]   // block the top row
    [InlineData("X--" + "XO-" + "---", 6)]   // block the left column
    [InlineData("OO-" + "XX-" + "X--", 2)]   // win rather than block 5
    public void Medium_ChooseMove_FinishesOrBlocks(string board, int expected)
    {
        var bot = new GameBot(new Random(1));

        for (var i = 0; i < 20; i++)
        {
            Assert.Equal(expected, bot.ChooseMove(board, PlayerSymbol.O, BotDifficulty.Medium));
        }
    }

    [Fact]
    public void Easy_OnlyPlaysFreeCells()
    {
        var bot = new GameBot(new Random(2026));

        foreach (var board in PositionsWithBotToMove.Value)
        {
            Assert.Equal(FreeCells(board), GameBot.GetCandidateMoves(board, PlayerSymbol.O, BotDifficulty.Easy));

            var move = bot.ChooseMove(board, PlayerSymbol.O, BotDifficulty.Easy);
            Assert.Equal('-', board[move]);
        }
    }

    [Fact]
    public void Easy_ChoosesDifferentCells()
    {
        // Random, not "always the first free cell".
        var bot = new GameBot(new Random(7));
        var moves = Enumerable.Range(0, 50)
            .Select(_ => bot.ChooseMove("X--------", PlayerSymbol.O, BotDifficulty.Easy))
            .ToHashSet();

        Assert.True(moves.Count > 1);
        Assert.DoesNotContain(0, moves);
    }

    [Theory]
    [InlineData(BotDifficulty.Easy)]
    [InlineData(BotDifficulty.Medium)]
    [InlineData(BotDifficulty.Hard)]
    public void ChooseMove_FinishedGame_Throws(BotDifficulty difficulty)
    {
        var bot = new GameBot(new Random(1));

        Assert.Throws<InvalidOperationException>(() => bot.ChooseMove("XXX" + "OO-" + "---", PlayerSymbol.O, difficulty));
        Assert.Throws<InvalidOperationException>(() => bot.ChooseMove("XOX" + "XOO" + "OXX", PlayerSymbol.O, difficulty));
    }

    private static void PlayAllGamesAgainstHard(string board, Dictionary<GameStatus, int> outcomes)
    {
        foreach (var xCell in FreeCells(board))
        {
            var afterX = Place(board, xCell, PlayerSymbol.X);
            if (Record(afterX, outcomes)) continue;

            foreach (var oCell in GameBot.GetCandidateMoves(afterX, PlayerSymbol.O, BotDifficulty.Hard))
            {
                var afterO = Place(afterX, oCell, PlayerSymbol.O);
                if (Record(afterO, outcomes)) continue;

                PlayAllGamesAgainstHard(afterO, outcomes);
            }
        }
    }

    /// <returns>True if the game is over.</returns>
    private static bool Record(string board, Dictionary<GameStatus, int> outcomes)
    {
        var status = GameRules.Evaluate(board);
        if (status == GameStatus.InProgress) return false;

        outcomes[status] = outcomes.GetValueOrDefault(status) + 1;
        return true;
    }

    /// <summary>Every unfinished position reachable in a real game where it is O's turn.</summary>
    private static IReadOnlyList<string> CollectPositionsWithBotToMove()
    {
        var result = new HashSet<string>();
        Visit(EmptyBoard, PlayerSymbol.X);
        return result.ToList();

        void Visit(string board, PlayerSymbol toMove)
        {
            if (GameRules.Evaluate(board) != GameStatus.InProgress) return;
            if (toMove == PlayerSymbol.O && !result.Add(board)) return;

            foreach (var cell in FreeCells(board))
            {
                Visit(Place(board, cell, toMove), GameRules.Opponent(toMove));
            }
        }
    }

    private static List<int> CellsCompletingLine(string board, PlayerSymbol symbol) =>
        FreeCells(board)
            .Where(cell => GameRules.FindWinningLine(Place(board, cell, symbol)) is not null)
            .ToList();

    private static List<int> FreeCells(string board) =>
        Enumerable.Range(0, 9).Where(i => board[i] == '-').ToList();

    private static string Place(string board, int cell, PlayerSymbol symbol)
    {
        var cells = board.ToCharArray();
        cells[cell] = GameRules.ToCell(symbol);
        return new string(cells);
    }
}
