import { useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Inbox, Search, UserRound, X } from 'lucide-react'
import { Link, Outlet, useParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'

import { useAuth } from '../auth/authContext'
import { useProfile } from '../auth/useProfile'

import { useTrainerSearch } from './trainerSearch'
import { useLgas, useStates } from '../lookup/lookup'
import { useDebounced } from '../../lib/usedebounced'
import { StatusLabel } from './Statuslabel'

const STATUSES = [
  { value: 'PendingStateReview', label: 'Waiting for state' },
  { value: 'ReadyForHq', label: 'Ready to send' },
  { value: 'SentToHq', label: 'Sent to HQ' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
]

const NO_FILTERS = { status: '', stateId: '', lgaId: '' }

const scrollToFile = (file: HTMLElement | null) => file?.scrollIntoView({ block: 'start' })

export function TrainersPage() {
  const { trainerId } = useParams()
  const { session } = useAuth()
  const { data: profile } = useProfile()
  const states = useStates()

  const isHq = session?.role === 'NyscNationalHQ'
  const isLgi = session?.role === 'NyscLgi'

  const [typed, setTyped] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)

  // HQ chooses a state first. A coordinator already has one.
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const lgaListState = isHq ? filters.stateId : isLgi ? '' : String(ownState?.id ?? '')
  const lgas = useLgas(lgaListState)

  const search = useDebounced(typed.trim())
  const trainers = useTrainerSearch({
    ...filters,
    status: isLgi ? 'Approved' : filters.status,
    search,
    page,
  })

  const isFiltering = search !== '' || Object.values(filters).some(Boolean)
  const total = trainers.data?.totalCount

  function changeFilter(changes: Partial<typeof NO_FILTERS>) {
    setFilters((previous) => ({ ...previous, ...changes }))
    setPage(1)
  }

  function clearAll() {
    setTyped('')
    setFilters(NO_FILTERS)
    setPage(1)
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Trainers</h1>
      <p className="mt-1 min-h-6 text-sm text-ink/60">
        {total !== undefined && (total === 1 ? '1 trainer' : `${total} trainers`)}
      </p>

      <section
        aria-label="Trainers"
        className="mt-5 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink/10 p-4">
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
            />
            <input
              type="search"
              aria-label="Search trainers"
              placeholder="Search trainers"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink outline-none transition-colors placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>

          {isHq && (
            <select
              aria-label="State"
              value={filters.stateId}
              onChange={(event) => changeFilter({ stateId: event.target.value, lgaId: '' })}
              className={`${control} w-full sm:w-44`}
            >
              <option value="">All states</option>
              {states.data?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}

          {!isLgi && (
            <>
              <select
                aria-label="LGA"
                value={filters.lgaId}
                disabled={!lgas.data?.length}
                onChange={(event) => changeFilter({ lgaId: event.target.value })}
                className={`${control} w-full disabled:cursor-not-allowed disabled:bg-ink/3 disabled:text-ink/40 sm:w-44`}
              >
                <option value="">All LGAs</option>
                {lgas.data?.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Status"
                value={filters.status}
                onChange={(event) => changeFilter({ status: event.target.value })}
                className={`${control} w-full sm:w-48`}
              >
                <option value="">Any status</option>
                {STATUSES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </>
          )}

          {isFiltering && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Clear
            </button>
          )}
        </div>

        {trainers.isPending && <LoadingRows />}

        {trainers.isError && (
          <div className="p-4">
            <LoadError message={trainers.error.message} onRetry={() => void trainers.refetch()} />
          </div>
        )}

        {trainers.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {isFiltering
                ? 'No trainer matches your search. Try another name or clear the filters.'
                : isLgi
                  ? 'There are no approved trainers in your LGA yet.'
                  : 'No trainer has registered yet.'}
            </p>
          </div>
        )}

        {trainers.data && trainers.data.items.length > 0 && (
          <div className={`overflow-x-auto ${trainers.isPlaceholderData ? 'opacity-50' : ''}`}>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-ink/2 text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Trainer
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    LGA
                  </th>
                  {!isLgi && (
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Status
                    </th>
                  )}
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {trainers.data.items.map((trainer) => {
                  const isOpen = trainer.id === trainerId
                  return (
                    <tr
                      key={trainer.id}
                      className={`group transition-colors ${
                        isOpen ? 'bg-primary/6' : 'hover:bg-canvas'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                              isOpen
                                ? 'bg-primary text-white'
                                : 'bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary'
                            }`}
                          >
                            <UserRound size={14} aria-hidden />
                          </span>
                          <span className="truncate">{trainer.fullName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink/70 sm:px-5">{trainer.category}</td>
                      <td className="px-4 py-3 text-ink/70 sm:px-5">
                        {trainer.lga}
                        {isHq && <span className="block text-xs text-ink/50">{trainer.state}</span>}
                      </td>
                      {!isLgi && (
                        <td className="px-4 py-3 sm:px-5">
                          <StatusLabel status={trainer.status} />
                        </td>
                      )}
                      <td className="px-4 py-3 text-right sm:px-5">
                        <Link
                          to={`/app/trainers/${trainer.id}`}
                          aria-label={`View details of ${trainer.fullName}`}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                            isOpen
                              ? 'bg-primary text-white'
                              : 'border border-ink/15 text-ink hover:border-primary hover:bg-primary/4 hover:text-primary'
                          }`}
                        >
                          <Eye size={14} aria-hidden />
                          {isOpen ? 'Viewing' : 'View details'}
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {trainers.data && trainers.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {trainers.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= trainers.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {trainerId && (
        <section
          key={trainerId}
          ref={scrollToFile}
          aria-label="Trainer file"
          className="mt-8 scroll-mt-20 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5 lg:scroll-mt-6"
        >
          <div className="flex items-center justify-between border-b border-ink/10 py-2.5 pr-2 pl-5 sm:pl-7">
            <h2 className="font-display text-lg font-semibold">Trainer file</h2>
            <Link
              to="/app/trainers"
              aria-label="Close trainer file"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <X size={16} aria-hidden /> Close
            </Link>
          </div>
          <Outlet />
        </section>
      )}
    </>
  )
}

const control =
  'h-11 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-3 focus:ring-primary/25'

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