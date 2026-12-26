import { ChevronLeft, ChevronRight, CalendarDays, Clock, MapPin, Plus, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useMyClasses, type TrainerClass } from './classesApi'
import { formatClassTime, formatDate, sortTimes } from './classText'
import { StageLabel } from './StageLabel'

export function MyClassesPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page')) || 1
  const classes = useMyClasses(page)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">My classes</h1>
        <Link
          to="/app/classes/new"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Plus size={16} aria-hidden /> New class
        </Link>
      </div>

      <section
        aria-label="My classes"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {classes.isPending && <LoadingRows count={3} />}

        {classes.isError && (
          <div className="p-4">
            <LoadError message={classes.error.message} onRetry={() => void classes.refetch()} />
          </div>
        )}

        {classes.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/5">
              <CalendarDays size={22} aria-hidden className="text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">You have no class yet.</p>
              <p className="mt-1 text-sm text-ink/65">
                Create one, and corps members in your state can join it until the day it starts.
              </p>
            </div>
            <Link
              to="/app/classes/new"
              className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <Plus size={14} aria-hidden /> Create a class
            </Link>
          </div>
        )}

        <ul className={`divide-y divide-ink/10 ${classes.isPlaceholderData ? 'opacity-50' : ''}`}>
          {classes.data?.items.map((item) => (
            <ClassRow key={item.id} item={item} />
          ))}
        </ul>

        {classes.data && classes.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setParams({ page: String(page - 1) })}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {classes.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= classes.data.totalPages}
              onClick={() => setParams({ page: String(page + 1) })}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>
    </>
  )
}

function ClassRow({ item }: { item: TrainerClass }) {
  const filled = item.capacity > 0 ? item.seatsTaken / item.capacity : 0
  const isNearlyFull = filled >= 0.9 && filled < 1
  const isFull = item.seatsTaken >= item.capacity

  return (
    <li className="grid gap-x-8 gap-y-4 px-5 py-5 transition-colors hover:bg-canvas/60 sm:px-6 md:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-xl font-semibold">
            <Link
              to={`/app/classes/${item.id}`}
              className="text-primary underline-offset-4 hover:underline"
            >
              {item.title}
            </Link>
          </h2>
          <StageLabel item={item} />
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/70">
          <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
          <span className="truncate">{item.venue}</span>
        </p>

        <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/70">
          <CalendarDays size={14} aria-hidden className="shrink-0 text-ink/40" />
          {formatDate(item.startDate)} → {formatDate(item.endDate)}
        </p>

        <ul className="mt-1.5 space-y-0.5 text-sm text-ink/70">
          {sortTimes(item.times).map((time) => (
            <li key={`${time.day}${time.startsAt}`} className="flex items-center gap-1.5">
              <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
              {formatClassTime(time)}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:justify-start">
        <div className="w-full max-w-40 md:text-right">
          <p className="flex items-baseline gap-1.5 md:justify-end">
            <Users size={14} aria-hidden className="self-center text-ink/40" />
            <span className="font-display text-2xl font-semibold tabular-nums">
              {item.seatsTaken}
            </span>
            <span className="text-sm text-ink/55">/ {item.capacity} joined</span>
          </p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/5">
            <div
              className={`h-full rounded-full transition-all ${
                isFull ? 'bg-ink/40' : isNearlyFull ? 'bg-amber-500' : 'bg-primary'
              }`}
              style={{ width: `${Math.min(100, filled * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </li>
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