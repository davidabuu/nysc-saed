import { createContext, useContext } from 'react'
import type { Session } from './authApi'

interface AuthContextValue {
  session: Session | null
  logIn: (session: Session) => void
  logOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}