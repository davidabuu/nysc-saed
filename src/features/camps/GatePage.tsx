import { useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  LogIn,
  LogOut,
  Search,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'

import { CampStatusLabel } from './CampStatusLabel'
import { formatMoment } from './campText'
import { useGateMove, useGateSearch, type GatePerson } from './gateApi'
import { useDebounced } from '../../lib/usedebounced'

const FILTERS = [
  { value: '', label: 'Everyone' },
  { value: 'NotArrived', label: 'Not arrived' },
  { value: 'InCamp', label: 'In camp' },
  { value: 'Out', label: 'Out' },
]

export function GatePage() {
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [leavingForGood, setLeavingForGood] = useState<GatePerson | null>(null)

  const search = useDebounced(typed.trim(), 300)
  const people = useGateSearch({ search, status, page })
  const move = useGateMove()

  async function handleMove(person: GatePerson, action: 'CheckIn' | 'CheckOut') {
    try {
      const result = await move.mutateAsync({ id: person.id, action })
      toast.success(`${result.fullName} checked ${action === 'CheckIn' ? 'in' : 'out'}`)
      setTyped('')
      setPage(1)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  function handleClick(person: GatePerson) {
    if (person.action === 'None') return
    // Leaving for good is hard to undo, so ask first.
    if (person.action === 'CheckOut' && !person.returnBy) setLeavingForGood(person)
    else void handleMove(person, person.action)
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Camp gate</h1>

      {/* Search */}
      <label htmlFor="gate-search" className="mt-6 block text-sm font-semibold text-ink/70">
        Name or call-up number
      </label>
      <div className="relative mt-2">
        <Search
          size={20}
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink/40"
        />
        <input
          id="gate-search"
          type="search"
          autoFocus
          autoComplete="off"
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value)
            setPage(1)
          }}
          className="h-14 w-full rounded-xl border border-ink/15 bg-white pr-4 pl-12 text-base text-ink transition-colors outline-none placeholder:text-ink/45 focus:border-primary focus:ring-3 focus:ring-primary/25"
        />
      </div>

      <section
        aria-label="Corps members"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex overflow-x-auto border-b border-ink/10">
          {FILTERS.map(({ value, label }) => {
            const isActive = value === status
            const showCount = isActive && people.data && !people.isPlaceholderData
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setStatus(value)
                  setPage(1)
                }}
                className={`relative min-h-13 shrink-0 cursor-pointer px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive ? 'text-primary' : 'text-ink/60 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {label}
                  {showCount && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                        isActive ? 'bg-primary/10 text-primary' : 'bg-ink/5 text-ink/60'
                      }`}
                    >
                      {people.data.totalCount}
                    </span>
                  )}
                </span>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            )
          })}
        </div>

        {people.isPending && <LoadingRows />}

        {people.isError && (
          <div className="p-4">
            <LoadError message={people.error.message} onRetry={() => void people.refetch()} />
          </div>
        )}

        {people.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <UserRound size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search ? (
                <>
                  <strong className="font-semibold text-ink">“{search}”</strong> is not in this
                  camp. Check the spelling, or search with the call-up number.
                </>
              ) : (
                'Nobody here.'
              )}
            </p>
          </div>
        )}

        <ul className={`divide-y divide-ink/10 ${people.isPlaceholderData ? 'opacity-50' : ''}`}>
          {people.data?.items.map((person) => (
            <li
              key={person.id}
              className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-canvas/60 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex min-w-0 items-start gap-3">
                {/* Avatar chip */}
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    person.isLate
                      ? 'bg-red-50 text-red-700'
                      : 'bg-ink/5 text-ink/60'
                  }`}
                >
                  {person.fullName
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                      {person.fullName}
                    </h2>
                    <CampStatusLabel status={person.status} isLate={person.isLate} />
                  </div>

                  <p className="mt-0.5 text-xs text-ink/55 tabular-nums">
                    {person.callUpNumber} · {person.gender}
                  </p>

                  <p
                    className={`mt-1.5 flex items-center gap-1.5 text-sm ${
                      person.isLate ? 'font-semibold text-red-700' : 'text-ink/70'
                    }`}
                  >
                    {person.isLate && (
                      <AlertTriangle size={14} aria-hidden className="shrink-0" />
                    )}
                    {!person.isLate && status === 'Out' && (
                      <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
                    )}
                    {describe(person)}
                  </p>
                </div>
              </div>

              {person.action !== 'None' && (
                <button
                  type="button"
                  disabled={move.isPending}
                  aria-label={`${person.action === 'CheckIn' ? 'Check in' : 'Check out'} ${person.fullName}`}
                  onClick={() => handleClick(person)}
                  className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-5 text-sm font-semibold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70 ${
                    person.action === 'CheckIn'
                      ? 'bg-primary text-white hover:bg-ink focus-visible:ring-primary'
                      : 'border border-ink/15 bg-white text-ink hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-primary'
                  }`}
                >
                  {person.action === 'CheckIn' ? (
                    <>
                      <LogIn size={16} aria-hidden /> Check in
                    </>
                  ) : (
                    <>
                      <LogOut size={16} aria-hidden /> Check out
                    </>
                  )}
                </button>
              )}
            </li>
          ))}
        </ul>

        {people.data && people.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {people.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= people.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {leavingForGood && (
        <Dialog
          title={`Check out ${leavingForGood.fullName}?`}
          onClose={() => setLeavingForGood(null)}
        >
          {(close) => (
            <>
              <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
                <p className="text-sm text-red-800">
                  {leavingForGood.message} They are leaving for good and cannot come back in
                  without the state.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Not yet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleMove(leavingForGood, 'CheckOut')
                    close()
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Yes, check out
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}

/** One line that tells the officer what is happening with this person. */
function describe({ status, message, returnBy, isLate, lastMovedAt }: GatePerson) {
  if (isLate && returnBy) return `Should have returned by ${formatMoment(returnBy)}.`
  if (status === 'Out' && returnBy) return `Must return by ${formatMoment(returnBy)}.`
  if (status === 'InCamp' && returnBy) return `${message} Must return by ${formatMoment(returnBy)}.`
  if (status === 'Left' && lastMovedAt) return `Left on ${formatMoment(lastMovedAt)}.`
  return message
}

function PageButton({
  icon,
  disabled,
  onClick,
  children,
}: {
  icon: 'left' | 'right'
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-default disabled:text-ink/30 disabled:hover:bg-transparent"
    >
      {icon === 'left' && <ChevronLeft size={16} aria-hidden />}
      {children}
      {icon === 'right' && <ChevronRight size={16} aria-hidden />}
    </button>
  )
}