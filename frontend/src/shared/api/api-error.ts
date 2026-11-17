/** RFC 9457 ProblemDetails returned by the backend. */
interface ProblemDetails {
  title?: string
  status?: number
  detail?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  readonly title: string
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, title: string, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.title = title
    this.fieldErrors = fieldErrors
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    let problem: ProblemDetails = {}
    try {
      problem = (await response.json()) as ProblemDetails
    } catch {
      // Body is empty or not JSON (e.g. a proxy error page).
    }

    const title = problem.title ?? response.statusText ?? 'Request failed'
    const fieldErrors = problem.errors ?? {}
    const firstFieldError = Object.values(fieldErrors).flat()[0]
    const message = problem.detail ?? firstFieldError ?? title

    return new ApiError(response.status, title, message, fieldErrors)
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message
  if (error instanceof TypeError) return 'Cannot reach the server. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}
