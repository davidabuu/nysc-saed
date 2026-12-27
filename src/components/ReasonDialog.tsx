import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Dialog } from './Dialog'
import { TextAreaInput } from './Fields'

interface ReasonDialogProps {
  title: string
  text: string
  actionLabel: string
  isBusy: boolean
  /** Returns true when it worked, so the popup can close. */
  onConfirm: (reason: string) => Promise<boolean>
  onClose: () => void
}

export function ReasonDialog({
  title,
  text,
  actionLabel,
  isBusy,
  onConfirm,
  onClose,
}: ReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const isTooShort = reason.trim().length < 10

  async function handleConfirm() {
    if (isTooShort) setShowError(true)
    else if (await onConfirm(reason.trim())) onClose()
  }

  return (
    <Dialog title={title} onClose={onClose}>
      {(close) => (
        <>
          {/* Warning banner */}
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-800">{text}</p>
          </div>

          {/* Reason field */}
          <div className="mt-5">
            <TextAreaInput
              name="reason"
              label="Why?"
              rows={4}
              maxLength={500}
              placeholder="Write a few words, so the other person understands."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              error={
                showError && isTooShort ? 'Write at least 10 letters.' : undefined
              }
            />
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Not now
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleConfirm()}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {isBusy ? 'Saving…' : actionLabel}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}