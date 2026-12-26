import { useEffect } from 'react'
import { Link } from 'react-router'
import { ChevronRight, MapPin, Siren } from 'lucide-react'
import { useOpenAlerts } from './alertsApi'

const REPEAT_EVERY = 30_000

function playSound() {
  try {
    const audio = new AudioContext()
    // Three short beeps
    for (const start of [0, 0.3, 0.6]) {
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      tone.frequency.value = 880
      volume.gain.value = 0.3
      tone.connect(volume).connect(audio.destination)
      tone.start(audio.currentTime + start)
      tone.stop(audio.currentTime + start + 0.18)
    }
    setTimeout(() => void audio.close(), 1_500)
  } catch {
    // The browser blocked the sound. The red bar still shows.
  }
}

export function SosWatcher() {
  const { data } = useOpenAlerts()
  const unanswered = data?.items.filter((alert) => alert.status === 'New') ?? []
  // Changes when a new alert arrives or one is answered.
  const waitingIds = unanswered.map((alert) => alert.id).join()

  useEffect(() => {
    if (!waitingIds) return
    playSound()
    const timer = setInterval(playSound, REPEAT_EVERY)
    return () => clearInterval(timer)
  }, [waitingIds])

  if (unanswered.length === 0) return null

  const [first] = unanswered

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-700/40 bg-linear-to-r from-red-600 to-red-700 px-5 py-4 text-white shadow-lg shadow-red-600/25 sm:px-6"
    >
      <div className="flex items-start gap-3">
        {/* Pulsing live-indicator + siren icon */}
        <span className="relative flex size-10 shrink-0 items-center justify-center">
          <span
            aria-hidden
            className="absolute inset-0 animate-ping rounded-full bg-white/30"
          />
          <span className="relative flex size-10 items-center justify-center rounded-full bg-white/20 backdrop-blur">
            <Siren size={18} aria-hidden />
          </span>
        </span>

        <div className="min-w-0">
          {unanswered.length === 1 ? (
            <>
              <p className="text-sm font-semibold tracking-tight">
                SOS: {first.type}
              </p>
              <p className="mt-0.5 text-sm text-white/85">
                {first.fullName} needs help
                {first.lga && (
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-white/70">
                    <MapPin size={11} aria-hidden className="shrink-0" />
                    {first.lga}, {first.state}
                  </span>
                )}
              </p>
            </>
          ) : (
            <p className="text-sm font-semibold tracking-tight">
              {unanswered.length} SOS alerts need an answer
            </p>
          )}
        </div>
      </div>

      <Link
        to={unanswered.length === 1 ? `/app/sos/${first.id}` : '/app/sos'}
        className="group inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg bg-white px-4 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-sun focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600 focus-visible:outline-none"
      >
        Open
        <ChevronRight
          size={14}
          aria-hidden
          className="transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  )
}