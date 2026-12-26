import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Car,
  CheckCircle2,
  CircleAlert,
  Clock,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldAlert,
  UserX,
  type LucideIcon,
} from 'lucide-react'
import { LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'
import { formatMoment } from '../camps/campText'
import { getPosition, type Position } from './location'
import { PhoneNumber } from './PhoneNumber'
import { useMySos, useSendSos, type EmergencyType, type MySos } from './sosApi'

const TYPES: { type: EmergencyType; label: string; icon: LucideIcon }[] = [
  { type: 'Accident', label: 'Accident', icon: Car },
  { type: 'Kidnap', label: 'Kidnap', icon: UserX },
  { type: 'Robbery', label: 'Robbery', icon: ShieldAlert },
  { type: 'Medical', label: 'Medical', icon: HeartPulse },
  { type: 'Other', label: 'Other', icon: CircleAlert },
]

const DAY = 86_400_000

export function EmergencyPage() {
  const sos = useMySos()
  const alert = sos.data

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Emergency</h1>
        <a
          href="tel:112"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <PhoneCall size={16} aria-hidden /> Call 112
        </a>
      </div>

      <div className="mt-6">
        {sos.isPending && <LoadingRows count={2} />}
        {/* If the status cannot load, the person can still send. */}
        {!sos.isPending &&
          (alert?.isOpen ? <OpenSos alert={alert} /> : <SendSos last={alert ?? null} />)}
      </div>

      <div className="mt-10 border-t border-ink/10 pt-6">
        <PhoneNumber />
      </div>
    </div>
  )
}

function SendSos({ last }: { last: MySos | null }) {
  const [chosen, setChosen] = useState<EmergencyType | null>(null)
  // undefined: still looking. null: the location is off.
  const [position, setPosition] = useState<Position | null>()
  const [openedAt] = useState(() => Date.now())

  // Ask for the location now, so nothing slows them down when they press send.
  useEffect(() => {
    let isActive = true
    void getPosition().then((found) => {
      if (isActive) setPosition(found)
    })
    return () => {
      isActive = false
    }
  }, [])

  if (chosen) {
    return (
      <Confirm
        type={chosen}
        position={position ?? null}
        onBack={() => setChosen(null)}
      />
    )
  }

  const isRecent =
    last !== null && openedAt - new Date(last.sentAt).getTime() < DAY

  return (
    <>
      {isRecent && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
          <p className="text-sm text-amber-900">
            {last.status === 'FalseAlarm'
              ? 'NYSC marked your last SOS as a false alarm. If you need help now, you can still send another one.'
              : 'NYSC closed your last SOS. If you still need help, send another one.'}
          </p>
        </div>
      )}

      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">What is happening?</h2>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TYPES.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => setChosen(type)}
            className="group flex min-h-28 cursor-pointer flex-col items-start justify-between rounded-xl border border-ink/10 bg-white p-4 text-left transition-all hover:border-red-300 hover:bg-red-50/60 hover:shadow-md hover:shadow-red-600/10 focus-visible:border-red-500 focus-visible:ring-3 focus-visible:ring-red-500/30 focus-visible:outline-none active:scale-[0.98]"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600 transition-colors group-hover:bg-red-100">
              <Icon size={20} aria-hidden />
            </span>
            <span className="font-display text-base font-semibold text-ink group-hover:text-red-700">
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        <LocationStatus position={position} />
      </div>
    </>
  )
}

function LocationStatus({ position }: { position: Position | null | undefined }) {
  if (position === undefined) {
    return (
      <p className="flex items-center gap-2 text-sm text-ink/60">
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-ink/20 border-t-ink/60"
        />
        Finding your location…
      </p>
    )
  }

  if (position === null) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
        <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
        <p>
          <strong className="font-semibold">Your location is off.</strong> You can still send
          an SOS, but NYSC will not know where you are. Turn on location for this site.
        </p>
      </div>
    )
  }

  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/20 ring-inset">
      <CheckCircle2 size={14} aria-hidden />
      Your location is ready
    </p>
  )
}

function Confirm({
  type,
  position,
  onBack,
}: {
  type: EmergencyType
  position: Position | null
  onBack: () => void
}) {
  const [details, setDetails] = useState('')
  const [showError, setShowError] = useState(false)
  const sendSos = useSendSos()
  const mustExplain = type === 'Other' && details.trim().length < 5

  function handleSend() {
    if (mustExplain) {
      setShowError(true)
      return
    }
    sendSos.mutate({ type, details: details.trim() || null, position })
  }

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        disabled={sendSos.isPending}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:opacity-50"
      >
        <ArrowLeft size={16} aria-hidden /> Back
      </button>

      <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
        {type === 'Other' ? 'Other emergency' : type}
      </h2>

      {/* Warning callout */}
      <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
        <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
        <p className="text-sm leading-relaxed text-red-800">
          Use this only for a real emergency. NYSC can punish false alarms.{' '}
          <strong className="font-semibold">If you are in danger, do not wait. Send it now.</strong>
        </p>
      </div>

      <div className="mt-5">
        <TextAreaInput
          name="details"
          label={
            type === 'Other'
              ? 'What is happening?'
              : 'Add anything that can help (you can leave this empty)'
          }
          rows={3}
          maxLength={500}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          error={
            showError && mustExplain
              ? 'Write a few words, so NYSC knows how to help.'
              : undefined
          }
        />
      </div>

      <button
        type="button"
        disabled={sendSos.isPending}
        onClick={handleSend}
        className="mt-6 inline-flex min-h-16 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-6 font-display text-2xl font-semibold text-white shadow-lg shadow-red-600/25 transition-all hover:bg-red-700 hover:shadow-xl hover:shadow-red-600/30 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] disabled:cursor-wait disabled:opacity-80 disabled:shadow-none"
      >
        {sendSos.isPending ? 'Sending…' : 'Send SOS'}
      </button>

      <div role="status" className="mt-4">
        {sendSos.isPending && sendSos.failureCount > 0 && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
            <AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
            <p>
              <strong className="font-semibold">The network is bad.</strong> We are still
              trying. If you can, call 112 now.
            </p>
          </div>
        )}
        {sendSos.isError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
            <AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p>
              <strong className="font-semibold">It was not sent.</strong>{' '}
              {sendSos.error.message} Call 112 now.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function OpenSos({ alert }: { alert: MySos }) {
  // For a kidnap, the screen stays quiet in case someone else looks at the phone.
  if (alert.type === 'Kidnap') {
    return (
      <div className="rounded-xl border border-ink/10 bg-white px-5 py-6 shadow-sm shadow-ink/5">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 size={16} aria-hidden />
          </span>
          <div>
            <p className="font-semibold">
              Sent.{' '}
              {alert.handledByName ? 'Someone is on it.' : 'It has been received.'}
            </p>
            <p className="mt-1 text-sm text-ink/65">
              Keep this page open if it is safe.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
      {/* Status header */}
      <div
        className={`px-5 py-6 text-white sm:px-8 ${
          alert.handledByName ? 'bg-primary' : 'bg-red-600'
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            {alert.handledByName ? (
              <CheckCircle2 size={22} aria-hidden />
            ) : (
              <AlertTriangle size={22} aria-hidden />
            )}
          </span>
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {alert.handledByName ? 'Help is on it' : 'SOS sent'}
            </h2>
            <p className="mt-1.5 text-sm text-white/85 sm:text-base">
              {alert.handledByName
                ? `${alert.handledByName} from NYSC is handling your emergency.`
                : 'NYSC can see it. Nobody has answered yet, so call 112 too if you can.'}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3 px-5 py-6 sm:px-8">
        <p className="flex items-start gap-2 text-sm text-ink/80">
          <Clock size={16} aria-hidden className="mt-0.5 shrink-0 text-ink/40" />
          <span>
            <strong className="font-semibold text-ink">Keep this page open.</strong> Your
            location goes to NYSC every 15 seconds while it is open.
          </span>
        </p>

        <p className="flex items-start gap-2 text-sm text-ink/70">
          <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-ink/40" />
          <span>
            {alert.lastSeenAt
              ? `NYSC last saw your location on ${formatMoment(alert.lastSeenAt)}.`
              : 'NYSC does not have your location yet. Turn on location for this site.'}
          </span>
        </p>
      </div>
    </div>
  )
}