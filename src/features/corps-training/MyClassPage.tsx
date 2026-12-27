import { useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { formatClassTime, formatDate, sortTimes } from '../training/classText'
import { useCurrentClass, useLeaveClass, type CurrentClass } from './corpsClassesApi'
import { PastClasses } from './PastClasses'
import { SharingSwitch } from '../partners/SharingSwitch'
const REQUIRED_PERCENT = 70

export function MyClassPage() {
  const current = useCurrentClass()
  const [isLeaving, setIsLeaving] = useState(false)
  const item = current.data

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">My class</h1>

      <div className="mt-6">
        {current.isPending && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
            <LoadingRows count={3} />
          </div>
        )}
        {current.isError && (
          <LoadError message={current.error.message} onRetry={() => void current.refetch()} />
        )}

        {item === null && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-ink/10 bg-white px-6 py-12 text-center shadow-sm shadow-ink/5">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/5">
              <GraduationCap size={22} aria-hidden className="text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">You are not in a class now.</p>
              <p className="mt-1 text-sm text-ink/65">
                Browse open classes in your state and join one to start learning.
              </p>
            </div>
            <Link
              to="/app/find-class"
              className="mt-2 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Find a class
            </Link>
          </div>
        )}

        {item && (
          <article className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
            <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-2">
              {/* Class details */}
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {item.title}
                </h2>

                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/70">
                  <GraduationCap size={14} aria-hidden className="shrink-0 text-ink/40" />
                  {item.skill} with{' '}
                  <span className="font-medium text-ink">{item.trainer}</span>
                </p>

                <p className="mt-4 flex items-center gap-1.5 text-sm text-ink/70">
                  <CalendarDays size={14} aria-hidden className="shrink-0 text-ink/40" />
                  {formatDate(item.startDate)} → {formatDate(item.endDate)}
                </p>

                <ul className="mt-1.5 space-y-0.5 text-sm text-ink/70">
                  {sortTimes(item.times).map((time) => (
                    <li
                      key={`${time.day}${time.startsAt}`}
                      className="flex items-center gap-1.5"
                    >
                      <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
                      {formatClassTime(time)}
                    </li>
                  ))}
                </ul>

                <p className="mt-4 flex items-center gap-1.5 text-sm text-ink/70">
                  <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
                  <span className="truncate">
                    {item.venue}, {item.lga}
                  </span>
                </p>
              </div>

              {/* Attendance */}
              <Attendance item={item} />
            </div>

            {item.canLeave && (
              <div className="flex items-center justify-end border-t border-ink/10 px-5 py-3 sm:px-7">
                <button
                  type="button"
                  onClick={() => setIsLeaving(true)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                >
                  Leave this class
                </button>
              </div>
            )}
          </article>
        )}
      </div>
<SharingSwitch />
<PastClasses />

      {isLeaving && item && (
        <LeaveDialog title={item.title} onClose={() => setIsLeaving(false)} />
      )}
    </>
  )
}

function Attendance({
  item: { percent, daysPresent, daysMarked },
}: {
  item: CurrentClass
}) {
  if (percent === null) {
    return (
      <div className="rounded-xl border border-ink/10 bg-ink/2 p-5">
        <div className="flex items-center gap-2">
          <Users size={16} aria-hidden className="text-ink/40" />
          <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">
            Attendance
          </h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          Your trainer has not marked any class yet. You need{' '}
          <strong className="font-semibold text-ink">{REQUIRED_PERCENT}%</strong> to get the
          certificate.
        </p>
      </div>
    )
  }

  const isEnough = percent >= REQUIRED_PERCENT
  const filled = Math.min(100, Math.max(0, percent))

  return (
    <div
      className={`rounded-xl border p-5 ${
        isEnough ? 'border-primary/20 bg-primary/4' : 'border-red-200 bg-red-50/60'
      }`}
    >
      <div className="flex items-center gap-2">
        <Users
          size={16}
          aria-hidden
          className={isEnough ? 'text-primary' : 'text-red-600'}
        />
        <h3
          className={`text-xs font-semibold tracking-widest uppercase ${
            isEnough ? 'text-primary/70' : 'text-red-700/80'
          }`}
        >
          Attendance
        </h3>
      </div>

      <p
        className={`mt-3 font-display text-5xl leading-none font-semibold tracking-tight tabular-nums ${
          isEnough ? 'text-primary' : 'text-red-600'
        }`}
      >
        {percent}%
      </p>

      {/* Progress bar with threshold marker */}
      <div
        aria-hidden
        className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-ink/10 ring-inset"
      >
        <div
          className={`h-full rounded-full transition-all ${
            isEnough ? 'bg-primary' : 'bg-red-500'
          }`}
          style={{ width: `${filled}%` }}
        />
        {/* 70% threshold marker */}
        <div
          className="absolute inset-y-0 left-[70%] w-0.5 bg-ink/50"
          title={`${REQUIRED_PERCENT}% required`}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-ink/50 tabular-nums">
        <span>0%</span>
        <span className="font-semibold text-ink/70">70% required</span>
        <span>100%</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink/70">
        You came to{' '}
        <strong className="font-semibold text-ink">
          {daysPresent} of {daysMarked}
        </strong>{' '}
        {daysMarked === 1 ? 'class' : 'classes'}.{' '}
        {isEnough
          ? 'Keep it at 70% or more to get the certificate.'
          : 'You need 70% to get the certificate.'}
      </p>
    </div>
  )
}

function LeaveDialog({ title, onClose }: { title: string; onClose: () => void }) {
  const leaveClass = useLeaveClass()

  return (
    <Dialog title={`Leave ${title}?`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-sm text-red-800">
              Another person can take your seat. You can then join a different class.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Stay
            </button>
            <button
              type="button"
              disabled={leaveClass.isPending}
              onClick={async () => {
                try {
                  await leaveClass.mutateAsync()
                  toast.success(`You left ${title}`)
                } catch (error) {
                  toast.error(
                    error instanceof Error ? error.message : 'Something went wrong. Try again.',
                  )
                }
                onClose()
              }}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {leaveClass.isPending ? 'Leaving…' : 'Leave class'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}