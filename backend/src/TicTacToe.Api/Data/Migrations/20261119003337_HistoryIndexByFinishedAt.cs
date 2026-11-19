using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TicTacToe.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class HistoryIndexByFinishedAt : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameSessions_OwnerId_CreatedAt",
                table: "GameSessions");

            migrationBuilder.CreateIndex(
                name: "IX_GameSessions_OwnerId_FinishedAt",
                table: "GameSessions",
                columns: new[] { "OwnerId", "FinishedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameSessions_OwnerId_FinishedAt",
                table: "GameSessions");

            migrationBuilder.CreateIndex(
                name: "IX_GameSessions_OwnerId_CreatedAt",
                table: "GameSessions",
                columns: new[] { "OwnerId", "CreatedAt" });
        }
    }
}
