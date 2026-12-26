import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  
} from 'lucide-react'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useAuth } from '../auth/authContext'
import { useProfile } from '../auth/useProfile'

import { formatDate, today } from '../training/classText'
import { useCamps, type CampSummary } from './adminCampsApi'
import { CampDialog } from './CampDialog'
import { useStates } from '../lookup/lookup'
import { Link } from 'react-router'
export function CampsPage() {
  const { session } = useAuth()
  const { data: profile } = useProfile()
  const states = useStates()
  const isHq = session?.role === 'NyscNationalHQ'
  const ownState = states.data?.find(({ name }) => name === profile?.state)

  const [stateId, setStateId] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<'new' | CampSummary | null>(null)
  const camps = useCamps({ stateId, page })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Camps</h1>
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          {isHq && (
            <select
              aria-label="State"
              value={stateId}
              onChange={(event) => {
                setStateId(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm font-medium text-ink transition-colors outline-none focus:border-primary focus:ring-3 focus:ring-primary/25 sm:w-48"
            >
              <option value="">All states</option>
              {states.data?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={!isHq && !ownState}
            onClick={() => setDialog('new')}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} aria-hidden /> Open a camp
          </button>
        </div>
      </div>

      <section
        aria-label="Camps"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {camps.isPending && <LoadingRows count={3} />}

        {camps.isError && !camps.data && (
          <div className="p-4">
            <LoadError message={camps.error.message} onRetry={() => void camps.refetch()} />
          </div>
        )}

        {camps.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/5">
              <MapPin size={22} aria-hidden className="text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">
                No camp has been opened yet.
              </p>
              <p className="mt-1 text-sm text-ink/65">
                Open one, and its corps members are added by themselves.
              </p>
            </div>
          </div>
        )}

        <ul className={`divide-y divide-ink/10 ${camps.isPlaceholderData ? 'opacity-50' : ''}`}>
          {camps.data?.items.map((camp) => (
            <CampRow key={camp.id} camp={camp} onChange={() => setDialog(camp)} />
          ))}
        </ul>

        {camps.data && camps.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {camps.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= camps.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {dialog && (
        <CampDialog
          camp={dialog === 'new' ? undefined : dialog}
          fixedStateId={isHq ? undefined : String(ownState?.id)}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}

function CampRow({ camp, onChange }: { camp: CampSummary; onChange: () => void }) {
  const notStarted = today() < camp.firstDay
  const ended = today() > camp.lastDay

  return (
    <li className="px-5 py-6 transition-colors hover:bg-canvas/60 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
           <h2 className="font-display text-2xl font-semibold">
  <Link
    to={`/app/camps/${camp.id}`}
    state={{ name: camp.name }}
    className="text-primary underline-offset-4 hover:underline"
  >
    {camp.name}
  </Link>
</h2>
            {notStarted && (
              <span className="inline-flex items-center rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-ink/60 ring-1 ring-ink/10 ring-inset">
                Not started
              </span>
            )}
            {ended && (
              <span className="inline-flex items-center rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-ink/60 ring-1 ring-ink/10 ring-inset">
                Ended
              </span>
            )}
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/70">
            <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
            {camp.state} · {camp.batch}
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
            <CalendarDays size={14} aria-hidden className="shrink-0 text-ink/40" />
            {formatDate(camp.firstDay)} → {formatDate(camp.lastDay)}
          </p>
        </div>

        <button
          type="button"
          aria-label={`Change ${camp.name}`}
          onClick={onChange}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/[0.04] hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          Change
        </button>
      </div>

      <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
        <Count label="In camp" value={camp.inCamp} />
        <Count label="Out" value={camp.out} />
        <Count
          label="Late to return"
          value={camp.lateToReturn}
          isBad={camp.lateToReturn > 0}
        />
        <Count label="Not arrived" value={camp.notArrived} />
        <Count label="Left for good" value={camp.left} />
      </dl>
    </li>
  )
}

function Count({
  label,
  value,
  isBad,
}: {
  label: string
  value: number
  isBad?: boolean
}) {
  return (
    <div className="flex flex-col">
      <dt
        className={`text-xs font-medium tracking-wide uppercase ${
          isBad ? 'text-red-600' : 'text-ink/50'
        }`}
      >
        {label}
      </dt>
      <dd
        className={`mt-0.5 font-display text-2xl font-semibold tabular-nums ${
          isBad ? 'text-red-600' : 'text-ink'
        }`}
      >
        {value}
      </dd>
    </div>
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