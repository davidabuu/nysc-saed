const API_URL = import.meta.env.VITE_API_URL as string

// Render's free plan can take about a minute to wake up.
const TIMEOUT_MS = 90_000
const UPLOAD_TIMEOUT_MS = 10 * 60_000
/** One kind of error for the whole app. Status 0 means we never reached the server. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>
  /** The backend's short name for the problem, such as "user.email_taken". */
  readonly code: string

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string[]> = {},
    code = '',
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.code = code
  }
}

let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

interface Problem {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

async function send(path: string, { method = 'GET', body, signal }: RequestOptions) {
  const headers = new Headers()
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  // For file uploads the browser must set the content type itself.
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) headers.set('Content-Type', 'application/json')

 const timeout = AbortSignal.timeout(isForm ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS)

  try {
    return await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (error) {
    // The person left the page, so this is not a real error.
    if (signal?.aborted) throw error

    throw new ApiError(
      navigator.onLine
        ? 'We could not reach the server. Try again in a moment.'
        : 'You are offline. Check your internet connection and try again.',
      0,
    )
  }
}

async function toApiError(response: Response) {
  const problem = (await response.json().catch(() => ({}))) as Problem
  const fieldErrors = problem.errors ?? {}
  const firstFieldError = Object.values(fieldErrors).flat()[0]

  return new ApiError(
  firstFieldError ?? problem.detail ?? 'Something went wrong on our side. Try again.',
  response.status,
  fieldErrors,
  problem.title,
)
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await send(path, options)
  if (!response.ok) throw await toApiError(response)

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  file: async (path: string, signal?: AbortSignal) => {
  const response = await send(path, { signal })
  if (!response.ok) throw await toApiError(response)
  return response.blob()
},
}