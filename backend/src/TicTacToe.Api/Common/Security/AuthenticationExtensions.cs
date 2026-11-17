using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using TicTacToe.Api.Data;

namespace TicTacToe.Api.Common.Security;

public static class AuthenticationExtensions
{
    public static IServiceCollection AddJwtAuthentication(this IServiceCollection services)
    {
        // Fail fast at startup if the Jwt section is missing or invalid.
        services.AddOptions<JwtOptions>()
            .BindConfiguration(JwtOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services.AddSingleton<JwtTokenService>();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer();

        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtOptions>>((bearer, jwtOptions) =>
            {
                var jwt = jwtOptions.Value;

                // Keep short claim names ("sub", "jti") instead of mapping them to XML URIs.
                bearer.MapInboundClaims = false;

                bearer.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = JwtTokenService.CreateSigningKey(jwt.Key),
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30),
                    NameClaimType = JwtRegisteredClaimNames.UniqueName
                };

                bearer.Events = new JwtBearerEvents
                {
                    // A valid signature and lifetime are not enough: the token must not be revoked by logout,
                    // and its user must still exist (deleted account, recreated database). Failing here makes
                    // every protected endpoint answer 401, so the client knows to log in again,
                    // instead of each endpoint answering 404 "user not found" in its own way.
                    OnTokenValidated = async context =>
                    {
                        var jti = context.Principal?.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
                        if (string.IsNullOrEmpty(jti))
                        {
                            context.Fail("Token has no jti claim.");
                            return;
                        }

                        var sub = context.Principal?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
                        if (!Guid.TryParse(sub, out var userId))
                        {
                            context.Fail("Token has no valid sub claim.");
                            return;
                        }

                        var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
                        var ct = context.HttpContext.RequestAborted;

                        if (await db.RevokedTokens.AnyAsync(t => t.Jti == jti, ct))
                        {
                            context.Fail("Token has been revoked.");
                            return;
                        }

                        if (!await db.Users.AnyAsync(u => u.Id == userId, ct))
                        {
                            context.Fail("The user of this token no longer exists.");
                        }
                    }
                };
            });

        // Secure by default: endpoints require authentication unless marked [AllowAnonymous].
        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build());

        return services;
    }
}
