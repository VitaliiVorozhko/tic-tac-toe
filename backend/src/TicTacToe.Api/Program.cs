using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TicTacToe.Api.Common.Errors;
using TicTacToe.Api.Common.Security;
using TicTacToe.Api.Data;
using TicTacToe.Api.Domain.Bot;
using TicTacToe.Api.Domain.Entities;
using TicTacToe.Api.Features.Auth;
using TicTacToe.Api.Features.Games;
using TicTacToe.Api.Features.History;
using TicTacToe.Api.Features.Profile;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is not configured.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

builder.Services.AddSingleton(TimeProvider.System);
// Random.Shared is thread-safe, so one instance serves all requests: the bot and the coin toss for sides.
builder.Services.AddSingleton(Random.Shared);
builder.Services.AddSingleton<GameBot>();
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddJwtAuthentication();

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<GameService>();
builder.Services.AddScoped<HistoryService>();
builder.Services.AddScoped<ProfileService>();

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<AppExceptionHandler>();

builder.Services.AddControllers()
    // Enums as strings in JSON ("XWon", not 1).
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    // Development only: production applies migrations as a separate deployment step.
    await using (var scope = app.Services.CreateAsyncScope())
    {
        await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    }

    app.MapOpenApi().AllowAnonymous();
}
else
{
    // Locally the API runs over plain HTTP behind the Vite proxy.
    app.UseHttpsRedirection();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
