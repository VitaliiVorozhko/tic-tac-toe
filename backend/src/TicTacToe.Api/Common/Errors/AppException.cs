namespace TicTacToe.Api.Common.Errors;

public abstract class AppException(string message, int statusCode, string title) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
    public string Title { get; } = title;
}

public class BadRequestException(string message)
    : AppException(message, StatusCodes.Status400BadRequest, "Bad request");

public class UnauthorizedException(string message)
    : AppException(message, StatusCodes.Status401Unauthorized, "Unauthorized")
{
    /// <summary>
    /// A valid token whose user was deleted. The token check already answers 401 for it; this covers the user
    /// being deleted in the middle of a request. 401, not 404: the client must log in again.
    /// </summary>
    public static UnauthorizedException UserNoLongerExists() => new("The user of this token no longer exists.");
}

public class NotFoundException(string message)
    : AppException(message, StatusCodes.Status404NotFound, "Not found");

public class ConflictException(string message)
    : AppException(message, StatusCodes.Status409Conflict, "Conflict");
