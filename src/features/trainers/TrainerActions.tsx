import { useState } from 'react'
import { toast } from 'sonner'
import { TextAreaInput } from '../../components/Fields'
import { useAcceptTrainer, useRejectTrainer, type TrainerDetails } from './trainersApi'

const SHORTEST_REASON = 10

export function TrainerActions({ trainer }: { trainer: TrainerDetails }) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string>()
  const accept = useAcceptTrainer()
  const reject = useRejectTrainer()
  const isBusy = accept.isPending || reject.isPending

  function handleAccept() {
    accept.mutate(
      { trainerId: trainer.id },
      {
        onSuccess: () => toast.success(`${trainer.fullName} is ready for HQ`),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  function handleReject() {
    if (reason.trim().length < SHORTEST_REASON) {
      setReasonError(`Write at least ${SHORTEST_REASON} characters. The trainer will read this.`)
      return
    }
    reject.mutate(
      { trainerId: trainer.id, reason: reason.trim() },
      {
        onSuccess: () => toast.success(`${trainer.fullName} was rejected`),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  if (isRejecting) {
    return (
      <div className="border-t border-ink/15 bg-canvas p-5 sm:p-7">
        <TextAreaInput
          name="reason"
          label={`Why are you rejecting ${trainer.fullName}?`}
          autoFocus
          maxLength={500}
          value={reason}
          error={reasonError}
          onChange={(event) => {
            setReason(event.target.value)
            setReasonError(undefined)
          }}
        />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setIsRejecting(false)}
            className="min-h-12 cursor-pointer rounded-lg px-6 font-semibold hover:bg-ink/10 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleReject}
            className="min-h-12 cursor-pointer rounded-lg bg-[#b3202d] px-6 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-70"
          >
            {reject.isPending ? 'Rejecting' : 'Reject trainer'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap justify-end gap-3 border-t border-ink/15 bg-canvas p-5 sm:px-7">
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setIsRejecting(true)}
        className="min-h-12 cursor-pointer rounded-lg border border-[#b3202d] px-6 font-semibold text-[#b3202d] hover:bg-alert/10 disabled:opacity-60"
      >
        Reject
      </button>

      {trainer.status === 'PendingStateReview' && (
        <button
          type="button"
          disabled={isBusy}
          onClick={handleAccept}
          className="min-h-12 cursor-pointer rounded-lg bg-primary px-8 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-70"
        >
          {accept.isPending ? 'Accepting' : 'Accept'}
        </button>
      )}
    </div>
  )
}