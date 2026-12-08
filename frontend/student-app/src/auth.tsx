import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import api, { setAuthToken } from './api'

interface User {
  email: string
  fullName: string
  roles: string[]
  avatarUrl?: string
  selectedCourse?: string
}

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'lms_auth_token'

function parseJwtPayload(token: string) {
  try {
    const encoded = token.split('.')[1]
    if (!encoded) return null

    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    )
    return JSON.parse(jsonPayload) as { sub?: string; roles?: string[]; full_name?: string }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEY)
    if (savedToken) {
      setAuthToken(savedToken)
      setToken(savedToken)
      fetchMe(savedToken).catch(() => {
        /* ignore failed saved-token fetch */
      })
    } else {
      setLoading(false)
    }
  }, [])

  async function fetchMe(authToken: string) {
    try {
      setLoading(true)
      // ensure the token is applied to subsequent requests
      setAuthToken(authToken)
      const response = await api.get('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })
      // also fetch profile details (avatar, selected course)
      let profileData = {}
      try {
        const p = await api.get('/api/users/me', { headers: { Authorization: `Bearer ${authToken}` } })
        profileData = p.data
      } catch (e) {
        profileData = {}
      }

      setUser({
        email: response.data.sub,
        fullName: response.data.full_name ?? response.data.sub,
        roles: response.data.roles,
        avatarUrl: (profileData as any).avatar_url,
        selectedCourse: (profileData as any).selected_course
      })
      setToken(authToken)
      localStorage.setItem(STORAGE_KEY, authToken)
      setAuthToken(authToken)
    } catch (error) {
      clearSession()
      throw error
    } finally {
      setLoading(false)
    }
  }

  function clearSession() {
    setUser(null)
    setToken(null)
    localStorage.removeItem(STORAGE_KEY)
    setAuthToken(null)
  }

  async function login(email: string, password: string) {
    const response = await api.post('/api/auth/login', { email, password })
    const accessToken = response.data.access_token
    // apply token to API client immediately so /me call is authenticated
    setAuthToken(accessToken)
    try {
      await fetchMe(accessToken)
    } catch (error) {
      const payload = parseJwtPayload(accessToken)
      if (payload?.sub && payload?.roles) {
        setUser({
          email: payload.sub,
          fullName: payload.full_name ?? payload.sub,
          roles: payload.roles,
          avatarUrl: undefined,
          selectedCourse: undefined
        })
        setToken(accessToken)
        localStorage.setItem(STORAGE_KEY, accessToken)
        return
      }
      clearSession()
      throw error
    }
  }

  async function register(email: string, password: string, fullName: string) {
    const response = await api.post('/api/auth/register', { email, password, full_name: fullName })
    const accessToken = response.data.access_token
    // apply token to API client immediately so /me call is authenticated
    setAuthToken(accessToken)
    try {
      await fetchMe(accessToken)
    } catch (error) {
      const payload = parseJwtPayload(accessToken)
      if (payload?.sub && payload?.roles) {
        setUser({
          email: payload.sub,
          fullName: payload.full_name ?? payload.sub,
          roles: payload.roles,
          avatarUrl: undefined,
          selectedCourse: undefined
        })
        setToken(accessToken)
        localStorage.setItem(STORAGE_KEY, accessToken)
        return
      }
      clearSession()
      throw error
    }
  }

  function logout() {
    clearSession()
  }

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
