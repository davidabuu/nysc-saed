import type { ApplicationStatus } from './trainersApi'

const STATUS: Record<ApplicationStatus, { label: string; style: string }> = {
  PendingStateReview: { label: 'To check', style: 'bg-amber-50 text-amber-700 ring-amber-200' },
  ReadyForHq: { label: 'Ready', style: 'bg-primary/10 text-primary ring-primary/20' },
  SentToHq: { label: 'Sent to HQ', style: 'bg-ink/5 text-ink/70 ring-ink/10' },
  Approved: { label: 'Approved', style: 'bg-primary text-white ring-primary' },
  Rejected: { label: 'Rejected', style: 'bg-red-50 text-red-700 ring-red-200' },
}

export function StatusLabel({ status }: { status: ApplicationStatus }) {
  const { label, style } = STATUS[status]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  )
}