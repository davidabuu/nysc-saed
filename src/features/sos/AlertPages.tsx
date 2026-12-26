import { useState } from 'react'
import {

  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Siren,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { formatMoment } from '../camps/campText'
import { useClosedAlerts, useOpenAlerts, type SosAlert } from './alertsApi'
import { ALERT_STATUS, timeAgo } from './alertText'

const TABS = [
  { value: 'Open', label: 'Open', empty: 'Good. Nobody needs help right now.' },
  { value: 'Resolved', label: 'Resolved', empty: 'No alert has been resolved yet.' },
  { value: 'FalseAlarm', label: 'False alarms', empty: 'There are no false alarms.' },
] as const

export function AlertsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0])
  const [page, setPage] = useState(1)

  const isOpenTab = tab.value === 'Open'
  const open = useOpenAlerts()
  const closed = useClosedAlerts(
    { status: tab.value === 'FalseAlarm' ? 'FalseAlarm' : 'Resolved', page },
    !isOpenTab,
  )
  const alerts = isOpenTab ? open : closed

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">SOS alerts</h1>

      <section
        aria-label={tab.label}
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex overflow-x-auto border-b border-ink/10">
          {TABS.map((item) => {
            const isActive = item === tab
            const showCount =
              isActive && alerts.data && !alerts.isPlaceholderData
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setTab(item)
                  setPage(1)
                }}
                className={`relative min-h-13 shrink-0 cursor-pointer px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive ? 'text-primary' : 'text-ink/60 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {item.label}
                  {showCount && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                        isActive ? 'bg-primary/10 text-primary' : 'bg-ink/5 text-ink/60'
                      }`}
                    >
                      {alerts.data.totalCount}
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

        {alerts.isPending && <LoadingRows count={3} />}

        {alerts.isError && (
          <div className="p-4">
            <LoadError message={alerts.error.message} onRetry={() => void alerts.refetch()} />
          </div>
        )}

        {alerts.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              {isOpenTab ? (
                <ShieldCheck size={20} aria-hidden className="text-ink/50" />
              ) : (
                <Siren size={20} aria-hidden className="text-ink/50" />
              )}
            </div>
            <p className="text-sm text-ink/70">{tab.empty}</p>
          </div>
        )}

        <ul
          className={`divide-y divide-ink/10 ${alerts.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {alerts.data?.items.map((alert) => (
            <AlertRow key={alert.id} alert={alert} />
          ))}
        </ul>

        {!isOpenTab && closed.data && closed.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {closed.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= closed.data.totalPages}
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

function AlertRow({ alert }: { alert: SosAlert }) {
  const status = ALERT_STATUS[alert.status]
  const isOpen = alert.status === 'New'

  return (
    <li>
      <Link
        to={`/app/sos/${alert.id}`}
        className="group flex flex-wrap items-start justify-between gap-x-8 gap-y-3 px-5 py-4 transition-colors hover:bg-canvas focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset focus-visible:outline-none sm:px-6"
      >
        {/* Left: subject */}
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
              isOpen
                ? 'bg-red-50 text-red-600'
                : 'bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary'
            }`}
          >
            <Siren size={16} aria-hidden />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                {alert.type}
              </h2>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${status.style}`}
              >
                {status.label}
              </span>
            </div>

            <p className="mt-0.5 text-sm font-medium text-ink/80">{alert.fullName}</p>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/55">
              <MapPin size={12} aria-hidden className="shrink-0 text-ink/40" />
              {[alert.lga, alert.state].filter(Boolean).join(', ') ||
                'No state on the account'}
            </p>
          </div>
        </div>

        {/* Right: time + handler */}
        <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
          <p className="flex items-center gap-1.5 text-sm text-ink/70 tabular-nums">
            <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
            {alert.closedAt
              ? formatMoment(alert.sentAt)
              : `Sent ${timeAgo(alert.sentAt)}`}
          </p>

          {(alert.closedByName ?? alert.handledByName) && (
            <p className="flex items-center gap-1.5 text-xs text-ink/55">
              <UserRound size={12} aria-hidden className="shrink-0 text-ink/40" />
              {alert.closedByName ?? alert.handledByName}
            </p>
          )}
        </div>
      </Link>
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