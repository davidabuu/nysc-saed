const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** "today", "yesterday" or "5 days ago" */
export function daysAgo(date: string) {
  const start = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const days = Math.round((start(new Date(date)) - start(new Date())) / 86_400_000)
  return relative.format(days, 'day')
}