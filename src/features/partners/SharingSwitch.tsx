import { Eye, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useChangeSharing, useSharing } from './partnerViewApi'

export function SharingSwitch() {
  const sharing = useSharing()
  const changeSharing = useChangeSharing()

  if (!sharing.data) return null

  // Show the new choice at once, while it is being saved.
  const isSharing = changeSharing.isPending
    ? changeSharing.variables
    : sharing.data.isSharing

  async function handleChange(wantsToShare: boolean) {
    try {
      await changeSharing.mutateAsync(wantsToShare)
      toast.success(
        wantsToShare
          ? 'Partners can see your details now'
          : 'Partners cannot see your details now',
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <section
      aria-label="Sharing with partners"
      className="mt-8 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
    >
      <div className="flex items-start gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
            isSharing
              ? 'bg-primary/10 text-primary'
              : 'bg-ink/5 text-ink/60'
          }`}
        >
          {isSharing ? (
            <Eye size={16} aria-hidden />
          ) : (
            <ShieldCheck size={16} aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">
            {isSharing
              ? 'Partners can see your details'
              : 'Your details are private'}
          </p>
          <p className="mt-0.5 text-sm text-ink/65">
            {isSharing
              ? 'Name, skill, class, attendance and certificate are visible to approved partners.'
              : 'You are not sharing your details with partners right now.'}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <label className="group flex cursor-pointer items-start justify-between gap-6">
          <span className="min-w-0">
            <span className="block text-base font-semibold text-ink">
              Let partners see my details
            </span>
            <span className="mt-1 block max-w-prose text-sm leading-relaxed text-ink/70">
              Companies, banks and NGOs that NYSC approved can see your name,
              skill, class, attendance and certificate. They will not see your
              NIN, call-up number or phone. You can change this any time.
            </span>
          </span>

          {/* Custom switch */}
          <span className="relative mt-1 flex shrink-0 items-center">
            <input
              type="checkbox"
              role="switch"
              aria-checked={isSharing}
              checked={isSharing}
              disabled={changeSharing.isPending}
              onChange={(event) => void handleChange(event.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors ${
                isSharing ? 'bg-primary' : 'bg-ink/20'
              } ${changeSharing.isPending ? 'opacity-60' : ''} peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 peer-disabled:cursor-wait`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
                  isSharing ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                {isSharing && (
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-primary"
                  />
                )}
              </span>
            </span>
          </span>
        </label>
      </div>
    </section>
  )
}