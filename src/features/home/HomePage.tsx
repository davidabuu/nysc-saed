import { useAuth } from '../auth/authContext'

export function HomePage() {
  const { session, logOut } = useAuth()
  if (!session) return null

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 font-sans text-ink">
      <h1 className="font-display text-4xl font-semibold">Hello, {session.fullName}</h1>
      <p className="mt-3 text-lg text-ink/75">Your role is {session.role}.</p>
      <button
        type="button"
        onClick={logOut}
        className="mt-8 min-h-12 cursor-pointer rounded-lg border border-primary px-6 font-semibold text-primary hover:bg-primary hover:text-white"
      >
        Log out
      </button>
    </main>
  )
}