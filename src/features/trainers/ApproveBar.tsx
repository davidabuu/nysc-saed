import { useState } from 'react'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useApproveBatch } from './batchesApi'

const people = (count: number) => (count === 1 ? '1 trainer' : `${count} trainers`)

export function ApproveBar({ batchId, count }: { batchId: string; count: number }) {
  const [isConfirming, setIsConfirming] = useState(false)
  const approve = useApproveBatch()

  async function handleApprove() {
  try {
    const { approvedCount } = await approve.mutateAsync(batchId)
    toast.success(`${people(approvedCount)} approved. They can log in now.`, { duration: 8_000 })
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Something went wrong. Try again.')
  }
}

  return (
    <div
      role="region"
      aria-label="Approve"
      className={`mt-6 rounded-xl border px-5 py-4 transition-colors sm:px-6 ${
        isConfirming ? 'border-primary/25 bg-primary/6' : 'border-amber-200 bg-amber-50'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
              isConfirming ? 'bg-primary/15 text-primary' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isConfirming ? (
              <CheckCircle2 size={16} aria-hidden />
            ) : (
              <ShieldCheck size={16} aria-hidden />
            )}
          </div>
          <div>
            {isConfirming ? (
              <>
                <p className="text-sm font-semibold text-ink">Approve {people(count)}?</p>
                <p className="mt-0.5 text-sm text-ink/70">
                  They will get a trainer ID and can log in.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink">
                  {people(count)} waiting for your approval
                </p>
                <p className="mt-0.5 text-sm text-ink/70">
                  Approving gives them a trainer ID and access to the platform.
                </p>
              </>
            )}
          </div>
        </div>

        {isConfirming ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={approve.isPending}
              onClick={() => setIsConfirming(false)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              Not yet
            </button>
            <button
              type="button"
              disabled={approve.isPending}
              onClick={handleApprove}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {approve.isPending ? 'Approving…' : 'Yes, approve'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <CheckCircle2 size={14} aria-hidden />
            {count === 1 ? 'Approve' : `Approve all ${count}`}
          </button>
        )}
      </div>
    </div>
  )
}