import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  Clock,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { SelectInput, TextAreaInput, TextInput } from '../../components/Fields'
import {
  useAllowBack,
  usePersonHistory,
  useUrgentLeave,
  type CampPerson,
} from './campPeopleApi'
import { formatMoment, MOVEMENTS } from './campText'
import { LEAVE_REASONS, type LeaveReason } from './myCampApi'

interface PersonDialogProps {
  person: CampPerson
  onClose: () => void
}

const showError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : 'Something went wrong. Try again.')

const hasPassed = (time: string) => new Date(time).getTime() <= Date.now()

// Small icon-and-tone map for movement rows. MOVEMENTS holds the label strings.
const MOVEMENT_ICONS: Record<
  keyof typeof MOVEMENTS,
  { icon: typeof LogIn; tone: 'positive' | 'neutral' | 'danger' }
> = {
  Arrived: { icon: LogIn, tone: 'positive' },
  WentOut: { icon: LogOut, tone: 'neutral' },
  Returned: { icon: LogIn, tone: 'positive' },
  LeftForGood: { icon: LogOut, tone: 'danger' },
  AllowedBack: { icon: ShieldCheck, tone: 'positive' },
}

export function HistoryDialog({ person, onClose }: PersonDialogProps) {
  const history = usePersonHistory(person.id)

  return (
    <Dialog title={person.fullName} onClose={onClose}>
      {() => (
        <>
          <p className="text-sm text-ink/60 tabular-nums">{person.callUpNumber}</p>

          {history.isPending && <LoadingRows count={3} />}

          {history.isError && (
            <div className="mt-4">
              <LoadError
                message={history.error.message}
                onRetry={() => void history.refetch()}
              />
            </div>
          )}

          {history.data?.length === 0 && (
            <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-ink/10 bg-ink/2 px-4 py-6 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-ink/5">
                <LogIn size={18} aria-hidden className="text-ink/50" />
              </div>
              <p className="text-sm text-ink/70">They have not arrived at the gate yet.</p>
            </div>
          )}

          {history.data && history.data.length > 0 && (
            <ol className="mt-5 space-y-1 border-l-2 border-ink/10 pl-0">
              {history.data.map((item) => {
                const m = MOVEMENT_ICONS[item.type]
                const Icon = m.icon
                const toneClass =
                  m.tone === 'positive'
                    ? 'bg-primary text-white'
                    : m.tone === 'danger'
                      ? 'bg-red-600 text-white'
                      : 'bg-ink/15 text-ink/70'
                return (
                  <li key={item.at} className="flex items-start gap-3 py-2">
                    <span
                      className={`relative -ml-4.25 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-white ${toneClass}`}
                    >
                      <Icon size={14} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      <p className="text-sm font-semibold text-ink">
                        {MOVEMENTS[item.type].label}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/55 tabular-nums">
                        <Clock size={12} aria-hidden className="shrink-0 text-ink/40" />
                        {formatMoment(item.at)}
                      </p>
                      <p className="mt-0.5 text-xs text-ink/50">
                        By {item.officerName}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </>
      )}
    </Dialog>
  )
}

export function UrgentLeaveDialog({ person, onClose }: PersonDialogProps) {
  const urgentLeave = useUrgentLeave()
  const [reason, setReason] = useState<LeaveReason>('Medical')
  const [explanation, setExplanation] = useState('')
  const [isNotReturning, setIsNotReturning] = useState(false)
  const [returnBy, setReturnBy] = useState('')
  const [wasSent, setWasSent] = useState(false)

  // The time is typed in Nigeria.
  const returnTime = returnBy ? `${returnBy}:00+01:00` : null
  const explanationError =
    explanation.trim().length < 10 ? 'Write at least 10 letters.' : undefined

  async function handleAllow(close: () => void) {
    const isReturnWrong =
      !isNotReturning && (!returnTime || hasPassed(returnTime))
    setWasSent(true)
    if (explanationError || isReturnWrong) return

    try {
      await urgentLeave.mutateAsync({
        personId: person.id,
        reason,
        explanation: explanation.trim(),
        returnBy: isNotReturning ? null : returnTime,
      })
      toast.success(`${person.fullName} can leave now. Security can see it.`)
      close()
    } catch (error) {
      showError(error)
    }
  }

  return (
    <Dialog title={`Let ${person.fullName} leave now`} onClose={onClose}>
      {(close) => (
        <div className="space-y-5">
          {/* Info banner */}
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <p className="text-sm text-amber-900">
              Use this when someone must go at once and cannot ask by themselves.
            </p>
          </div>

          <SelectInput
            name="reason"
            label="Reason"
            options={Object.entries(LEAVE_REASONS).map(([value, label]) => ({
              value,
              label,
            }))}
            value={reason}
            onChange={(event) => setReason(event.target.value as LeaveReason)}
          />

          <TextAreaInput
            name="explanation"
            label="What happened?"
            rows={3}
            maxLength={500}
            placeholder="Tell us briefly what happened and why they must leave now."
            value={explanation}
            onChange={(event) => setExplanation(event.target.value)}
            error={wasSent ? explanationError : undefined}
          />

          {/* Custom checkbox row */}
          <label className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-ink/10 bg-ink/2 px-4 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary/3">
            <span className="relative flex size-5 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={isNotReturning}
                onChange={(event) => setIsNotReturning(event.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="flex size-5 items-center justify-center rounded-md border-2 border-ink/25 bg-white transition-all peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 group-hover:border-primary/60"
              >
                <Check
                  size={14}
                  strokeWidth={3}
                  aria-hidden
                  className="text-white opacity-0 transition-opacity peer-checked:opacity-100"
                />
              </span>
            </span>
            <span className="text-sm font-medium text-ink">
              They are not coming back to camp
            </span>
          </label>

          {!isNotReturning && (
            <TextInput
              name="returnBy"
              label="When must they return?"
              type="datetime-local"
              value={returnBy}
              onChange={(event) => setReturnBy(event.target.value)}
              error={wasSent && !returnBy ? 'Choose a time.' : undefined}
            />
          )}

          <Buttons
            backLabel="Not now"
            actionLabel={urgentLeave.isPending ? 'Saving…' : 'Allow to leave'}
            isBusy={urgentLeave.isPending}
            onBack={close}
            onAction={() => void handleAllow(close)}
          />
        </div>
      )}
    </Dialog>
  )
}

export function AllowBackDialog({ person, onClose }: PersonDialogProps) {
  const allowBack = useAllowBack()

  async function handleAllow(close: () => void) {
    try {
      await allowBack.mutateAsync(person.id)
      toast.success(`Security can check in ${person.fullName} again`)
      close()
    } catch (error) {
      showError(error)
    }
  }

  return (
    <Dialog title={`Allow ${person.fullName} back?`} onClose={onClose}>
      {(close) => (
        <>
          {/* Warning banner */}
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <p className="text-sm text-amber-900">
              They were checked out for good. Do this only if it was a mistake. Your
              name will be saved in their history.
            </p>
          </div>

          <Buttons
            backLabel="Not now"
            actionLabel={allowBack.isPending ? 'Saving…' : 'Allow back'}
            isBusy={allowBack.isPending}
            onBack={close}
            onAction={() => void handleAllow(close)}
          />
        </>
      )}
    </Dialog>
  )
}

interface ButtonsProps {
  backLabel: string
  actionLabel: string
  isBusy: boolean
  onBack: () => void
  onAction: () => void
}

function Buttons({
  backLabel,
  actionLabel,
  isBusy,
  onBack,
  onAction,
}: ButtonsProps) {
  return (
    <div className="mt-6 flex flex-wrap justify-end gap-2">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        {backLabel}
      </button>
      <button
        type="button"
        disabled={isBusy}
        onClick={onAction}
        className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
      >
        {actionLabel}
      </button>
    </div>
  )
}