using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Domain.Enums;

namespace TicTacToe.Api.Data.Configurations;

public class GameSessionConfiguration : IEntityTypeConfiguration<GameSession>
{
    public void Configure(EntityTypeBuilder<GameSession> builder)
    {
        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_GameSessions_Board_Length",
                $"char_length(\"Board\") = {GameSession.BoardSize}");

            // Same rule as GameSession.Start, enforced by the database too: difficulty exists only in bot games.
            t.HasCheckConstraint(
                "CK_GameSessions_BotDifficulty_Mode",
                $"(\"Mode\" = '{GameMode.VsBot}') = (\"BotDifficulty\" IS NOT NULL)");
        });

        builder.HasKey(g => g.Id);

        // Enums stored as text: readable in the DB and safe if enum members are reordered.
        builder.Property(g => g.Mode)
            .HasConversion<string>()
            .HasMaxLength(16)
            .IsRequired();

        builder.Property(g => g.BotDifficulty)
            .HasConversion<string>()
            .HasMaxLength(16);

        builder.Property(g => g.OwnerSymbol)
            .HasConversion<string>()
            .HasMaxLength(1)
            .IsRequired();

        builder.Property(g => g.Status)
            .HasConversion<string>()
            .HasMaxLength(16)
            .IsRequired();

        builder.Property(g => g.CurrentTurn)
            .HasConversion<string>()
            .HasMaxLength(1)
            .IsRequired();

        builder.Property(g => g.Board)
            .HasMaxLength(GameSession.BoardSize)
            .IsFixedLength()
            .IsRequired();

        builder.Property(g => g.CreatedAt)
            .IsRequired();

        builder.HasOne(g => g.Owner)
            .WithMany(u => u.GameSessions)
            .HasForeignKey(g => g.OwnerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Serves the history query: the user's finished games, newest finished first.
        builder.HasIndex(g => new { g.OwnerId, g.FinishedAt });
    }
}
