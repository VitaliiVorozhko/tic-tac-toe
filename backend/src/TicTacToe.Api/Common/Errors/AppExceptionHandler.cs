using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TicTacToe.Api.Domain;

namespace TicTacToe.Api.Common.Errors;

public class AppExceptionHandler(IProblemDetailsService problemDetailsService) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        (int StatusCode, string Title)? mapping = exception switch
        {
            AppException app => (app.StatusCode, app.Title),
            // Valid request that conflicts with the current game state.
            GameRuleException => (StatusCodes.Status409Conflict, "Invalid move"),
            _ => null
        };

        if (mapping is null)
        {
            return false;
        }

        var (statusCode, title) = mapping.Value;
        httpContext.Response.StatusCode = statusCode;

        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = exception.Message
            }
        });
    }
}
