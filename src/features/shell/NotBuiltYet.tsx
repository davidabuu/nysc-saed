
import { useLocation } from 'react-router'
import { useAuth } from '../auth/authContext'
import { MENU } from './navigation'

export function NotBuiltYet() {
  const { session } = useAuth()
  const { pathname } = useLocation()
  const page = session && MENU[session.role].find(({ to }) => to === pathname)

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{page?.label}</h1>
      <p className="mt-2 text-lg text-ink/75">We will build this page soon.</p>
    </>
  )
}