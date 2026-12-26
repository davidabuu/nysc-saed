import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Check,

  Clock,
  ExternalLink,
  MapPin,
  Phone,
  
  ShieldAlert,
  UserRound,
 
  WifiOff,
} from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'
import { formatMoment } from '../camps/campText'
import { AlertMap } from './AlertMap'
import {
  useAlert,
  useCloseAlert,
  useHandleAlert,
  type PathPoint,
  type SosAlert,
} from './alertsApi'
import { ALERT_STATUS, hasLostSignal, timeAgo } from './alertText'

const showError = (error: unknown) =>
  toast.error(
    error instanceof Error ? error.message : 'Something went wrong. Try again.',
  )

export function AlertPage() {
  const { alertId = '' } = useParams()
  const details = useAlert(alertId)

  return (
    <>
      <Link
        to="/app/sos"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All alerts
      </Link>

      {details.isPending && (
        <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          <LoadingRows count={3} />
        </div>
      )}
      {details.isError && !details.data && (
        <LoadError message={details.error.message} onRetry={() => void details.refetch()} />
      )}
      {details.data && (
        <AlertContent alert={details.data.alert} path={details.data.path} />
      )}
    </>
  )
}

function AlertContent({ alert, path }: { alert: SosAlert; path: PathPoint[] }) {
  const [isClosing, setIsClosing] = useState(false)
  const handleAlert = useHandleAlert(alert.id)
  const status = ALERT_STATUS[alert.status]
  const isOpen = alert.closedAt === null

  async function takeAlert() {
    try {
      await handleAlert.mutateAsync()
      toast.success(`You are handling this. ${alert.fullName} can see your name.`)
    } catch (error) {
      showError(error)
    }
  }

  return (
    <>
      {/* Title + status pill */}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {alert.type}
        </h1>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${status.style}`}
        >
          {status.label}
        </span>
      </div>

      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/60">
        <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
        Sent {timeAgo(alert.sentAt)} · {formatMoment(alert.sentAt)}
      </p>

      {/* Kidnap callout */}
      {isOpen && alert.type === 'Kidnap' && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:px-6">
          <AlertTriangle
            size={20}
            aria-hidden
            className="mt-0.5 shrink-0 text-red-600"
          />
          <p className="text-sm leading-relaxed text-red-800">
            <strong className="font-semibold">Do not call this phone first.</strong> If
            it rings, it may put them in danger. Contact the police.
          </p>
        </div>
      )}

      {/* Actions */}
      {isOpen && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {alert.status === 'New' && (
            <button
              type="button"
              disabled={handleAlert.isPending}
              onClick={() => void takeAlert()}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              <ShieldAlert size={16} aria-hidden />
              {handleAlert.isPending ? 'Saving…' : 'I’m handling this'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsClosing(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            Close this alert
          </button>
          {alert.handledByName && (
            <p className="flex items-center gap-1.5 text-sm text-ink/70">
              <UserRound size={14} aria-hidden className="shrink-0 text-ink/40" />
              <strong className="font-semibold text-ink">{alert.handledByName}</strong>{' '}
              is handling it.
            </p>
          )}
        </div>
      )}

      {/* Closed summary */}
      {!isOpen && (
        <div className="mt-5 rounded-xl border border-ink/10 bg-white px-5 py-5 shadow-sm shadow-ink/5 sm:px-6">
          <h2 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            What happened
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink/80">
            {alert.outcome}
          </p>
          <p className="mt-3 flex items-center gap-1.5 border-t border-ink/10 pt-3 text-xs text-ink/55">
            <UserRound size={12} aria-hidden className="shrink-0 text-ink/40" />
            Closed by {alert.closedByName}
            {alert.closedAt && ` on ${formatMoment(alert.closedAt)}`}
          </p>
        </div>
      )}

      {/* Person + Place */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Person alert={alert} />
        <Place alert={alert} path={path} isOpen={isOpen} />
      </div>

      {isClosing && (
        <CloseDialog alert={alert} onClose={() => setIsClosing(false)} />
      )}
    </>
  )
}

function Person({ alert }: { alert: SosAlert }) {
  return (
    <section
      aria-label="Corps member"
      className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
    >
      {/* Header */}
      <div className="flex items-start gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink/5 text-sm font-semibold text-ink/70">
          {alert.fullName
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
            {alert.fullName}
          </h2>
          <p className="mt-0.5 text-xs text-ink/55 tabular-nums">
            {alert.callUpNumber}
          </p>
        </div>
      </div>

      {/* Location line */}
      <div className="px-5 py-4 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm text-ink/70">
          <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
          {[alert.lga, alert.state].filter(Boolean).join(', ') ||
            'No state on the account'}
        </p>

        {/* Phone */}
        <p className="mt-3 flex items-center gap-1.5 text-sm">
          <Phone size={14} aria-hidden className="shrink-0 text-ink/40" />
          {alert.phoneNumber ? (
            alert.type === 'Kidnap' ? (
              <span className="text-ink/70">{alert.phoneNumber}</span>
            ) : (
              <a
                href={`tel:${alert.phoneNumber}`}
                className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Call {alert.phoneNumber}
              </a>
            )
          ) : (
            <span className="text-ink/50">No phone number saved</span>
          )}
        </p>
      </div>

      {/* What they wrote */}
      {alert.details && (
        <div className="border-t border-ink/10 px-5 py-4 sm:px-6">
          <p className="text-xs font-medium tracking-wide text-ink/50 uppercase">
            They wrote
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{alert.details}</p>
        </div>
      )}

      {/* Earlier false alarms */}
      {alert.earlierFalseAlarms > 0 && (
        <div className="border-t border-ink/10 bg-amber-50/60 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              size={16}
              aria-hidden
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <p className="text-sm text-amber-900">
              This person has <strong className="font-semibold">{alert.earlierFalseAlarms}</strong>{' '}
              earlier{' '}
              {alert.earlierFalseAlarms === 1 ? 'false alarm' : 'false alarms'}. Still
              treat this one as real until you check.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

function Place({
  alert,
  path,
  isOpen,
}: {
  alert: SosAlert
  path: PathPoint[]
  isOpen: boolean
}) {
  if (alert.latitude === null || alert.longitude === null || !alert.lastSeenAt) {
    return (
      <section
        aria-label="Location"
        className="flex flex-col items-center gap-3 rounded-xl border border-ink/10 bg-white px-5 py-10 text-center shadow-sm shadow-ink/5 sm:px-6"
      >
        <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
          <MapPin size={20} aria-hidden className="text-ink/50" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Location not available
          </h2>
          <p className="mt-1 text-sm text-ink/65">
            The phone has not sent a location.{' '}
            {isOpen && 'It will show here if they turn it on.'}
          </p>
        </div>
      </section>
    )
  }

  const isLost = isOpen && hasLostSignal(alert.lastSeenAt)

  return (
    <section
      aria-label="Location"
      className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <p
            className={`flex items-center gap-2 text-sm font-semibold ${
              isLost ? 'text-red-700' : isOpen ? 'text-primary' : 'text-ink/80'
            }`}
          >
            {isLost ? (
              <WifiOff size={14} aria-hidden className="shrink-0" />
            ) : isOpen ? (
              <span className="relative flex size-3 items-center justify-center">
                <span
                  aria-hidden
                  className="absolute inset-0 animate-ping rounded-full bg-primary/50"
                />
                <span
                  aria-hidden
                  className="relative size-2 rounded-full bg-primary"
                />
              </span>
            ) : (
              <Clock size={14} aria-hidden className="shrink-0" />
            )}
            {isLost
              ? `No signal since ${formatMoment(alert.lastSeenAt)}`
              : isOpen
                ? `Live. Last seen ${timeAgo(alert.lastSeenAt)}`
                : `Last seen on ${formatMoment(alert.lastSeenAt)}`}
          </p>
          {alert.accuracyMeters !== null && (
            <p className="mt-0.5 text-xs text-ink/55">
              Correct to about {Math.round(alert.accuracyMeters)} metres
            </p>
          )}
        </div>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${alert.latitude},${alert.longitude}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-3 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          Open in Google Maps
          <ExternalLink size={12} aria-hidden className="opacity-70" />
        </a>
      </div>

      <AlertMap path={path} />
    </section>
  )
}

function CloseDialog({
  alert,
  onClose,
}: {
  alert: SosAlert
  onClose: () => void
}) {
  const closeAlert = useCloseAlert(alert.id)
  const [isFalseAlarm, setIsFalseAlarm] = useState(false)
  const [outcome, setOutcome] = useState('')
  const [showErrorText, setShowErrorText] = useState(false)
  const isTooShort = outcome.trim().length < 10

  async function handleClose(close: () => void) {
    if (isTooShort) {
      setShowErrorText(true)
      return
    }
    try {
      await closeAlert.mutateAsync({ isFalseAlarm, outcome: outcome.trim() })
      toast.success('The alert was closed')
      close()
    } catch (error) {
      showError(error)
    }
  }

  return (
    <Dialog title="Close this alert" onClose={onClose}>
      {(close) => (
        <>
          {/* Warning */}
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <p className="text-sm text-amber-900">
              Close it only when you are sure{' '}
              <strong className="font-semibold">{alert.fullName}</strong> is safe.
              Their phone will stop sending its location.
            </p>
          </div>

          {/* Radio cards */}
          <fieldset className="mt-5">
            <legend className="mb-2 font-medium">What was it?</legend>
            <div className="space-y-2">
              {[
                { value: false, label: 'A real emergency, now solved' },
                { value: true, label: 'A false alarm or a prank' },
              ].map(({ value, label }) => (
                <label
                  key={label}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-ink/10 bg-white px-4 py-2.5 transition-colors has-checked:border-primary has-checked:bg-primary/4 hover:border-primary/40 has-focus-visible:ring-2 has-focus-visible:ring-primary/40 has-focus-visible:ring-offset-2"
                >
                  <input
                    type="radio"
                    name="result"
                    checked={isFalseAlarm === value}
                    onChange={() => setIsFalseAlarm(value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-ink/25 bg-white transition-all has-checked:border-primary has-checked:bg-primary"
                  >
                    <Check
                      size={12}
                      strokeWidth={3}
                      aria-hidden
                      className="text-white opacity-0 transition-opacity"
                    />
                  </span>
                  <span className="text-sm font-medium text-ink">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4">
            <TextAreaInput
              name="outcome"
              label="Write what happened"
              rows={4}
              maxLength={1000}
              placeholder="Describe what happened and how it ended."
              value={outcome}
              onChange={(event) => setOutcome(event.target.value)}
              error={
                showErrorText && isTooShort
                  ? 'Write at least 10 letters.'
                  : undefined
              }
            />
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
              disabled={closeAlert.isPending}
              onClick={() => void handleClose(close)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {closeAlert.isPending ? 'Closing…' : 'Close alert'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}