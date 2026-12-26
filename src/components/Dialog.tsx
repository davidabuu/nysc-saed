import { useEffect, useId, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface DialogProps {
  title: string
  onClose: () => void
  children: (close: () => void) => ReactNode
}

export function Dialog({ title, onClose, children }: DialogProps) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const titleId = useId()
  const close = () => dialog?.close()

  useEffect(() => dialog?.showModal(), [dialog])

  return (
    <dialog
      ref={setDialog}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto max-h-[92dvh] w-[min(38rem,94vw)] max-w-none overflow-hidden rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-ink/10 py-2.5 pr-2 pl-5 sm:pl-6">
          <h2
            id={titleId}
            className="min-w-0 flex-1 truncate font-display text-lg font-semibold"
          >
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children(close)}</div>
      </div>
    </dialog>
  )
}