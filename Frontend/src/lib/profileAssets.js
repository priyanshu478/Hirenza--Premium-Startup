import { apiRequest } from './api.js'

export async function uploadProfileResume(file) {
  const data = await apiRequest('/user/profile/resume', {
    method: 'POST',
    body: file,
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
    },
  })

  if (!data.user) throw new Error('The server did not return your updated profile.')
  return data.user
}
