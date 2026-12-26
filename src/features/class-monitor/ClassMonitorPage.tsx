import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'

import { useAuth } from '../auth/authContext'
import { useProfile } from '../auth/useProfile'

import { ClassResults } from '../training/ClassResults'
import { formatDate } from '../training/classText'
import { StageLabel } from '../training/StageLabel'
import { useLgas, useStates } from '../lookup/lookup'
import { useMonitoredClasses, type MonitoredClass } from './monitorpApi'
import { useDebounced } from '../../lib/usedebounced'


const OVERDUE = 'overdue'
const NO_FILTERS = { stateId: '', lgaId: '', show: '' }

export function ClassMonitorPage() {
  const { session } = useAuth()
  const { data: profile } = useProfile()
  const states = useStates()
  const isHq = session?.role === 'NyscNationalHQ'
  const isLgi = session?.role === 'NyscLgi'

  const [typed, setTyped] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)
  const [opened, setOpened] = useState<MonitoredClass | null>(null)

  // HQ chooses a state first. A coordinator already has one.
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const lgas = useLgas(isHq ? filters.stateId : isLgi ? '' : String(ownState?.id ?? ''))

  const search = useDebounced(typed.trim())
  const isOverdue = filters.show === OVERDUE
  const classes = useMonitoredClasses({
    search,
    stateId: filters.stateId,
    lgaId: filters.lgaId,
    status: isOverdue ? '' : filters.show,
    overdue: isOverdue,
    page,
  })
  const isFiltering = search !== '' || Object.values(filters).some(Boolean)

  function changeFilter(changes: Partial<typeof NO_FILTERS>) {
    setFilters((previous) => ({ ...previous, ...changes }))
    setPage(1)
  }

  const stateName = (stateId: number) => states.data?.find(({ id }) => id === stateId)?.name

  if (opened) return <OpenedClass item={opened} onBack={() => setOpened(null)} />

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Classes</h1>

      <section
        aria-label="Classes"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink/10 p-4">
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
            />
            <input
              type="search"
              aria-label="Search by class, skill or trainer"
              placeholder="Search by class, skill or trainer"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink transition-colors outline-none placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>

          {isHq && (
            <select
              aria-label="State"
              value={filters.stateId}
              onChange={(event) => changeFilter({ stateId: event.target.value, lgaId: '' })}
              className={`${control} w-full sm:w-40`}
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
            <select
              aria-label="LGA"
              value={filters.lgaId}
              disabled={!lgas.data?.length}
              onChange={(event) => changeFilter({ lgaId: event.target.value })}
              className={`${control} w-full disabled:cursor-not-allowed disabled:bg-ink/3 disabled:text-ink/40 sm:w-40`}
            >
              <option value="">All LGAs</option>
              {lgas.data?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Show"
            value={filters.show}
            onChange={(event) => changeFilter({ show: event.target.value })}
            className={`${control} w-full sm:w-56`}
          >
            <option value="">All classes</option>
            <option value="Open">Open</option>
            <option value={OVERDUE}>Ended, not finished</option>
            <option value="Finished">Finished</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {classes.isPending && <LoadingRows />}

        {classes.isError && (
          <div className="p-4">
            <LoadError message={classes.error.message} onRetry={() => void classes.refetch()} />
          </div>
        )}

        {classes.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <CalendarDays size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {isOverdue
                ? 'Good. No trainer is late to finish a class.'
                : isFiltering
                  ? 'No class matches. Try another name or filter.'
                  : 'No trainer has created a class here yet.'}
            </p>
          </div>
        )}

        {classes.data && classes.data.items.length > 0 && (
          <div className={`overflow-x-auto ${classes.isPlaceholderData ? 'opacity-50' : ''}`}>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-ink/2 text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Class
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Trainer
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Dates
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap sm:px-5">
                    Joined
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {classes.data.items.map((item) => (
                  <tr key={item.id} className="group transition-colors hover:bg-canvas">
                    <td className="px-4 py-3 sm:px-5">
                      <span className="block truncate font-semibold">{item.title}</span>
                      <span className="block truncate text-xs text-ink/55">{item.skill}</span>
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary">
                          <UserRound size={14} aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate font-medium">{item.trainer}</span>
                          <span className="block truncate text-xs text-ink/50">
                            {item.lga}
                            {isHq && stateName(item.stateId) && `, ${stateName(item.stateId)}`}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink/70 sm:px-5">
                      {formatDate(item.startDate)}
                      <span className="block text-xs text-ink/50">
                        → {formatDate(item.endDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                      <span className="font-semibold text-ink tabular-nums">
                        {item.seatsTaken}
                      </span>
                      <span className="text-ink/55"> of {item.capacity}</span>
                      {item.status === 'Finished' && (
                        <span className="block text-xs text-ink/50">
                          {item.passed} passed
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <Status item={item} />
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <button
                        type="button"
                        aria-label={`Open ${item.title}`}
                        onClick={() => setOpened(item)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {classes.data && classes.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {classes.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= classes.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>
    </>
  )
}

function OpenedClass({ item, onBack }: { item: MonitoredClass; onBack: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All classes
      </button>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{item.title}</h1>
        <Status item={item} />
      </div>

      {/* Fact grid */}
      <dl className="mt-5 grid gap-x-8 gap-y-4 rounded-xl border border-ink/10 bg-white p-5 shadow-sm shadow-ink/5 sm:grid-cols-3 sm:p-6">
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <UserRound size={14} aria-hidden className="text-primary" />
            Trainer
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>{item.trainer}</p>
            <p className="mt-0.5 text-ink/55">{item.skill}</p>
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <MapPin size={14} aria-hidden className="text-primary" />
            Where
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>{item.venue}</p>
            <p className="mt-0.5 text-ink/55">{item.lga}</p>
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <CalendarDays size={14} aria-hidden className="text-primary" />
            When
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>
              {formatDate(item.startDate)} → {formatDate(item.endDate)}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-ink/55">
              <Clock size={12} aria-hidden className="shrink-0 text-ink/40" />
              Attendance marked on {item.daysHeld} {item.daysHeld === 1 ? 'day' : 'days'}
            </p>
          </dd>
        </div>
      </dl>

      {item.isOverdue && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle size={16} aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                This class has ended, but the trainer has not finished it.
              </p>
              <p className="mt-0.5 text-sm text-ink/70">
                Its corps members cannot get their results or join another class yet. Find the
                trainer's phone number under{' '}
                <Link
                  to="/app/trainers"
                  className="font-semibold text-primary underline-offset-2 hover:underline"
                >
                  Trainers
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      <ClassResults classId={item.id} viewer="nysc" />
    </>
  )
}

function Status({ item }: { item: MonitoredClass }) {
  if (!item.isOverdue) return <StageLabel item={item} />

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-700 ring-1 ring-amber-200 ring-inset">
      Ended, not finished
    </span>
  )
}

const control =
  'h-11 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink transition-colors outline-none focus:border-primary focus:ring-3 focus:ring-primary/25'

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