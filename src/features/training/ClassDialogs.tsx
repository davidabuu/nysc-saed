import { useState } from 'react'
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'
import {
  useCancelClass,
  useClassMembers,
  useFinishClass,
  useRemoveMember,
  type ClassMember,
  type TrainerClass,
} from './classesApi'
import { today } from './classText'

const REQUIRED_PERCENT = 70
const isTooShort = (reason: string) => reason.trim().length < 10

interface RemoveMemberDialogProps {
  classId: string
  member: ClassMember
  onClose: () => void
}

export function RemoveMemberDialog({ classId, member, onClose }: RemoveMemberDialogProps) {
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const removeMember = useRemoveMember(classId)

  function handleRemove(close: () => void) {
    if (isTooShort(reason)) {
      setShowError(true)
      return
    }
    removeMember.mutate(
      { enrolmentId: member.enrolmentId, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success(`${member.fullName} was removed`)
          close()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Dialog title={`Remove ${member.fullName}?`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-sm text-red-800">
              They will read your reason, and NYSC can read it too.
            </p>
          </div>

          <div className="mt-5">
            <TextAreaInput
              name="remove-reason"
              label="Why are you removing them?"
              rows={4}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              error={showError && isTooShort(reason) ? 'Write at least 10 letters.' : undefined}
            />
          </div>

          <DialogButtons
            backLabel="Keep them"
            actionLabel={removeMember.isPending ? 'Removing…' : 'Remove'}
            isPending={removeMember.isPending}
            isDanger
            onBack={close}
            onAction={() => handleRemove(close)}
          />
        </>
      )}
    </Dialog>
  )
}

export function CancelClassDialog({ item, onClose }: { item: TrainerClass; onClose: () => void }) {
  const cancelClass = useCancelClass(item.id)

  return (
    <Dialog title="Cancel this class?" onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-sm text-red-800">
              {item.seatsTaken === 0
                ? 'Nobody has joined it yet.'
                : `${item.seatsTaken === 1 ? '1 person' : `${item.seatsTaken} people`} joined. They will be free to join another class.`}{' '}
              You cannot undo this.
            </p>
          </div>

          <DialogButtons
            backLabel="Keep the class"
            actionLabel={cancelClass.isPending ? 'Cancelling…' : 'Cancel class'}
            isPending={cancelClass.isPending}
            isDanger
            onBack={close}
            onAction={() =>
              cancelClass.mutate(undefined, {
                onSuccess: () => {
                  toast.success('The class was cancelled')
                  close()
                },
                onError: (error) => toast.error(error.message),
              })
            }
          />
        </>
      )}
    </Dialog>
  )
}

export function FinishClassDialog({ item, onClose }: { item: TrainerClass; onClose: () => void }) {
  const members = useClassMembers(item.id, today())
  const finishClass = useFinishClass(item.id)
  // The people the trainer is failing, and the reason for each one.
  const [failed, setFailed] = useState<Record<string, string>>({})
  const [showErrors, setShowErrors] = useState(false)

  const passing = (members.data ?? []).filter(
    (member) => (member.percent ?? 0) >= REQUIRED_PERCENT && !(member.enrolmentId in failed),
  ).length

  function toggleFailed(enrolmentId: string) {
    setFailed(({ [enrolmentId]: current, ...others }) =>
      current === undefined ? { ...others, [enrolmentId]: '' } : others,
    )
  }

  function handleFinish(close: () => void) {
    if (Object.values(failed).some(isTooShort)) {
      setShowErrors(true)
      return
    }
    finishClass.mutate(
      Object.entries(failed).map(([enrolmentId, reason]) => ({ enrolmentId, reason: reason.trim() })),
      {
        onSuccess: (result) => {
          toast.success(`Class finished. ${result.passed} passed, ${result.didNotPass} did not.`, {
            duration: 8_000,
          })
          close()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Dialog title="Finish this class" onClose={onClose}>
      {(close) => (
        <>
          <p className="text-sm leading-relaxed text-ink/75">
            Everyone who came to {REQUIRED_PERCENT}% of the classes gets a certificate. You cannot
            change this later.
          </p>

          {members.isPending && <LoadingRows count={3} />}
          {members.isError && (
            <div className="mt-4">
              <LoadError message={members.error.message} onRetry={() => void members.refetch()} />
            </div>
          )}

          <ul className="mt-5 divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10">
            {members.data?.map((member) => {
              const percent = member.percent ?? 0
              const hasAttended = percent >= REQUIRED_PERCENT
              const reason = failed[member.enrolmentId]
              const isFailed = reason !== undefined

              return (
                <li
                  key={member.enrolmentId}
                  className={`px-4 py-4 transition-colors ${isFailed ? 'bg-red-50/40' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{member.fullName}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span
                          className={`font-display text-base font-semibold tabular-nums ${
                            hasAttended ? 'text-primary' : 'text-red-600'
                          }`}
                        >
                          {percent}%
                        </span>
                        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/5">
                          <span
                            className={`block h-full rounded-full transition-all ${
                              hasAttended ? 'bg-primary' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(100, percent)}%` }}
                          />
                        </span>
                        {!hasAttended && (
                          <span className="text-xs font-medium text-red-600">No certificate</span>
                        )}
                      </div>
                    </div>

                    {hasAttended && (
                      <label className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:border-red-300 hover:bg-red-50 group">
                        <input
                          type="checkbox"
                          checked={isFailed}
                          onChange={() => toggleFailed(member.enrolmentId)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden
                          className="flex size-4 items-center justify-center rounded border-2 border-ink/25 bg-white transition-all peer-checked:border-red-500 peer-checked:bg-red-500 peer-focus-visible:ring-2 peer-focus-visible:ring-red-500/40 peer-focus-visible:ring-offset-2"
                        >
                          <XCircle
                            size={12}
                            aria-hidden
                            className="text-white opacity-0 transition-opacity peer-checked:opacity-100"
                          />
                        </span>
                        Did not pass
                      </label>
                    )}
                  </div>

                  {isFailed && (
                    <div className="mt-3">
                      <TextAreaInput
                        name={`fail-reason-${member.enrolmentId}`}
                        label="Why did they not pass?"
                        rows={2}
                        maxLength={500}
                        value={reason}
                        onChange={(event) =>
                          setFailed((previous) => ({
                            ...previous,
                            [member.enrolmentId]: event.target.value,
                          }))
                        }
                        error={
                          showErrors && isTooShort(reason) ? 'Write at least 10 letters.' : undefined
                        }
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {members.data && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/4 px-4 py-2.5 text-sm">
              <CheckCircle2 size={16} aria-hidden className="shrink-0 text-primary" />
              <p className="text-ink/80">
                <strong className="font-semibold text-ink">{passing}</strong> of{' '}
                {members.data.length} will get a certificate.
              </p>
            </div>
          )}

          <DialogButtons
            backLabel="Not yet"
            actionLabel={finishClass.isPending ? 'Finishing…' : 'Finish class'}
            isPending={finishClass.isPending || !members.data}
            onBack={close}
            onAction={() => handleFinish(close)}
          />
        </>
      )}
    </Dialog>
  )
}

interface DialogButtonsProps {
  backLabel: string
  actionLabel: string
  isPending: boolean
  isDanger?: boolean
  onBack: () => void
  onAction: () => void
}

function DialogButtons({
  backLabel,
  actionLabel,
  isPending,
  isDanger,
  onBack,
  onAction,
}: DialogButtonsProps) {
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
        disabled={isPending}
        onClick={onAction}
        className={`inline-flex min-h-10 cursor-pointer items-center rounded-lg px-4 text-sm font-semibold text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70 ${
          isDanger
            ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-600'
            : 'bg-primary hover:bg-ink focus-visible:ring-primary'
        }`}
      >
        {actionLabel}
      </button>
    </div>
  )
}