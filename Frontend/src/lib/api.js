const API_BASE = '/api/v1'

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...requestOptions } = options
  let response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...requestOptions,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the backend. Start the Backend server on port 2000 and try again.')
  }

  if (response.status === 502 || response.status === 504) {
    throw new Error('The Backend server is unavailable. Start it on port 2000, then retry.')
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
    const error = new Error(data.message || `Request failed (${response.status}).`)
    error.status = response.status
    throw error
  }

  return data
}
