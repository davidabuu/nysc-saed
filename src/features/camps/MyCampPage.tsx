import { useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { formatDate, today } from '../training/classText'
import { AskToLeaveDialog } from './AskToLeaveDialog'
import { formatMoment, MOVEMENTS } from './campText'
import {
  LEAVE_REASONS,
  useCancelLeave,
  useMyCamp,
  type MyCamp,
  type MyLeave,
} from './myCampApi'


export function MyCampPage() {
  const myCamp = useMyCamp()
  const [isAsking, setIsAsking] = useState(false)
  const camp = myCamp.data

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">My camp</h1>

      <div className="mt-6 max-w-5xl">
        {myCamp.isPending && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
            <LoadingRows count={3} />
          </div>
        )}
        {myCamp.isError && !camp && (
          <LoadError message={myCamp.error.message} onRetry={() => void myCamp.refetch()} />
        )}

        {camp === null && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-ink/10 bg-white px-6 py-12 text-center shadow-sm shadow-ink/5">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/5">
              <MapPin size={22} aria-hidden className="text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">
                Your camp has not been opened yet.
              </p>
              <p className="mt-1 text-sm text-ink/65">
                The place and the dates will show here when your state adds them.
              </p>
            </div>
          </div>
        )}

        {camp && (
          <>
            <CampCard camp={camp} />
            {camp.status === 'InCamp' && <Leave camp={camp} onAsk={() => setIsAsking(true)} />}
            {camp.movements.length > 0 && (
              <section aria-labelledby="movements" className="mt-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h2
                    id="movements"
                    className="font-display text-2xl font-semibold tracking-tight"
                  >
                    Your movements
                  </h2>
                  <p className="text-sm text-ink/50 tabular-nums">
                    {camp.movements.length === 1
                      ? '1 entry'
                      : `${camp.movements.length} entries`}
                  </p>
                </div>

                <ol className="relative mt-4 space-y-1 border-l-2 border-ink/10 pl-0">
                  {camp.movements.map((movement) => {
                    const m = MOVEMENTS[movement.type]
                    const Icon = m.icon
                    const toneClass =
                      m.tone === 'positive'
                        ? 'bg-primary text-white'
                        : m.tone === 'danger'
                          ? 'bg-red-600 text-white'
                          : 'bg-ink/15 text-ink/70'
                    return (
                      <li
                        key={movement.at}
                        className="flex items-start gap-3 py-2.5"
                      >
                        <span
                          className={`relative -ml-4.25 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-white ${toneClass}`}
                        >
                          <Icon size={14} aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1 pt-1">
                          <p className="text-sm font-semibold text-ink">{m.label}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55 tabular-nums">
                            <Clock size={12} aria-hidden className="shrink-0 text-ink/40" />
                            {formatMoment(movement.at)}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )}
          </>
        )}
      </div>

      {isAsking && camp && (
        <AskToLeaveDialog lastDay={camp.lastDay} onClose={() => setIsAsking(false)} />
      )}
    </>
  )
}

function CampCard({ camp }: { camp: MyCamp }) {
  const { title, text, tone, icon: Icon } = describeStatus(camp)
  const toneClass =
    tone === 'positive'
      ? 'bg-primary text-white'
      : tone === 'warning'
        ? 'bg-amber-500 text-white'
        : tone === 'danger'
          ? 'bg-red-600 text-white'
          : 'bg-ink text-white'

  return (
    <article className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
      {/* Status banner */}
      <div className={`px-5 py-6 sm:px-8 ${toneClass}`}>
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            <Icon size={22} aria-hidden />
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-white/85 sm:text-base">{text}</p>
          </div>
        </div>
      </div>

      {/* Fact grid */}
      <dl className="grid gap-x-8 gap-y-5 px-5 py-6 sm:grid-cols-3 sm:px-8">
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <CalendarDays size={14} aria-hidden className="text-primary" />
            Arrive on
          </dt>
          <dd className="mt-1.5 text-base font-semibold">{formatDate(camp.firstDay)}</dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <CalendarDays size={14} aria-hidden className="text-primary" />
            Camp ends on
          </dt>
          <dd className="mt-1.5 text-base font-semibold">{formatDate(camp.lastDay)}</dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <MapPin size={14} aria-hidden className="text-primary" />
            Place
          </dt>
          <dd className="mt-1.5">
            <span className="block text-base font-semibold">{camp.name}</span>
            <span className="block text-sm text-ink/60">
              {camp.address}, {camp.state}
            </span>
          </dd>
        </div>
      </dl>
    </article>
  )
}

function describeStatus({
  status,
  isLate,
  arrivedAt,
  returnBy,
  firstDay,
  lastDay,
}: MyCamp): {
  title: string
  text: string
  tone: 'positive' | 'warning' | 'danger' | 'neutral'
  icon: typeof CheckCircle2
} {
  if (isLate && returnBy) {
    return {
      title: 'You are late',
      text: `You should have returned by ${formatMoment(returnBy)}. Go back to camp now, or call your state.`,
      tone: 'danger',
      icon: AlertTriangle,
    }
  }

  switch (status) {
    case 'InCamp':
      return {
        title: 'In camp',
        text:
          today() >= lastDay
            ? 'Camp is over. Go to the gate so security can check you out.'
            : arrivedAt
              ? `You arrived on ${formatMoment(arrivedAt)}.`
              : 'You are checked in to camp.',
        tone: 'positive',
        icon: CheckCircle2,
      }
    case 'Out':
      return {
        title: 'Out of camp',
        text: returnBy
          ? `Return by ${formatMoment(returnBy)}.`
          : 'Go to the gate so security can check you in.',
        tone: 'warning',
        icon: Clock,
      }
    case 'Left':
      return {
        title: 'You have left camp',
        text: 'Your camp is finished.',
        tone: 'neutral',
        icon: LogOut,
      }
    default:
      return {
        title: 'Not in camp yet',
        text:
          today() < firstDay
            ? 'At the gate, tell security your name and call-up number.'
            : 'Camp is open. At the gate, tell security your name and call-up number.',
        tone: 'neutral',
        icon: LogIn,
      }
  }
}

function Leave({ camp, onAsk }: { camp: MyCamp; onAsk: () => void }) {
  const cancelLeave = useCancelLeave()
  const request = camp.latestRequest

  if (today() >= camp.lastDay) return null

  const hasEnded = request?.returnBy ? new Date(request.returnBy) <= new Date() : false
  const isLive = request?.status === 'Pending' || (request?.status === 'Approved' && !hasEnded)

  async function handleCancel() {
    try {
      await cancelLeave.mutateAsync()
      toast.success('Your request was cancelled')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <section aria-label="Leaving camp" className="mt-8">
      {request && isLive && (
        <LiveRequest
          request={request}
          isBusy={cancelLeave.isPending}
          onCancel={handleCancel}
        />
      )}

      {!isLive && (
        <>
          {request?.status === 'Rejected' && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                  <XCircle size={16} aria-hidden />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-red-800">
                    Your request was not approved
                  </h2>
                  <p className="mt-0.5 text-sm text-red-700/85">
                    {request.rejectionReason}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onAsk}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Ask to leave
          </button>
        </>
      )}
    </section>
  )
}

function LiveRequest({
  request,
  isBusy,
  onCancel,
}: {
  request: MyLeave
  isBusy: boolean
  onCancel: () => void
}) {
  const isApproved = request.status === 'Approved'
  const canGoNow = isApproved && request.leaveOn <= today()

  return (
    <div
      className={`rounded-xl border px-5 py-5 sm:px-6 ${
        isApproved
          ? 'border-primary/20 bg-primary/[0.04]'
          : 'border-amber-200 bg-amber-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
            isApproved
              ? 'bg-primary/15 text-primary'
              : 'bg-amber-100 text-amber-700'
          }`}
        >
          {isApproved ? (
            <CheckCircle2 size={16} aria-hidden />
          ) : (
            <Clock size={16} aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2
            className={`font-display text-lg font-semibold tracking-tight ${
              isApproved ? 'text-primary' : 'text-ink'
            }`}
          >
            {canGoNow
              ? 'Approved. Go to the gate.'
              : isApproved
                ? 'Approved'
                : 'Waiting for your state to decide'}
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-ink/70">
            {LEAVE_REASONS[request.reason]}. Leave on {formatDate(request.leaveOn)}
            {request.returnBy
              ? ` and return by ${formatMoment(request.returnBy)}.`
              : ', and not coming back.'}
          </p>

          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="mt-3 inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            {isBusy ? 'Cancelling…' : 'Cancel this request'}
          </button>
        </div>
      </div>
    </div>
  )
}