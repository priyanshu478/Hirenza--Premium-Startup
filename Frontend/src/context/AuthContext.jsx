import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const AuthContext = createContext(null)

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('hirenza-user') || 'null')
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser)

  useEffect(() => {
    const clearExpiredSession = () => {
      localStorage.removeItem('hirenza-user')
      setUser(null)
    }
    window.addEventListener('hirenza:unauthorized', clearExpiredSession)
    return () => window.removeEventListener('hirenza:unauthorized', clearExpiredSession)
  }, [])

  const signIn = (nextUser) => {
    localStorage.setItem('hirenza-user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const signOut = async () => {
    try {
      await apiRequest('/user/logout', { method: 'GET' })
    } finally {
      localStorage.removeItem('hirenza-user')
      setUser(null)
    }
  }

  const value = useMemo(() => ({ user, signIn, signOut }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
