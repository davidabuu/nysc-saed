import {
  Award,
  CalendarDays,
  ExternalLink,
  MinusCircle,
  UserX,
  XCircle,
  Ban,
} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError } from '../../components/Feedback'
import { formatDate } from '../training/classText'
import { usePastClasses, type PastClass } from './corpsClassesApi'

const RESULTS: Record<
  PastClass['status'],
  { label: string; style: string; icon: typeof Award }
> = {
  Passed: {
    label: 'You passed',
    style: 'bg-primary text-white ring-primary',
    icon: Award,
  },
  DidNotPass: {
    label: 'You did not pass',
    style: 'bg-red-50 text-red-700 ring-red-200',
    icon: XCircle,
  },
  Removed: {
    label: 'The trainer removed you',
    style: 'bg-red-50 text-red-700 ring-red-200',
    icon: UserX,
  },
  Left: {
    label: 'You left',
    style: 'bg-ink/5 text-ink/70 ring-ink/10',
    icon: MinusCircle,
  },
  ClassCancelled: {
    label: 'The trainer cancelled it',
    style: 'bg-ink/5 text-ink/70 ring-ink/10',
    icon: Ban,
  },
}

export function PastClasses() {
  const past = usePastClasses()

  if (past.isError) {
    return <LoadError message={past.error.message} onRetry={() => void past.refetch()} />
  }
  if (!past.data?.length) return null

  return (
    <section aria-labelledby="past-classes" className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="past-classes" className="font-display text-2xl font-semibold tracking-tight">
          Past classes
        </h2>
        <p className="text-sm text-ink/50 tabular-nums">
          {past.data.length === 1 ? '1 class' : `${past.data.length} classes`}
        </p>
      </div>

      <ul className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
        {past.data.map((item) => {
          const result = RESULTS[item.status]
          const Icon = result.icon
          return (
            <li
              key={item.enrolmentId}
              className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-5 transition-colors hover:bg-canvas/60 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <h3 className="font-display text-lg font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${result.style}`}
                  >
                    <Icon size={11} aria-hidden />
                    {result.label}
                  </span>
                </div>

                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/65">
                  <CalendarDays size={14} aria-hidden className="shrink-0 text-ink/40" />
                  {item.trainer} · {formatDate(item.startDate)} → {formatDate(item.endDate)}
                </p>

                {item.reason && (
                  <p className="mt-2 rounded-lg border border-ink/10 bg-ink/[0.02] px-3 py-2 text-sm text-ink/70">
                    <span className="font-medium text-ink/50">Reason: </span>
                    {item.reason}
                  </p>
                )}

                {item.certificateNumber && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/55">
                    <span className="tracking-wide uppercase">Certificate</span>
                    <span className="font-mono font-semibold text-ink/80">
                      {item.certificateNumber}
                    </span>
                  </p>
                )}
              </div>

              {item.certificateNumber && (
                <Link
                  to={`/certificate/${item.certificateNumber}`}
                  target="_blank"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <Award size={14} aria-hidden />
                  Open certificate
                  <ExternalLink size={12} aria-hidden className="opacity-70" />
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}