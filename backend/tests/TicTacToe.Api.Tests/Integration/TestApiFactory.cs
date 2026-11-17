using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using TicTacToe.Api.Data;

namespace TicTacToe.Api.Tests.Integration;

/// <summary>
/// Runs the real API in memory: the same Program, middleware, authentication and controllers,
/// but with an in-memory database instead of PostgreSQL, so the tests need no Docker.
/// </summary>
public class TestApiFactory : WebApplicationFactory<Program>
{
    // One database per factory, so test classes do not see each other's data.
    private readonly string _databaseName = $"tictactoe-tests-{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Not "Development": that environment applies migrations on startup, which the in-memory provider cannot do.
        builder.UseEnvironment("Testing");

        // Settings that normally come from appsettings.Development.json. Test values only.
        builder.UseSetting("ConnectionStrings:Default", "Host=unused-in-tests");
        builder.UseSetting("Jwt:Key", "test-signing-key-at-least-32-characters-long");

        builder.ConfigureTestServices(services =>
        {
            // Drop the Npgsql registration made in Program, or EF would see two database providers.
            services.RemoveAll<DbContextOptions<AppDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<AppDbContext>>();

            services.AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase(_databaseName));
        });
    }
}

internal static class ServiceCollectionTestExtensions
{
    public static void RemoveAll<T>(this IServiceCollection services)
    {
        foreach (var descriptor in services.Where(d => d.ServiceType == typeof(T)).ToList())
        {
            services.Remove(descriptor);
        }
    }
}
