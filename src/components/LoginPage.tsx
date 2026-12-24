import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, CircleCheck, Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../assets/logo.png'
import photo from '../assets/one.jpg'
import { DEMO_ACCOUNTS, type DemoAccount, type LoginTab } from '../data/demoAccounts'

const TABS: { id: LoginTab; label: string }[] = [
  { id: 'corps', label: 'Corps member' },
  { id: 'other', label: 'Trainer, partner or staff' },
]

const inputStyle =
  'h-13 w-full rounded-lg border border-ink/40 bg-white px-4 text-base outline-none focus:border-primary focus:ring-3 focus:ring-primary/25'

export function LoginPage() {
  const [tab, setTab] = useState<LoginTab>('corps')
  const [id, setId] = useState('')
  const [secret, setSecret] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<DemoAccount | null>(null)

  const isCorps = tab === 'corps'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  function changeTab(next: LoginTab) {
    setTab(next)
    setId('')
    setSecret('')
    setShowPassword(false)
    setError('')
  }

  function fillSample(account: DemoAccount) {
    setId(account.id)
    setSecret(account.secret)
    setError('')
  }

  function logIn() {
    if (isCorps && !/^\d{11}$/.test(id.trim())) {
      setError('Enter an 11-digit NIN, with no spaces.')
      return
    }
    if (!id.trim() || !secret.trim()) {
      setError(isCorps ? 'Enter your call-up number.' : 'Enter your email and password.')
      return
    }

    const account = DEMO_ACCOUNTS.find(
      (item) =>
        item.tab === tab &&
        item.id === id.trim().toLowerCase() &&
        item.secret.toLowerCase() === secret.trim().toLowerCase(),
    )

    if (!account) {
      setError('Those details do not match an account. Check them and try again.')
      return
    }
    setError('')
    setUser(account)
  }

  return (
    <div className="grid min-h-dvh bg-canvas font-sans text-ink lg:grid-cols-2">
      {/* Photo side, shown on large screens */}
     <aside className="relative hidden bg-primary text-white lg:block">
  <div className="sticky top-0 h-dvh overflow-hidden">
    <motion.img
      src={photo}
      alt=""
      initial={{ scale: 1.1 }}
      animate={{ scale: 1 }}
      transition={{ duration: 1.6, ease: 'easeOut' }}
      className="absolute inset-0 size-full object-cover"
    />
    <div className="absolute inset-0 bg-linear-to-b from-primary/90 via-primary/65 to-primary/20" />
    <div className="relative p-10">
      <div className="flex items-center gap-3">
        <img src={logo} alt="NYSC logo" className="size-14 object-contain" />
        <p className="font-display leading-tight font-semibold">
          NYSC SAED
          <br />
          &amp; Safety Connect
        </p>
      </div>
      <p className="mt-16 max-w-md font-display text-5xl leading-tight font-bold">
        Learn. Earn. <span className="block text-sun">Stay safe.</span>
      </p>
    </div>
  </div>
</aside>

      {/* Form side */}
      <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto w-full max-w-md"
        >
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
          >
            <ArrowLeft size={18} aria-hidden /> Home
          </Link>

          {user ? (
            <div role="status" className="mt-6">
              <CircleCheck size={52} aria-hidden className="text-primary" />
              <h1 className="mt-4 font-display text-3xl font-semibold">Hello, {user.name}</h1>
              <p className="mt-2 text-lg text-ink/75">You are logged in as: {user.role}.</p>
              <button
                type="button"
                onClick={() => {
                  setUser(null)
                  changeTab('corps')
                }}
                className="mt-6 min-h-12 cursor-pointer rounded-lg border border-primary px-6 font-semibold text-primary hover:bg-primary hover:text-white"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">
                Welcome back
              </h1>

              {/* Tabs */}
              <div
                role="group"
                aria-label="Account type"
                className="mt-7 grid grid-cols-2 rounded-xl bg-primary/10 p-1"
              >
                {TABS.map(({ id: tabId, label }) => (
                  <button
                    key={tabId}
                    type="button"
                    aria-pressed={tab === tabId}
                    onClick={() => changeTab(tabId)}
                    className="relative min-h-12 cursor-pointer rounded-lg px-2 text-sm font-semibold"
                  >
                    {tab === tabId && (
                      <motion.span
                        layoutId="active-tab"
                        className="absolute inset-0 rounded-lg bg-primary"
                      />
                    )}
                    <span className={`relative ${tab === tabId ? 'text-white' : 'text-ink'}`}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>

              <form
                noValidate
                className="mt-7 space-y-5"
                onSubmit={(event) => {
                  event.preventDefault()
                  logIn()
                }}
              >
                <div>
                  <label htmlFor="login-id" className="mb-1.5 block font-medium">
                    {isCorps ? 'NIN' : 'Email'}
                  </label>
                  <input
                    id="login-id"
                    type={isCorps ? 'text' : 'email'}
                    inputMode={isCorps ? 'numeric' : 'email'}
                    maxLength={isCorps ? 11 : undefined}
                    autoComplete="off"
                    value={id}
                    onChange={(event) => setId(event.target.value)}
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="login-secret" className="mb-1.5 block font-medium">
                    {isCorps ? 'Call-up number' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      id="login-secret"
                      type={isCorps || showPassword ? 'text' : 'password'}
                      autoComplete="off"
                      value={secret}
                      onChange={(event) => setSecret(event.target.value)}
                      className={`${inputStyle} ${isCorps ? '' : 'pr-14'}`}
                    />
                    {!isCorps && (
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center rounded-md text-ink/70 hover:text-primary"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    )}
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-lg border-l-4 border-alert bg-alert/10 px-4 py-3">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="min-h-13 w-full cursor-pointer rounded-lg bg-primary text-lg font-semibold text-white transition-colors hover:bg-ink"
                >
                  {isCorps ? 'Verify me' : 'Log in'}
                </button>
              </form>

              {/* Registration */}
              {!isCorps && (
                <p className="mt-6 text-ink/75">
                  New here? Register as a{' '}
                  <Link to="/register/trainer" className="font-semibold text-primary underline">
                    trainer
                  </Link>{' '}
                  or a{' '}
                  <Link to="/register/partner" className="font-semibold text-primary underline">
                    partner
                  </Link>
                  .
                </p>
              )}

              {/* Sample accounts for the demo */}
              <div className="mt-8 border-t border-ink/15 pt-5">
                <p className="text-sm text-ink/75">
                  This is a demo. Use a sample account, not real details.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {DEMO_ACCOUNTS.filter((account) => account.tab === tab).map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => fillSample(account)}
                      className="min-h-11 cursor-pointer rounded-full border border-primary/40 bg-white px-4 text-sm font-medium hover:border-primary hover:text-primary"
                    >
                      Fill in {account.role}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  )
}