import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { daysAgo } from '../../lib/dates'

import { useBatches, type BatchStatus } from './batchesApi'
import { useStates } from '../lookup/lookup'

const TABS: { label: string; status: BatchStatus; empty: string }[] = [
  { label: 'Waiting', status: 'WaitingForHq', empty: 'No state is waiting for you.' },
  { label: 'Approved', status: 'Approved', empty: 'You have not approved any batch here yet.' },
]

export function BatchesPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find(({ label }) => label === params.get('show')) ?? TABS[0]
  const stateId = params.get('state') ?? ''
  const page = Number(params.get('page')) || 1

  const states = useStates()
  const batches = useBatches({ status: tab.status, stateId, page })

  function update(changes: Record<string, string>) {
    setParams((previous) => {
      previous.delete('page')
      for (const [name, value] of Object.entries(changes)) previous.set(name, value)
      return previous
    })
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Trainer batches</h1>
        <select
          aria-label="State"
          value={stateId}
          onChange={(event) => update({ state: event.target.value })}
          className="h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm font-medium text-ink transition-colors focus:border-primary focus:ring-3 focus:ring-primary/25 focus:outline-none sm:w-56"
        >
          <option value="">All states</option>
          {states.data?.map((state) => (
            <option key={state.id} value={state.id}>
              {state.name}
            </option>
          ))}
        </select>
      </div>

      <section
        aria-label="Batches"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex border-b border-ink/10">
          {TABS.map(({ label }) => {
            const isActive = label === tab.label
            const showCount = isActive && batches.data && !batches.isPlaceholderData
            return (
              <button
                key={label}
                type="button"
                aria-pressed={isActive}
                onClick={() => update({ show: label })}
                className={`relative min-h-13 cursor-pointer px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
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
                      {batches.data.totalCount}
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

        {batches.isPending && <LoadingRows count={3} />}

        {batches.isError && (
          <div className="p-4">
            <LoadError message={batches.error.message} onRetry={() => void batches.refetch()} />
          </div>
        )}

        {batches.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">{tab.empty}</p>
          </div>
        )}

        <ul className={`divide-y divide-ink/10 ${batches.isPlaceholderData ? 'opacity-50' : ''}`}>
          {batches.data?.items.map((batch) => (
            <li key={batch.id}>
              <Link
                to={`/app/batches/${batch.id}`}
                className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-canvas focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset focus-visible:outline-none sm:px-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                      {batch.state}
                    </span>
                    <span className="text-xs text-ink/50 tabular-nums">{batch.number}</span>
                  </span>
                  <span className="mt-1 block text-sm text-ink/70">
                    {batch.trainerCount === 1 ? '1 trainer' : `${batch.trainerCount} trainers`}
                    {' · '}sent by {batch.sentBy} {daysAgo(batch.sentAt)}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink/30 transition-colors group-hover:bg-primary/10 group-hover:text-primary"
                >
                  <ChevronRight size={20} />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {batches.data && batches.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => update({ page: String(page - 1) })}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {batches.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= batches.data.totalPages}
              onClick={() => update({ page: String(page + 1) })}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>
    </>
  )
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