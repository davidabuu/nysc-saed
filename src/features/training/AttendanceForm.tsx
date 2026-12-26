import { useState } from 'react'
import { Check, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useSaveAttendance, type ClassMember } from './classesApi'

const REQUIRED_PERCENT = 70

interface AttendanceFormProps {
  classId: string
  date: string
  members: ClassMember[]
  onRemove: (member: ClassMember) => void
}

export function AttendanceForm({ classId, date, members, onRemove }: AttendanceFormProps) {
  const saveAttendance = useSaveAttendance(classId)
  const [present, setPresent] = useState(
    () =>
      new Set(
        members.filter((member) => member.presentOnDate).map((member) => member.enrolmentId),
      ),
  )

  const isMarked = members.some((member) => member.presentOnDate !== null)
  const presentIds = members
    .map((member) => member.enrolmentId)
    .filter((id) => present.has(id))
  const isEveryone = presentIds.length === members.length
  const absentCount = members.length - presentIds.length

  function toggle(enrolmentId: string) {
    setPresent((previous) => {
      const next = new Set(previous)
      if (!next.delete(enrolmentId)) next.add(enrolmentId)
      return next
    })
  }

  function handleSave() {
    saveAttendance.mutate(
      { date, presentEnrolmentIds: presentIds },
      {
        onSuccess: (saved) =>
          toast.success(`Saved. ${saved.present} present, ${saved.absent} absent.`),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <>
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-ink/10 bg-ink/2 px-5 py-3 sm:px-6">
        <p className="text-sm text-ink/70">
          {isMarked ? 'Already marked. You can still correct it.' : 'Tick everyone who came.'}
        </p>
        <button
          type="button"
          onClick={() =>
            setPresent(
              new Set(isEveryone ? [] : members.map((member) => member.enrolmentId)),
            )
          }
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          {isEveryone ? 'Untick everyone' : 'Tick everyone'}
        </button>
      </div>

      {/* Member rows */}
      <ul className="divide-y divide-ink/10">
        {members.map((member) => {
          const isPresent = present.has(member.enrolmentId)
          return (
            <li
              key={member.enrolmentId}
              className={`group/row flex items-center transition-colors ${
                isPresent ? 'bg-primary/3' : 'hover:bg-canvas'
              }`}
            >
              <label className="group flex min-h-16 flex-1 cursor-pointer items-center gap-3.5 py-3 pl-5 sm:gap-4 sm:pl-6">
                {/* Custom checkbox */}
                <span className="relative flex size-6 shrink-0 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={isPresent}
                    onChange={() => toggle(member.enrolmentId)}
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

                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate font-semibold transition-colors ${
                      isPresent ? 'text-ink' : 'text-ink/85'
                    }`}
                  >
                    {member.fullName}
                  </span>
                  <span className="block text-xs text-ink/55 tabular-nums">
                    {member.callUpNumber}
                  </span>
                </span>

                <Percent member={member} />
              </label>

              {/* Remove action — outside the label so it doesn't toggle the checkbox */}
              <button
                type="button"
                aria-label={`Remove ${member.fullName}`}
                onClick={() => onRemove(member)}
                className="mx-2 inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-red-600 opacity-70 transition-all hover:bg-red-50 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none sm:mx-4 sm:px-3"
              >
                <Trash2 size={14} aria-hidden />
                <span className="hidden sm:inline">Remove</span>
              </button>
            </li>
          )
        })}
      </ul>

      {/* Sticky footer */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 bg-white/95 px-5 py-3.5 shadow-[0_-4px_16px_-6px_rgba(0,0,0,0.08)] backdrop-blur sm:px-6">
        <div className="flex items-center gap-2 text-sm">
          <Users size={16} aria-hidden className="text-ink/40" />
          <p>
            <strong className="font-semibold text-ink tabular-nums">{presentIds.length}</strong>
            <span className="text-ink/60"> of {members.length} present</span>
            {absentCount > 0 && (
              <span className="text-ink/40"> · {absentCount} absent</span>
            )}
          </p>
        </div>
        <button
          type="button"
          disabled={saveAttendance.isPending}
          onClick={handleSave}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-80"
        >
          {saveAttendance.isPending ? 'Saving…' : 'Save attendance'}
        </button>
      </div>
    </>
  )
}

function Percent({ member }: { member: ClassMember }) {
  if (member.percent === null) return null

  const isBelow = member.percent < REQUIRED_PERCENT
  const filled = Math.min(100, Math.max(0, member.percent))

  return (
    <span className="flex shrink-0 flex-col items-end gap-1 pr-1">
      <span
        className={`font-display text-lg leading-none font-semibold tabular-nums ${
          isBelow ? 'text-red-600' : 'text-primary'
        }`}
      >
        {member.percent}%
      </span>
      <span className="h-1 w-16 overflow-hidden rounded-full bg-ink/5">
        <span
          className={`block h-full rounded-full transition-all ${
            isBelow ? 'bg-red-500' : 'bg-primary'
          }`}
          style={{ width: `${filled}%` }}
        />
      </span>
      <span className="text-[11px] text-ink/50 tabular-nums">
        {member.daysPresent} of {member.daysMarked} days
      </span>
    </span>
  )
}