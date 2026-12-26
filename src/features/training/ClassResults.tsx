import { Award, XCircle, MinusCircle, Clock, UserX, Ban } from 'lucide-react'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useClassResults, type ClassResult, type ResultsViewer } from './classesApi'
import { Link } from 'react-router';

const RESULTS: Record<
  ClassResult['status'],
  { label: string; style: string; icon: typeof Award }
> = {
  Active: {
    label: 'In the class',
    style: 'bg-primary/10 text-primary ring-primary/20',
    icon: Clock,
  },
  Left: {
    label: 'Left the class',
    style: 'bg-ink/5 text-ink/70 ring-ink/10',
    icon: MinusCircle,
  },
  ClassCancelled: {
    label: 'Class cancelled',
    style: 'bg-ink/5 text-ink/70 ring-ink/10',
    icon: Ban,
  },
  Removed: {
    label: 'Removed',
    style: 'bg-red-50 text-red-700 ring-red-200',
    icon: UserX,
  },
  Passed: {
    label: 'Passed',
    style: 'bg-primary text-white ring-primary',
    icon: Award,
  },
  DidNotPass: {
    label: 'Did not pass',
    style: 'bg-red-50 text-red-700 ring-red-200',
    icon: XCircle,
  },
}
export function ClassResults({ classId, viewer = 'trainer' }: { classId: string; viewer?: ResultsViewer }) {
  const results = useClassResults(classId, viewer)
  const title = viewer === 'nysc' ? 'Corps members' : 'Results'

  return (
    <section aria-label={title} className="mt-8 overflow-hidden rounded-xl border border-ink/15 bg-white">
      <h2 className="border-b border-ink/15 px-5 py-4 font-display text-xl font-semibold sm:px-6">{title}</h2>

      {results.isPending && <LoadingRows count={3} />}
      {results.isError && (
        <div className="p-4">
          <LoadError message={results.error.message} onRetry={() => void results.refetch()} />
        </div>
      )}

      {results.data?.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
            <UserX size={20} aria-hidden className="text-ink/50" />
          </div>
          <p className="text-sm text-ink/70">Nobody joined this class.</p>
        </div>
      )}

      <ul className="divide-y divide-ink/10">
        {results.data?.map((result) => {
          const status = RESULTS[result.status]
          const Icon = status.icon
          return (
            <li
              key={result.enrolmentId}
              className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-canvas/60 sm:px-6"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/5 text-xs font-semibold text-ink/60">
                {result.fullName
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="truncate font-semibold">{result.fullName}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${status.style}`}
                  >
                    <Icon size={11} aria-hidden />
                    {status.label}
                  </span>
                </div>

               {result.certificateNumber ? (
  <Link
    to={`/certificate/${result.certificateNumber}`}
    target="_blank"
    className="font-semibold text-primary underline underline-offset-4"
  >
    {result.certificateNumber}
  </Link>
) : (
  <p className="text-sm text-ink/75">{result.reason}</p>
)}

                {(result.percent !== null || result.certificateNumber || result.reason) && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
                    {result.percent !== null && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold text-ink tabular-nums">
                          {result.percent}%
                        </span>
                        <span className="text-ink/50">attendance</span>
                      </span>
                    )}
                    {result.certificateNumber && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-ink/50">Certificate</span>
                        <span className="font-mono text-xs font-semibold text-ink">
                          {result.certificateNumber}
                        </span>
                      </span>
                    )}
                    {result.reason && (
                      <span className="text-ink/65">{result.reason}</span>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}