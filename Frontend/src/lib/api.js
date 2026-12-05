const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const API_BASE = `${API_ORIGIN}/api/v1`

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...requestOptions } = options
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const isBlob = typeof Blob !== 'undefined' && body instanceof Blob
  const requestBody = body === undefined
    ? undefined
    : isFormData || isBlob
      ? body
      : JSON.stringify(body)
  let response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...requestOptions,
      credentials: 'include',
      headers: {
        ...(body !== undefined && !isFormData && !isBlob ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: requestBody,
    })
  } catch {
    throw new Error('Could not reach the API service. Check your connection and try again.')
  }

  if (response.status === 502 || response.status === 504) {
    throw new Error('The API service is temporarily unavailable. Please try again later.')
  }

  const text = await response.text()
  let data = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('hirenza:unauthorized'))
    }
    const error = new Error(data.message || `Request failed (${response.status}).`)
    error.status = response.status
    error.retryAfterSeconds = data.retryAfterSeconds
    throw error
  }

  return data
}
