import { WEEKDAYS, type ClassTime, type TrainerClass } from './classesApi'

/** Today in Nigeria, like "2026-12-26". */
export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date())

/** "2027-01-11" becomes "11 Jan 2027". */
export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** "14:30:00" becomes "2:30pm". */
export function formatTime(time: string) {
  const [hour, minute] = time.split(':')
  const hours = Number(hour)
  return `${hours % 12 || 12}${minute === '00' ? '' : `:${minute}`}${hours < 12 ? 'am' : 'pm'}`
}

export const formatClassTime = ({ day, startsAt, endsAt }: ClassTime) =>
  `${day}, ${formatTime(startsAt)} to ${formatTime(endsAt)}`

const dayNumber = (day: string) => WEEKDAYS.findIndex((weekday) => weekday === day)

export const sortTimes = (times: ClassTime[]) =>
  [...times].sort(
    (a, b) => dayNumber(a.day) - dayNumber(b.day) || a.startsAt.localeCompare(b.startsAt),
  )

export type ClassStage = 'cancelled' | 'finished' | 'coming' | 'running' | 'to-finish'

export function getStage({ status, startDate, endDate }: Pick<TrainerClass, 'status' | 'startDate' | 'endDate'>): ClassStage {
  if (status === 'Cancelled') return 'cancelled'
  if (status === 'Finished') return 'finished'
  if (today() < startDate) return 'coming'
  return today() > endDate ? 'to-finish' : 'running'
}

const DAYS_TO_CORRECT = 7

/** Days this class was held in the last week, newest first. Older days are locked. */
export function getDaysToMark({ startDate, endDate, times }: TrainerClass) {
  const days: { date: string; label: string }[] = []

  for (let back = 0; back <= DAYS_TO_CORRECT; back++) {
    const day = new Date(`${today()}T00:00:00Z`)
    day.setUTCDate(day.getUTCDate() - back)

    const date = day.toISOString().slice(0, 10)
    const weekday = day.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })

    if (date >= startDate && date <= endDate && times.some((time) => time.day === weekday)) {
      days.push({ date, label: `${back === 0 ? 'Today' : weekday}, ${formatDate(date)}` })
    }
  }

  return days
}