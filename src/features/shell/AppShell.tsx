import { motion } from 'motion/react'
import { LogOut } from 'lucide-react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router'
import logo from '../../assets/logo.png'
import type { Role } from '../auth/authApi'
import { useAuth } from '../auth/authContext'
import { useProfile, type Profile } from '../auth/useProfile'
import { MENU, type MenuItem } from './navigation'
import { SosTracker } from '../sos/SosTracker'
import { SosWatcher } from '../sos/SosWatcher'
/** The office or place this person works from. */
function getOffice(role: Role, profile: Profile | undefined) {
  const state = profile?.state === 'FCT' ? 'FCT' : profile?.state && `${profile.state} State`

  switch (role) {
    case 'NyscNationalHQ':
      return { name: 'National HQ', detail: 'All states' }
    case 'NyscState':
      return { name: state, detail: 'State office' }
    case 'NyscLgi':
      return { name: profile?.lga, detail: state }
    case 'Trainer':
      return { name: 'SAED trainer', detail: state }
    case 'CorpsMember':
      return { name: 'Corps member', detail: state }
    default:
      return { name: 'Welcome', detail: '' }
  }
}

export function AppShell() {
  const { session, logOut } = useAuth()
  const { data: profile } = useProfile()
  const { pathname } = useLocation()

  if (!session) return null

  const menu = MENU[session.role]
  const canOpen = menu.some(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
  if (!canOpen) return <Navigate to={menu[0].to} replace />

  const office = getOffice(session.role, profile)
  const initials = session.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="min-h-dvh bg-linear-to-br from-slate-50 via-white to-slate-100 font-sans text-ink lg:grid lg:grid-cols-[18rem_1fr]">
      {/* Side menu on large screens */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-linear-to-b from-primary via-primary to-emerald-950 text-white shadow-2xl shadow-primary/20 lg:flex">
        {/* Brand header */}
        <div className="relative overflow-hidden border-b border-white/10 px-6 pt-7 pb-6">
          <div className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-sun/10 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
              <img src={logo} alt="NYSC" className="size-8 object-contain" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl leading-tight font-semibold tracking-tight">
                {office.name}
              </p>
              <p className="mt-0.5 truncate text-sm text-white/70">{office.detail}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main menu" className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-xs font-semibold tracking-widest text-white/40 uppercase">
            Menu
          </p>
          <div className="space-y-1">
            {menu.map((item) => (
              <SideLink key={item.to} item={item} />
            ))}
          </div>
        </nav>

        {/* User footer */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2 ring-1 ring-white/10">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sun font-semibold text-ink">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{session.fullName}</p>
              <p className="truncate text-xs text-white/60">Signed in</p>
            </div>
            <LogOutButton onClick={logOut} />
          </div>
        </div>
      </aside>

      {/* Top bar on phones */}
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-linear-to-r from-primary to-emerald-950 px-4 py-3 text-white shadow-lg shadow-primary/20 lg:hidden">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
          <img src={logo} alt="NYSC" className="size-7 object-contain" />
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-display text-lg font-semibold">{office.name}</p>
          <p className="truncate text-xs text-white/70">{session.fullName}</p>
        </div>
        <LogOutButton onClick={logOut} />
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-8 lg:pt-10 lg:pb-16">
        {session?.role === 'CorpsMember' && <SosTracker />}
        {(session?.role === 'NyscNationalHQ' || session?.role === 'NyscState' || session?.role === 'NyscLgi') && <SosWatcher />}
        <Outlet />
      </main>

      {/* Bottom menu on phones */}
      {menu.length > 1 && (
        <nav
          aria-label="Main menu"
          className="fixed inset-x-0 bottom-0 z-20 flex border-t border-ink/10 bg-white/95 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.1)] backdrop-blur-lg pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {menu.map((item) => (
            <BottomLink key={item.to} item={item} />
          ))}
        </nav>
      )}
    </div>
  )
}

function SideLink({ item: { to, label, icon: Icon } }: { item: MenuItem }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sun ${
          isActive ? 'text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="side-menu-marker"
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              className="absolute inset-0 rounded-xl bg-sun shadow-lg shadow-sun/30"
            />
          )}
          <Icon
            size={18}
            aria-hidden
            className={`relative shrink-0 transition-transform group-hover:scale-110 ${
              isActive ? 'text-ink' : ''
            }`}
          />
          <span className="relative truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}

function BottomLink({ item: { to, label, icon: Icon } }: { item: MenuItem }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-xs font-medium transition-colors ${
          isActive ? 'text-primary' : 'text-ink/60'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`rounded-full px-4 py-1 transition-all ${
              isActive ? 'bg-sun text-ink shadow-sm shadow-sun/40' : 'group-hover:bg-ink/5'
            }`}
          >
            <Icon size={20} aria-hidden />
          </span>
          <span className="max-w-full truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}

function LogOutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Log out"
      title="Log out"
      onClick={onClick}
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-sun focus-visible:outline-none"
    >
      <LogOut size={18} aria-hidden />
    </button>
  )
}