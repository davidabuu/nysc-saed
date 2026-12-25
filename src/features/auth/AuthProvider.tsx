import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { setAccessToken } from '../../lib/api'
import type { Session } from './authApi'
import { AuthContext } from './authContext'

const STORAGE_KEY = 'nysc-saed-session'

const millisecondsLeft = (session: Session) => new Date(session.expiresAt).getTime() - Date.now()

function readSavedSession(): Session | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    const session = saved ? (JSON.parse(saved) as Session) : null
    return session && millisecondsLeft(session) > 0 ? session : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(() => {
    const saved = readSavedSession()
    setAccessToken(saved?.accessToken ?? null)
    return saved
  })

  const logIn = useCallback((next: Session) => {
    setAccessToken(next.accessToken)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }, [])

  const logOut = useCallback(() => {
    setAccessToken(null)
    sessionStorage.removeItem(STORAGE_KEY)
    queryClient.clear()
    setSession(null)
  }, [queryClient])

  // Log out by itself when the token expires.
  useEffect(() => {
    if (!session) return
    const timer = setTimeout(logOut, millisecondsLeft(session))
    return () => clearTimeout(timer)
  }, [session, logOut])

  const value = useMemo(() => ({ session, logIn, logOut }), [session, logIn, logOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}