import { useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react'
import { Link, useParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { AttendanceForm } from './AttendanceForm'
import { CancelClassDialog, FinishClassDialog, RemoveMemberDialog } from './ClassDialogs'
import { useClassMembers, useMyClass, type ClassMember, type TrainerClass } from './classesApi'
import { ClassResults } from './ClassResults'
import { formatClassTime, formatDate, getDaysToMark, sortTimes, today } from './classText'
import { StageLabel } from './StageLabel'

export function ClassPage() {
  const { classId = '' } = useParams()
  const trainingClass = useMyClass(classId)

  return (
    <>
      <Link
        to="/app/classes"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> My classes
      </Link>

      {trainingClass.isPending && (
        <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          <LoadingRows count={3} />
        </div>
      )}
      {trainingClass.isError && (
        <LoadError
          message={trainingClass.error.message}
          onRetry={() => void trainingClass.refetch()}
        />
      )}
      {trainingClass.data && <ClassContent item={trainingClass.data} />}
    </>
  )
}

function ClassContent({ item }: { item: TrainerClass }) {
  const [dialog, setDialog] = useState<'cancel' | 'finish' | null>(null)
  const isOpen = item.status === 'Open'
  const canFinish = isOpen && today() >= item.endDate
  const canCancel = isOpen && today() <= item.endDate

  return (
    <>
      {/* Title + stage */}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{item.title}</h1>
        <StageLabel item={item} />
      </div>

      {/* Fact grid */}
      <dl className="mt-5 grid gap-x-8 gap-y-4 rounded-xl border border-ink/10 bg-white p-5 shadow-sm shadow-ink/5 sm:grid-cols-3 sm:p-6">
        {/* When */}
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <CalendarDays size={14} aria-hidden className="text-primary" />
            When
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>
              {formatDate(item.startDate)} → {formatDate(item.endDate)}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {sortTimes(item.times).map((time) => (
                <li
                  key={`${time.day}${time.startsAt}`}
                  className="flex items-center gap-1.5 text-ink/65"
                >
                  <Clock size={12} aria-hidden className="shrink-0 text-ink/40" />
                  {formatClassTime(time)}
                </li>
              ))}
            </ul>
          </dd>
        </div>

        {/* Where */}
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <MapPin size={14} aria-hidden className="text-primary" />
            Where
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>{item.venue}</p>
            <p className="mt-0.5 text-ink/55">{item.lga}</p>
          </dd>
        </div>

        {/* Skill */}
        <div>
          <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <GraduationCap size={14} aria-hidden className="text-primary" />
            Skill
          </dt>
          <dd className="mt-2 text-sm text-ink/80">
            <p>{item.skill}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-ink/55">
              <Users size={12} aria-hidden className="shrink-0 text-ink/40" />
              {item.seatsTaken} of {item.capacity} joined
            </p>
          </dd>
        </div>
      </dl>

      {/* Finish prompt */}
      {canFinish && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <CheckCircle2 size={16} aria-hidden />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {today() === item.endDate ? 'Today is the last day.' : 'This class has ended.'}
                </p>
                <p className="mt-0.5 text-sm text-ink/70">
                  Mark attendance, then finish it to give certificates.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDialog('finish')}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Finish class
            </button>
          </div>
        </div>
      )}

      {isOpen ? <Register item={item} /> : <ClassResults classId={item.id} />}

      {canCancel && (
        <button
          type="button"
          onClick={() => setDialog('cancel')}
          className="mt-6 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
        >
          Cancel this class
        </button>
      )}

      {dialog === 'cancel' && <CancelClassDialog item={item} onClose={() => setDialog(null)} />}
      {dialog === 'finish' && <FinishClassDialog item={item} onClose={() => setDialog(null)} />}
    </>
  )
}

function Register({ item }: { item: TrainerClass }) {
  const days = getDaysToMark(item)
  const [chosenDate, setChosenDate] = useState(days[0]?.date)
  const [toRemove, setToRemove] = useState<ClassMember | null>(null)
  const members = useClassMembers(item.id, chosenDate ?? today())

  return (
    <section
      aria-label="Corps members"
      className="mt-8 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
    >
      {/* Header + day selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
        <div>
          <h2 className="font-display text-lg font-semibold sm:text-xl">Corps members</h2>
          <p className="mt-0.5 text-sm text-ink/60">
            {members.data
              ? members.data.length === 1
                ? '1 person in this class'
                : `${members.data.length} people in this class`
              : 'Loading…'}
          </p>
        </div>
        {chosenDate && (
          <select
            aria-label="Class day"
            value={chosenDate}
            onChange={(event) => setChosenDate(event.target.value)}
            className="h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm font-medium text-ink transition-colors focus:border-primary focus:ring-3 focus:ring-primary/25 focus:outline-none sm:w-auto"
          >
            {days.map(({ date, label }) => (
              <option key={date} value={date}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      {members.isPending && <LoadingRows count={3} />}

      {members.isError && (
        <div className="p-4">
          <LoadError message={members.error.message} onRetry={() => void members.refetch()} />
        </div>
      )}

      {members.data?.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
            <Users size={20} aria-hidden className="text-ink/50" />
          </div>
          <p className="text-sm text-ink/70">Nobody is in this class yet.</p>
        </div>
      )}

      {members.data && members.data.length > 0 && chosenDate && (
        <AttendanceForm
          key={chosenDate}
          classId={item.id}
          date={chosenDate}
          members={members.data}
          onRemove={setToRemove}
        />
      )}

      {members.data && members.data.length > 0 && !chosenDate && (
        <>
          <p className="border-b border-ink/10 bg-ink/2 px-5 py-3 text-sm text-ink/70 sm:px-6">
            {today() < item.startDate
              ? `You can mark attendance from ${formatDate(item.startDate)}.`
              : 'There is no class day to mark right now. Days older than 7 days are locked.'}
          </p>
          <ul className="divide-y divide-ink/10">
            {members.data.map((member) => (
              <li key={member.enrolmentId} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/5 text-xs font-semibold text-ink/60">
                  {member.fullName
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{member.fullName}</span>
                  <span className="block text-xs text-ink/55 tabular-nums">
                    {member.callUpNumber}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {toRemove && (
        <RemoveMemberDialog classId={item.id} member={toRemove} onClose={() => setToRemove(null)} />
      )}
    </section>
  )
}