using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TicTacToe.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddOwnerSymbol : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "OwnerSymbol",
                table: "GameSessions",
                type: "character varying(1)",
                maxLength: 1,
                nullable: false,
                // Every game created before sides existed was played by the owner as X.
                defaultValue: "X");

            // The default only backfills existing rows; new games always get their side from the code.
            migrationBuilder.Sql("ALTER TABLE \"GameSessions\" ALTER COLUMN \"OwnerSymbol\" DROP DEFAULT;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OwnerSymbol",
                table: "GameSessions");
        }
    }
}
