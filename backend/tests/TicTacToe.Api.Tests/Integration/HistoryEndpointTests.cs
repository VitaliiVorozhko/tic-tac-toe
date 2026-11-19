using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using TicTacToe.Api.Common;
using TicTacToe.Api.Domain.Enums;
using TicTacToe.Api.Features.Auth;
using TicTacToe.Api.Features.History;

namespace TicTacToe.Api.Tests.Integration;

public class HistoryEndpointTests(TestApiFactory factory) : IClassFixture<TestApiFactory>
{
    // The API sends enums as strings.
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    [Fact]
    public async Task History_FiltersByResultAndMode_CountsMatchFilter()
    {
        var client = await LoggedInClientAsync();

        // Hotseat, the user plays X, X wins the top row: a win.
        await PlayAsync(client, new { mode = "Hotseat", side = "X" }, 0, 3, 1, 4, 2);
        // Hotseat, the user plays O, X wins the top row: a loss.
        await PlayAsync(client, new { mode = "Hotseat", side = "O" }, 0, 3, 1, 4, 2);
        // Hotseat draw: X O X / X O O / O X X.
        await PlayAsync(client, new { mode = "Hotseat", side = "X" }, 0, 1, 2, 4, 3, 5, 7, 6, 8);
        // A finished bot game (its result depends on the bot's random choices).
        await PlayBotGameToTheEndAsync(client);

        Assert.Equal(4, (await HistoryAsync(client, "")).TotalCount);
        Assert.Equal(3, (await HistoryAsync(client, "mode=Hotseat")).TotalCount);
        Assert.Equal(1, (await HistoryAsync(client, "mode=VsBot")).TotalCount);

        var hotseatWins = await HistoryAsync(client, "result=Win&mode=Hotseat");
        var win = Assert.Single(hotseatWins.Items);
        Assert.Equal((GameResult.Win, PlayerSymbol.X), (win.Result, win.OwnerSymbol));

        var hotseatLosses = await HistoryAsync(client, "result=Loss&mode=Hotseat");
        var loss = Assert.Single(hotseatLosses.Items);
        Assert.Equal((GameResult.Loss, PlayerSymbol.O), (loss.Result, loss.OwnerSymbol));

        var draw = Assert.Single((await HistoryAsync(client, "result=Draw&mode=Hotseat")).Items);
        Assert.Null(draw.WinningLine);
    }

    [Fact]
    public async Task History_ItemCarriesFinalBoardAndWinningLine()
    {
        var client = await LoggedInClientAsync();
        await PlayAsync(client, new { mode = "Hotseat", side = "X" }, 0, 3, 1, 4, 2);

        var item = Assert.Single((await HistoryAsync(client, "")).Items);

        // Row by row, "-" for an empty cell (null in the JSON).
        Assert.Equal("XXX" + "OO-" + "---", string.Concat(item.Board.Select(cell => cell ?? "-")));
        Assert.NotNull(item.WinningLine);
        Assert.Equal([0, 1, 2], item.WinningLine);
        Assert.Equal(5, item.MovesCount);
    }

    [Fact]
    public async Task History_PagesDoNotOverlap()
    {
        var client = await LoggedInClientAsync();
        for (var i = 0; i < 3; i++)
        {
            await PlayAsync(client, new { mode = "Hotseat", side = "X" }, 0, 3, 1, 4, 2);
        }

        var first = await HistoryAsync(client, "page=1&pageSize=2");
        var second = await HistoryAsync(client, "page=2&pageSize=2");

        Assert.Equal(3, first.TotalCount);
        Assert.Equal(2, first.Items.Count);
        Assert.Single(second.Items);
        Assert.Empty(first.Items.Select(g => g.Id).Intersect(second.Items.Select(g => g.Id)));
    }

    [Theory]
    [InlineData("result=Sometimes")]
    [InlineData("mode=Chess")]
    public async Task History_UnknownFilterValue_Returns400(string query)
    {
        var client = await LoggedInClientAsync();

        var response = await client.GetAsync($"/api/history?{query}");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private async Task<HttpClient> LoggedInClientAsync()
    {
        var client = factory.CreateClient();
        var username = $"user{Guid.NewGuid():N}"[..20];
        var response = await client.PostAsJsonAsync("/api/auth/register", new { username, password = "TestPass123!" });
        response.EnsureSuccessStatusCode();
        var auth = (await response.Content.ReadFromJsonAsync<AuthResponse>())!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        return client;
    }

    private static async Task<Guid> CreateGameAsync(HttpClient client, object setup)
    {
        var response = await client.PostAsJsonAsync("/api/games", setup);
        response.EnsureSuccessStatusCode();
        var game = await response.Content.ReadFromJsonAsync<JsonElement>();
        return game.GetProperty("id").GetGuid();
    }

    private static async Task PlayAsync(HttpClient client, object setup, params int[] positions)
    {
        var id = await CreateGameAsync(client, setup);
        foreach (var position in positions)
        {
            var response = await client.PostAsJsonAsync($"/api/games/{id}/moves", new { position });
            response.EnsureSuccessStatusCode();
        }
    }

    /// <summary>Plays the first free cell until the game ends; the bot answers in between.</summary>
    private static async Task PlayBotGameToTheEndAsync(HttpClient client)
    {
        var id = await CreateGameAsync(client, new { mode = "VsBot", difficulty = "Easy", side = "X" });
        for (var position = 0; position < 9; position++)
        {
            var response = await client.PostAsJsonAsync($"/api/games/{id}/moves", new { position });
            if (response.StatusCode == HttpStatusCode.Conflict)
            {
                // Taken by the bot, or the game is already over.
                continue;
            }

            response.EnsureSuccessStatusCode();
        }
    }

    private static async Task<PagedResult<GameHistoryItemDto>> HistoryAsync(HttpClient client, string query)
    {
        var response = await client.GetAsync($"/api/history?{query}");
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<PagedResult<GameHistoryItemDto>>(Json))!;
    }
}
