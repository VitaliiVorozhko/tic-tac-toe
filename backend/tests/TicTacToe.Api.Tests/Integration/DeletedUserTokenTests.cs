using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TicTacToe.Api.Data;
using TicTacToe.Api.Features.Auth;

namespace TicTacToe.Api.Tests.Integration;

/// <summary>
/// A token stays cryptographically valid after its user is deleted (or the database is recreated).
/// Every protected endpoint must then answer 401, so the client logs in again, not 404.
/// </summary>
public class DeletedUserTokenTests(TestApiFactory factory) : IClassFixture<TestApiFactory>
{
    [Theory]
    [InlineData("/api/auth/me")]
    [InlineData("/api/profile")]
    [InlineData("/api/history")]
    public async Task ProtectedEndpoint_TokenOfDeletedUser_Returns401(string path)
    {
        var client = factory.CreateClient();
        var auth = await RegisterAsync(client);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);

        // The token works while the user exists.
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync(path)).StatusCode);

        await DeleteUserAsync(auth.User.Id);

        var response = await client.GetAsync(path);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CreateGame_TokenOfDeletedUser_Returns401()
    {
        var client = factory.CreateClient();
        var auth = await RegisterAsync(client);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        await DeleteUserAsync(auth.User.Id);

        var response = await client.PostAsJsonAsync("/api/games", new { mode = "Hotseat" });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Me_TokenOfExistingUser_ReturnsUser()
    {
        var client = factory.CreateClient();
        var auth = await RegisterAsync(client);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);

        var user = await client.GetFromJsonAsync<UserDto>("/api/auth/me");

        Assert.Equal(auth.User.Id, user!.Id);
    }

    private static async Task<AuthResponse> RegisterAsync(HttpClient client)
    {
        var username = $"user{Guid.NewGuid():N}"[..20];
        var response = await client.PostAsJsonAsync("/api/auth/register",
            new { username, password = "TestPass123!", displayName = "Test" });
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<AuthResponse>())!;
    }

    private async Task DeleteUserAsync(Guid userId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Users.Remove(await db.Users.SingleAsync(u => u.Id == userId));
        await db.SaveChangesAsync();
    }
}
