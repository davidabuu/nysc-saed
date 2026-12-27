import type { AgentListItem } from './agentsApi'

const LABELS = {
  Pending: { label: 'Waiting', style: 'bg-amber-50 text-amber-700 ring-amber-200' },
  Approved: { label: 'Approved', style: 'bg-primary/10 text-primary ring-primary/20' },
  Rejected: { label: 'Rejected', style: 'bg-ink/5 text-ink/70 ring-ink/10' },
}

export function AgentStatusLabel({
  agent,
}: {
  agent: Pick<AgentListItem, 'status' | 'accountStatus'>
}) {
  const { label, style } =
    agent.accountStatus === 'Suspended'
      ? { label: 'Suspended', style: 'bg-red-50 text-red-700 ring-red-200' }
      : LABELS[agent.status]

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  )
}