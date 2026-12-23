const base = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(code, status) {
    super(code)
    this.code = code
    this.status = status
  }
}

/** Calls the server. A sleeping free server can take a minute to answer, hence the long timeout. */
export async function api(path, { method = 'GET', body, adminKey } = {}) {
  let response
  try {
    response = await fetch(base + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(adminKey && { 'X-Admin-Key': adminKey }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(90_000),
    })
  } catch {
    throw new ApiError('network', 0)
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (response.ok) return data
  throw new ApiError(response.status === 429 ? 'rate_limited' : (data?.error ?? 'network'), response.status)
}

/** Wakes the server as soon as someone opens the site. */
export const wakeServer = () => fetch(`${base}/health`).catch(() => {})

/** A unique id per order. crypto.randomUUID is missing on plain http (testing from a phone). */
export const newId = () =>
  crypto.randomUUID?.() ??
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16))
