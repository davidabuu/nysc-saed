import { Briefcase, Building2, ChevronRight, GraduationCap, Handshake, Info } from 'lucide-react'
import { Link } from 'react-router'

const CHOICES = [
  {
    to: '/register/trainer',
    title: 'Trainer',
    text: 'You teach a skill, like tailoring or web development, and want to train corps members.',
    checkedBy: 'Your state checks you, then NYSC HQ approves you.',
    icon: GraduationCap,
  },
  {
    to: '/register/agent',
    title: 'Housing agent',
    text: 'You have houses or rooms to rent, and want corps members to see them.',
    checkedBy: 'Your state approves you.',
    icon: Building2,
  },
  {
    to: '/register/partner',
    title: 'Partner organisation',
    text: 'Your company, bank or NGO wants to support or hire people NYSC has trained.',
    checkedBy: 'NYSC HQ approves you.',
    icon: Handshake,
  },
]

export function RegisterPage() {
  return (
    <div className="min-h-dvh bg-linear-to-br from-slate-50 via-white to-slate-100 font-sans text-ink">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-linear-to-r from-primary via-primary to-emerald-950 text-white shadow-lg shadow-primary/10">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight"
          >
            NYSC SAED &amp; Safety Connect
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-sun focus-visible:ring-2 focus-visible:ring-sun focus-visible:outline-none"
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10">
        <div className="flex items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Briefcase size={22} aria-hidden />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Who are you?
            </h1>
            <p className="mt-1.5 text-sm text-ink/70 sm:text-base">
              Choose the account that fits you. Each one is checked by NYSC before
              you can start.
            </p>
          </div>
        </div>

        <ul className="mt-8 space-y-3">
          {CHOICES.map(({ to, title, text, checkedBy, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="group flex items-start gap-4 rounded-xl border border-ink/10 bg-white p-5 shadow-sm shadow-ink/5 transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none sm:p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon size={20} aria-hidden />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-primary sm:text-2xl">
                    {title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink/70">
                    {text}
                  </span>
                  <span className="mt-2 block text-xs font-medium text-ink/50">
                    {checkedBy}
                  </span>
                </span>

                <ChevronRight
                  size={20}
                  aria-hidden
                  className="mt-1 shrink-0 text-ink/30 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>

        {/* Corps member info callout */}
        <div className="mt-8 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/4 px-4 py-3">
          <Info
            size={18}
            aria-hidden
            className="mt-0.5 shrink-0 text-primary"
          />
          <p className="text-sm text-ink/80">
            <strong className="font-semibold text-ink">
              Corps members do not register.
            </strong>{' '}
            Log in with your NIN and call-up number.
          </p>
        </div>
      </main>
    </div>
  )
}