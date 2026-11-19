import { i18n } from '@/shared/i18n'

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

/** Texts for specific statuses on a specific screen, e.g. { 401: 'Invalid username or password.' } on login. */
export type ErrorMessageOverrides = Partial<Record<number, string>>

/**
 * A message for the user in the current language. The backend's own text (error.message) is English
 * and is never shown: the message comes from the HTTP status, made more specific by the screen
 * that knows what the request was (`overrides`).
 */
export function getErrorMessage(error: unknown, overrides: ErrorMessageOverrides = {}): string {
  if (isApiError(error)) {
    const override = overrides[error.status]
    if (override) return override
    if (error.status >= 500) return i18n.t('errors.server')

    switch (error.status) {
      case 400:
        return i18n.t('errors.badRequest')
      case 401:
        return i18n.t('errors.unauthorized')
      case 403:
        return i18n.t('errors.forbidden')
      case 404:
        return i18n.t('errors.notFound')
      case 409:
        return i18n.t('errors.conflict')
      case 429:
        return i18n.t('errors.tooManyRequests')
      default:
        return i18n.t('errors.unknown')
    }
  }
  // fetch() rejects with a TypeError when the server cannot be reached at all.
  if (error instanceof TypeError) return i18n.t('errors.network')
  return i18n.t('errors.unknown')
}
