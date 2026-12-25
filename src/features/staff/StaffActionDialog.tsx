import { useEffect, useRef } from 'react'
import { AlertTriangle, CheckCircle2, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useStaffAction, type StaffAction, type StaffMember } from './staffApi'

const TEXT: Record<
  StaffAction,
  {
    title: string
    body: string
    button: string
    busy: string
    done: string
    icon: typeof AlertTriangle
    tone: 'warning' | 'positive' | 'danger'
  }
> = {
  suspend: {
    title: 'Suspend',
    body: 'They will not be able to log in until you reactivate them.',
    button: 'Suspend',
    busy: 'Suspending…',
    done: 'suspended',
    icon: AlertTriangle,
    tone: 'warning',
  },
  reactivate: {
    title: 'Reactivate',
    body: 'They will be able to log in again with their old password.',
    button: 'Reactivate',
    busy: 'Reactivating…',
    done: 'reactivated',
    icon: CheckCircle2,
    tone: 'positive',
  },
  delete: {
    title: 'Delete',
    body: 'Their account will be removed, and you cannot bring it back from here. To stop them for a while, suspend them instead.',
    button: 'Delete',
    busy: 'Deleting…',
    done: 'deleted',
    icon: Trash2,
    tone: 'danger',
  },
}

const TONES = {
  warning: {
    badge: 'bg-amber-100 text-amber-700',
    button: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-600',
  },
  positive: {
    badge: 'bg-primary/10 text-primary',
    button: 'bg-primary hover:bg-ink focus-visible:ring-primary',
  },
  danger: {
    badge: 'bg-red-100 text-red-700',
    button: 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-600',
  },
}

interface StaffActionDialogProps {
  person: StaffMember
  action: StaffAction
  onDone: () => void
  onClose: () => void
}

export function StaffActionDialog({ person, action, onDone, onClose }: StaffActionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const staffAction = useStaffAction()
  const text = TEXT[action]
  const tone = TONES[text.tone]
  const Icon = text.icon

  useEffect(() => dialogRef.current?.showModal(), [])

  function handleConfirm() {
    staffAction.mutate(
      { id: person.id, action },
      {
        onSuccess: () => {
          toast.success(`${person.fullName} ${text.done}`)
          onDone()
          dialogRef.current?.close()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="staff-action-title"
      onClose={onClose}
      className="m-auto w-[min(28rem,94vw)] max-w-none rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-start gap-3 border-b border-ink/10 p-5">
        <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tone.badge}`}>
          <Icon size={16} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="staff-action-title" className="font-display text-lg font-semibold">
            {text.title} {person.fullName}?
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink/70">{text.body}</p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap justify-end gap-2 p-4">
        <button
          type="button"
          disabled={staffAction.isPending}
          onClick={() => dialogRef.current?.close()}
          className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={staffAction.isPending}
          onClick={handleConfirm}
          className={`inline-flex min-h-10 cursor-pointer items-center rounded-lg px-4 text-sm font-semibold text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70 ${tone.button}`}
        >
          {staffAction.isPending ? text.busy : text.button}
        </button>
      </div>
    </dialog>
  )
}