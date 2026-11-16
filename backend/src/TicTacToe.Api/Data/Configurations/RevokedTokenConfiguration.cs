using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TicTacToe.Api.Domain.Entities;

namespace TicTacToe.Api.Data.Configurations;

public class RevokedTokenConfiguration : IEntityTypeConfiguration<RevokedToken>
{
    public void Configure(EntityTypeBuilder<RevokedToken> builder)
    {
        builder.HasKey(t => t.Jti);

        builder.Property(t => t.Jti)
            .HasMaxLength(64);

        builder.Property(t => t.ExpiresAt)
            .IsRequired();

        // Used to delete expired rows.
        builder.HasIndex(t => t.ExpiresAt);
    }
}
