import axios from 'axios'

const api = axios.create({
  baseURL: '/'
})

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

export default api

// Ensure Authorization header is applied to every request.
// This covers cases where the in-memory axios defaults weren't set
// (e.g. race between app start and auth initialization).
api.interceptors.request.use((config) => {
  try {
    const existing = config.headers && (config.headers as any)['Authorization']
    if (!existing) {
      const token = localStorage.getItem('lms_auth_token')
      if (token) {
        config.headers = {
          ...(config.headers as any),
          Authorization: `Bearer ${token}`
        } as any
      }
    }
  } catch (e) {
    // ignore
  }
  return config
})
