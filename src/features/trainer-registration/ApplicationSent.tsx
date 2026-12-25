import { motion } from 'motion/react'
import { CheckCircle2, Copy } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'

const NEXT_STEPS = [
  'Your state office checks your details and documents.',
  'They send you to NYSC headquarters for approval.',
  'Once you are approved, you can log in and start teaching.',
]

export function ApplicationSent({ reference }: { reference: string }) {
  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference)
      toast.success('Reference number copied')
    } catch {
      toast.error('Could not copy. Please write the number down.')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mx-auto max-w-2xl"
    >
      {/* Heading with confirmation mark */}
      <div className="flex items-start gap-3">
        <CheckCircle2 size={28} aria-hidden className="mt-1 shrink-0 text-primary" />
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            We have your application
          </h2>
          <p className="mt-1 text-ink/70">
            Keep the reference number below — you will need it if you contact us.
          </p>
        </div>
      </div>

      {/* Reference card */}
      <div className="mt-7 rounded-xl border border-ink/10 bg-white p-6">
        <p className="text-xs font-semibold tracking-widest text-ink/60 uppercase">
          Your reference number
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <p className="font-display text-3xl font-bold tracking-wide tabular-nums">{reference}</p>
          <button
            type="button"
            onClick={() => void copyReference()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/[0.04] hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <Copy size={16} aria-hidden /> Copy
          </button>
        </div>
      </div>

      {/* Next steps */}
      <h3 className="mt-10 font-display text-xl font-semibold tracking-tight">What happens next</h3>
      <ol className="mt-5 space-y-4 border-l-2 border-ink/10 pl-0">
        {NEXT_STEPS.map((text, index) => (
          <li key={text} className="flex gap-4">
            <span className="relative -ml-[17px] flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-white bg-primary text-sm font-semibold text-white">
              {index + 1}
            </span>
            <span className="pt-1 leading-relaxed text-ink/85">{text}</span>
          </li>
        ))}
      </ol>

      {/* What to do now */}
      <div className="mt-10 rounded-xl border border-ink/10 bg-primary/[0.03] px-5 py-4">
        <p className="text-sm leading-relaxed text-ink/80">
          To see how it is going, log in with your email and password. We will tell you if you are
          still waiting, or why you were not approved.
        </p>
      </div>

      <Link
        to="/login"
        className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-primary px-6 text-base font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Go to login
      </Link>
    </motion.div>
  )
}