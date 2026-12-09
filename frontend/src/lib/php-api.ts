import 'server-only'

export type PortalUser = {
  id: number | string
  collection: 'users'
  email: string
  name: string
  role: 'reporter' | 'reviewer'
  username: string
}

export type PortalIncident = {
  id: number | string
  reference: string
  title: string
  category: 'phishing' | 'malware' | 'access' | 'data' | 'availability' | 'other'
  severity: 'low' | 'medium' | 'high' | 'critical'
  occurredAt: string
  description: string
  actionsTaken?: string | null
  visibility: 'organisation' | 'private'
  status: 'new' | 'triaged' | 'investigating' | 'contained' | 'closed'
  createdAt: string
}

export const hasPhpBackend = () => Boolean(process.env.PHP_API_BASE_URL?.trim())

export async function phpApi<T>(
  path: string,
  options: {
    body?: unknown
    method?: 'GET' | 'POST'
    token?: string
  } = {},
): Promise<T> {
  const baseURL = process.env.PHP_API_BASE_URL?.trim().replace(/\/+$/, '')
  if (!baseURL) throw new Error('PHP_API_BASE_URL is not configured')

  const response = await fetch(`${baseURL}${path}`, {
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    method: options.method ?? 'GET',
    signal: AbortSignal.timeout(10_000),
  })

  const result = (await response.json().catch(() => null)) as T | { error?: string } | null
  if (!response.ok) {
    const errorMessage =
      typeof result === 'object' && result !== null && 'error' in result && result.error
        ? result.error
        : 'PHP API request failed'
    throw new Error(errorMessage)
  }
  return result as T
}
