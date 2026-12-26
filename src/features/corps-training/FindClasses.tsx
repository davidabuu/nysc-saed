import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  MapPin,
  Search,
  Users,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useDebounced } from '../../lib/usedebounced'
import { useProfile } from '../auth/useProfile'
import { useLgas, useStates } from '../lookup/lookup'
import { formatClassTime, formatDate, sortTimes } from '../training/classText'
import { useCurrentClass, useJoinClass, useOpenClasses, type OpenClass } from './corpsClassesApi'

export function FindClassPage() {
  const { data: profile } = useProfile()
  const states = useStates()
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const lgas = useLgas(String(ownState?.id ?? ''))

  const [typed, setTyped] = useState('')
  const [lgaId, setLgaId] = useState('')
  const [page, setPage] = useState(1)
  const [chosen, setChosen] = useState<OpenClass | null>(null)

  const search = useDebounced(typed.trim())
  const classes = useOpenClasses({ search, lgaId, page })
  const current = useCurrentClass()
  const canJoin = current.data === null

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Find a class{profile?.state && ` in ${profile.state}`}
      </h1>

      {/* Current class banner */}
      {current.data && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <GraduationCap size={16} aria-hidden />
            </div>
            <p className="text-sm text-ink/80">
              You are in <strong className="font-semibold text-ink">{current.data.title}</strong>.
              You can take one class at a time.
            </p>
          </div>
          <Link
            to="/app/my-class"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            Open my class
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-80">
          <Search
            size={16}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
          />
          <input
            type="search"
            aria-label="Search by skill, class or trainer"
            placeholder="Search by skill, class or trainer"
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value)
              setPage(1)
            }}
            className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink transition-colors outline-none placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
          />
        </div>
        <select
          aria-label="LGA"
          value={lgaId}
          disabled={!lgas.data?.length}
          onChange={(event) => {
            setLgaId(event.target.value)
            setPage(1)
          }}
          className={`${control} w-full disabled:cursor-not-allowed disabled:bg-ink/3 disabled:text-ink/40 sm:w-48`}
        >
          <option value="">All LGAs</option>
          {lgas.data?.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <section
        aria-label="Open classes"
        className="mt-5 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {classes.isPending && <LoadingRows count={3} />}

        {classes.isError && (
          <div className="p-4">
            <LoadError message={classes.error.message} onRetry={() => void classes.refetch()} />
          </div>
        )}

        {classes.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <GraduationCap size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search || lgaId
                ? 'No class matches. Try another skill or LGA.'
                : 'No class is open in your state yet. Please check again later.'}
            </p>
          </div>
        )}

        <ul className={`divide-y divide-ink/10 ${classes.isPlaceholderData ? 'opacity-50' : ''}`}>
          {classes.data?.items.map((item) => (
            <ClassRow key={item.id} item={item} canJoin={canJoin} onJoin={() => setChosen(item)} />
          ))}
        </ul>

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

      {chosen && <JoinDialog item={chosen} onClose={() => setChosen(null)} />}
    </>
  )
}

function ClassRow({
  item,
  canJoin,
  onJoin,
}: {
  item: OpenClass
  canJoin: boolean
  onJoin: () => void
}) {
  const isFull = item.seatsLeft <= 0

  const isNearlyFull = item.seatsLeft > 0 && item.seatsLeft <= 3

  return (
    <li className="grid gap-x-8 gap-y-5 px-5 py-6 transition-colors hover:bg-canvas/60 sm:px-6 md:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
          {item.title}
        </h2>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/70">
          <GraduationCap size={14} aria-hidden className="shrink-0 text-ink/40" />
          {item.skill} with <span className="font-medium text-ink">{item.trainer}</span>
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

        <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/70">
          <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
          <span className="truncate">
            {item.venue}, {item.lga}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-5 md:flex-col md:items-end md:justify-start">
        <div className="text-right">
          {isFull ? (
            <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 ring-inset">
              Full
            </span>
          ) : (
            <p className="flex items-center gap-1.5 text-sm">
              <Users size={14} aria-hidden className="text-ink/40" />
              <strong
                className={`font-semibold tabular-nums ${
                  isNearlyFull ? 'text-amber-600' : 'text-ink'
                }`}
              >
                {item.seatsLeft}
              </strong>
              <span className="text-ink/60">
                {item.seatsLeft === 1 ? 'seat' : 'seats'} left
              </span>
            </p>
          )}
        </div>

        {canJoin && item.seatsLeft > 0 && (
          <button
            type="button"
            aria-label={`Join ${item.title}`}
            onClick={onJoin}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Join
          </button>
        )}
      </div>
    </li>
  )
}

function JoinDialog({ item, onClose }: { item: OpenClass; onClose: () => void }) {
  const navigate = useNavigate()
  const joinClass = useJoinClass()

  function handleJoin(close: () => void) {
    joinClass.mutate(item.id, {
      onSuccess: () => {
        toast.success(`You joined ${item.title}`)
        void navigate('/app/my-class')
      },
      onError: (error) => {
        toast.error(error.message)
        close()
      },
    })
  }

  return (
    <Dialog title={`Join ${item.title}?`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <CalendarDays size={18} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
            <p className="text-sm text-amber-900">
              Make sure you can attend. You need <strong>70% attendance</strong> to get the
              certificate.
            </p>
          </div>

          <dl className="mt-5 divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-ink/2">
            <div className="flex gap-3 px-4 py-3">
              <Clock size={16} aria-hidden className="mt-0.5 shrink-0 text-ink/40" />
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">When</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  <ul className="space-y-0.5">
                    {sortTimes(item.times).map((time) => (
                      <li key={`${time.day}${time.startsAt}`}>{formatClassTime(time)}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </div>

            <div className="flex gap-3 px-4 py-3">
              <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-ink/40" />
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">Where</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {item.venue}, {item.lga}
                </dd>
              </div>
            </div>

            <div className="flex gap-3 px-4 py-3">
              <CalendarDays size={16} aria-hidden className="mt-0.5 shrink-0 text-ink/40" />
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">
                  Can leave until
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  {formatDate(item.startDate)} — the day it starts.
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Not now
            </button>
            <button
              type="button"
              disabled={joinClass.isPending}
              onClick={() => handleJoin(close)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {joinClass.isPending ? 'Joining…' : 'Join class'}
            </button>
          </div>
        </>
      )}
    </Dialog>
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