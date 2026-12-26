import type { SosAlert } from "./alertsApi";


export const ALERT_STATUS: Record<SosAlert['status'], { label: string; style: string }> = {
  New: { label: 'Needs an answer', style: 'bg-[#b3202d] text-white' },
  Handling: { label: 'Being handled', style: 'bg-sun text-ink' },
  Resolved: { label: 'Resolved', style: 'bg-primary/15 text-primary' },
  FalseAlarm: { label: 'False alarm', style: 'bg-ink/10 text-ink' },
}

/** "just now", "3 minutes ago", "2 hours ago" */
export function timeAgo(moment: string) {
  const minutes = Math.floor((Date.now() - new Date(moment).getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`

  const days = Math.floor(hours / 24)
  return days === 1 ? '1 day ago' : `${days} days ago`
}

/** The phone sends every 15 seconds, so one quiet minute means something changed. */
export const hasLostSignal = (lastSeenAt: string) => Date.now() - new Date(lastSeenAt).getTime() > 60_000