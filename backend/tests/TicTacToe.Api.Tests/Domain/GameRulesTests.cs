using TicTacToe.Api.Domain;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Tests.Domain;

public class GameRulesTests
{
    // Boards are written row by row; '-' is an empty cell.

    [Theory]
    // rows
    [InlineData("XXX" + "OO-" + "---", new[] { 0, 1, 2 })]
    [InlineData("OO-" + "XXX" + "---", new[] { 3, 4, 5 })]
    [InlineData("OO-" + "---" + "XXX", new[] { 6, 7, 8 })]
    // columns
    [InlineData("XO-" + "XO-" + "X--", new[] { 0, 3, 6 })]
    [InlineData("OX-" + "-X-" + "OX-", new[] { 1, 4, 7 })]
    [InlineData("O-X" + "O-X" + "--X", new[] { 2, 5, 8 })]
    // diagonals
    [InlineData("XO-" + "OX-" + "--X", new[] { 0, 4, 8 })]
    [InlineData("O-X" + "OX-" + "X--", new[] { 2, 4, 6 })]
    public void Evaluate_XCompletesLine_ReturnsXWon(string board, int[] expectedLine)
    {
        Assert.Equal(GameStatus.XWon, GameRules.Evaluate(board));
        Assert.Equal(expectedLine, GameRules.FindWinningLine(board));
    }

    [Theory]
    [InlineData("OOO" + "XX-" + "X--")]
    [InlineData("XXO" + "X-O" + "--O")]
    [InlineData("O-X" + "XOX" + "--O")]
    public void Evaluate_OCompletesLine_ReturnsOWon(string board)
    {
        Assert.Equal(GameStatus.OWon, GameRules.Evaluate(board));
    }

    [Theory]
    [InlineData("---" + "---" + "---")]
    [InlineData("X--" + "---" + "---")]
    [InlineData("XO-" + "-X-" + "--O")]
    [InlineData("XXO" + "OOX" + "XO-")]
    public void Evaluate_NoLineAndEmptyCells_ReturnsInProgress(string board)
    {
        Assert.Equal(GameStatus.InProgress, GameRules.Evaluate(board));
        Assert.Null(GameRules.FindWinningLine(board));
    }

    [Theory]
    [InlineData("XOX" + "XOO" + "OXX")]
    [InlineData("XXO" + "OOX" + "XOX")]
    public void Evaluate_FullBoardWithoutLine_ReturnsDraw(string board)
    {
        Assert.Equal(GameStatus.Draw, GameRules.Evaluate(board));
    }

    [Fact]
    public void Evaluate_FullBoardWithLine_ReturnsWinNotDraw()
    {
        // X wins with the 9th move, which also fills the board.
        const string board = "XOX" + "OXO" + "OXX";

        Assert.Equal(GameStatus.XWon, GameRules.Evaluate(board));
    }

    [Theory]
    [InlineData("")]
    [InlineData("--------")]
    [InlineData("----------")]
    [InlineData("---" + "-A-" + "---")]
    public void Evaluate_InvalidBoard_Throws(string board)
    {
        Assert.Throws<ArgumentException>(() => GameRules.Evaluate(board));
    }

    [Theory]
    [InlineData(GameStatus.XWon, PlayerSymbol.X, GameResult.Win)]
    [InlineData(GameStatus.OWon, PlayerSymbol.X, GameResult.Loss)]
    [InlineData(GameStatus.XWon, PlayerSymbol.O, GameResult.Loss)]
    [InlineData(GameStatus.OWon, PlayerSymbol.O, GameResult.Win)]
    [InlineData(GameStatus.Draw, PlayerSymbol.X, GameResult.Draw)]
    [InlineData(GameStatus.Draw, PlayerSymbol.O, GameResult.Draw)]
    [InlineData(GameStatus.InProgress, PlayerSymbol.X, null)]
    [InlineData(GameStatus.InProgress, PlayerSymbol.O, null)]
    public void ResultForOwner_DependsOnOwnerSide(GameStatus status, PlayerSymbol ownerSymbol, GameResult? expected)
    {
        Assert.Equal(expected, GameRules.ResultForOwner(status, ownerSymbol));
    }

    [Theory]
    [InlineData(SideChoice.X, PlayerSymbol.X)]
    [InlineData(SideChoice.O, PlayerSymbol.O)]
    public void ResolveSide_ExplicitChoice_IsKept(SideChoice choice, PlayerSymbol expected)
    {
        var random = new Random(1);
        for (var i = 0; i < 20; i++)
        {
            Assert.Equal(expected, GameRules.ResolveSide(choice, random));
        }
    }

    [Fact]
    public void ResolveSide_Random_GivesBothSides()
    {
        var random = new Random(2026);
        var sides = Enumerable.Range(0, 100).Select(_ => GameRules.ResolveSide(SideChoice.Random, random)).ToList();

        // A fair coin: both sides appear, and neither dominates.
        Assert.InRange(sides.Count(s => s == PlayerSymbol.X), 30, 70);
        Assert.Contains(PlayerSymbol.O, sides);
    }
}
