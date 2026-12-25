import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import logo from '../../assets/logo.png'
import photo from '../../assets/one.jpg'
import { useAuth } from './authContext'
import { CorpsLoginForm, StaffLoginForm } from './LoginForms'

const TABS = [
  { id: 'corps', label: 'Corps member' },
  { id: 'staff', label: 'Trainer or NYSC staff' },
] as const

type TabId = (typeof TABS)[number]['id']

export function LoginPage() {
  const { session } = useAuth()
  const [tab, setTab] = useState<TabId>('corps')

  if (session) return <Navigate to="/app" replace />

  return (
    <div className="grid min-h-dvh bg-white font-sans text-ink lg:grid-cols-[1.1fr_1fr]">
      {/* Photo side, on computers */}
      <aside className="hidden bg-primary text-white lg:block">
        <div className="sticky top-0 h-dvh overflow-hidden">
          <motion.img
            src={photo}
            alt=""
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-primary via-primary/60 to-primary/10" />

          <div className="relative p-10">
            <div className="flex items-center gap-4">
              <img src={logo} alt="NYSC logo" className="size-16 object-contain" />
              <p className="font-display text-lg leading-tight font-semibold">
                NYSC SAED
                <br />
                &amp; Safety Connect
              </p>
            </div>
            <p className="mt-12 font-display text-6xl leading-[1.05] font-bold tracking-tight">
              Learn.
              <br />
              Earn.
              <span className="block text-sun">Stay safe.</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-col lg:justify-center">
        {/* Green top bar, on phones */}
        <div className="flex items-center gap-3 bg-primary px-5 py-4 text-white lg:hidden">
          <img src={logo} alt="NYSC logo" className="size-12 object-contain" />
          <p className="font-display leading-tight font-semibold">
            NYSC SAED
            <br />
            &amp; Safety Connect
          </p>
        </div>

        <div className="mx-auto w-full max-w-md px-5 py-7 sm:px-0">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
          >
            <ArrowLeft size={18} aria-hidden /> Home
          </Link>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Welcome back</h1>

          {/* Tabs */}
          <div role="group" aria-label="Account type" className="mt-6 flex gap-7 border-b-2 border-ink/15">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`relative min-h-12 cursor-pointer font-semibold ${
                  tab === id ? 'text-primary' : 'text-ink/70 hover:text-ink'
                }`}
              >
                {label}
                {tab === id && (
                  <motion.span
                    layoutId="login-tab"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    className="absolute inset-x-0 -bottom-0.5 h-1 bg-sun"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="mt-7">{tab === 'corps' ? <CorpsLoginForm /> : <StaffLoginForm />}</div>

          {tab === 'staff' && (
            <p className="mt-1 border-t border-ink/15 pt-5">
              Do you have a skill to teach?{' '}
              <Link
                to="/register/trainer"
                className="font-semibold text-primary underline underline-offset-4 hover:text-ink"
              >
                Register as a SAED trainer
              </Link>
            </p>
          )}
        </div>
      </main>
    </div>
  )
}