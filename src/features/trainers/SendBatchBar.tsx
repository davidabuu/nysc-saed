import { useState } from 'react'
import { Send, TriangleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { useSendBatch, useTrainers } from './trainersApi'

const people = (count: number) => (count === 1 ? '1 trainer' : `${count} trainers`)

export function SendBatchBar() {
  const [isConfirming, setIsConfirming] = useState(false)
  const ready = useTrainers({ status: 'ReadyForHq', page: 1 })
  const sendBatch = useSendBatch()
  const count = ready.data?.totalCount ?? 0

  if (count === 0) return null

  function handleSend() {
    sendBatch.mutate(undefined, {
      onSuccess: (batch) => {
        toast.success(
          `${people(batch.trainerCount)} sent to HQ. Batch ${batch.number}`,
          { duration: 8_000 },
        )
        setIsConfirming(false)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div
      role="region"
      aria-label="Send to HQ"
      className={`mt-6 rounded-xl border px-5 py-4 transition-colors sm:px-6 ${
        isConfirming
          ? 'border-red-200 bg-red-50'
          : 'border-amber-200 bg-amber-50'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
              isConfirming ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isConfirming ? (
              <TriangleAlert size={16} aria-hidden />
            ) : (
              <Send size={16} aria-hidden />
            )}
          </div>
          <div>
            {isConfirming ? (
              <>
                <p className="text-sm font-semibold text-ink">
                  Send {people(count)} to HQ?
                </p>
                <p className="mt-0.5 text-sm text-ink/70">
                  You cannot change them after this.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink">
                  {people(count)} ready for HQ
                </p>
                <p className="mt-0.5 text-sm text-ink/70">
                  Send them as one batch for HQ review.
                </p>
              </>
            )}
          </div>
        </div>

        {isConfirming ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={sendBatch.isPending}
              onClick={() => setIsConfirming(false)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              Not yet
            </button>
            <button
              type="button"
              disabled={sendBatch.isPending}
              onClick={handleSend}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {sendBatch.isPending ? 'Sending…' : 'Yes, send'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Send size={14} aria-hidden />
            Send {count} to HQ
          </button>
        )}
      </div>
    </div>
  )
}