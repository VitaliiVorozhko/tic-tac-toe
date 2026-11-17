using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TicTacToe.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddBotDifficulty : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BotDifficulty",
                table: "GameSessions",
                type: "character varying(16)",
                maxLength: 16,
                nullable: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_GameSessions_BotDifficulty_Mode",
                table: "GameSessions",
                sql: "(\"Mode\" = 'VsBot') = (\"BotDifficulty\" IS NOT NULL)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_GameSessions_BotDifficulty_Mode",
                table: "GameSessions");

            migrationBuilder.DropColumn(
                name: "BotDifficulty",
                table: "GameSessions");
        }
    }
}
