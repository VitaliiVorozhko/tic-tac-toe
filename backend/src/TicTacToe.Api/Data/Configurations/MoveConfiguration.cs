using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TicTacToe.Api.Domain.Entities;

namespace TicTacToe.Api.Data.Configurations;

public class MoveConfiguration : IEntityTypeConfiguration<Move>
{
    public void Configure(EntityTypeBuilder<Move> builder)
    {
        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_Moves_Position_Range",
                $"\"Position\" >= 0 AND \"Position\" < {GameSession.BoardSize}");
            t.HasCheckConstraint("CK_Moves_Order_Positive", "\"Order\" > 0");
        });

        builder.HasKey(m => m.Id);

        builder.Property(m => m.Symbol)
            .HasConversion<string>()
            .HasMaxLength(1)
            .IsRequired();

        builder.Property(m => m.CreatedAt)
            .IsRequired();

        builder.HasOne(m => m.GameSession)
            .WithMany(g => g.Moves)
            .HasForeignKey(m => m.GameSessionId)
            .OnDelete(DeleteBehavior.Cascade);

        // A cell can be taken only once per game.
        builder.HasIndex(m => new { m.GameSessionId, m.Position })
            .IsUnique();

        // Also rejects concurrent moves: two requests cannot save the same move number.
        builder.HasIndex(m => new { m.GameSessionId, m.Order })
            .IsUnique();
    }
}
