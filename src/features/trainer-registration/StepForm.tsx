import type { FormEventHandler, ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export interface StepProps<TValues> {
  saved: Partial<TValues>
  onNext: (values: TValues) => void
  onBack: (values: Partial<TValues>) => void
}

interface StepFormProps {
  children: ReactNode
  onSubmit: FormEventHandler<HTMLFormElement>
  onBack?: () => void
  submitLabel?: string
  isSending?: boolean
}

export function StepForm({
  children,
  onSubmit,
  onBack,
  submitLabel = 'Continue',
  isSending,
}: StepFormProps) {
  return (
    <form noValidate onSubmit={onSubmit}>
      <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">{children}</div>

      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            disabled={isSending}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft size={18} aria-hidden />
            Back
          </button>
        ) : (
          <span className="hidden sm:block" aria-hidden />
        )}

        <button
          type="submit"
          disabled={isSending}
          className="group inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-8 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:bg-ink hover:shadow-xl hover:shadow-primary/30 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 disabled:shadow-none"
        >
          {isSending ? 'Sending…' : submitLabel}
          {!isSending && (
            <ArrowRight
              size={18}
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5"
            />
          )}
        </button>
      </div>
    </form>
  )
}