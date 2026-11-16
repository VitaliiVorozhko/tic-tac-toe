using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TicTacToe.Api.Domain.Entities;

namespace TicTacToe.Api.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public const int UsernameMaxLength = 32;
    public const int DisplayNameMaxLength = 64;

    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);

        builder.Property(u => u.Username)
            .HasMaxLength(UsernameMaxLength)
            .IsRequired();

        builder.HasIndex(u => u.Username)
            .IsUnique();

        builder.Property(u => u.PasswordHash)
            .IsRequired();

        builder.Property(u => u.DisplayName)
            .HasMaxLength(DisplayNameMaxLength)
            .IsRequired();

        builder.Property(u => u.CreatedAt)
            .IsRequired();
    }
}
