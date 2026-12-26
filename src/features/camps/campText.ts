import { DoorOpen, LogIn, LogOut, RotateCcw, Undo2, type LucideIcon } from 'lucide-react'

/** "2026-12-26T17:05:00Z" becomes "26 Dec, 6:05 pm" in Nigerian time. */
export const formatMoment = (moment: string) =>
  new Date(moment).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Lagos',
  })

export type CampStatus = 'NotArrived' | 'InCamp' | 'Out' | 'Left'

export const CAMP_STATUS: Record<CampStatus, { label: string; style: string }> = {
  NotArrived: { label: 'Not arrived', style: 'bg-ink/10 text-ink' },
  InCamp: { label: 'In camp', style: 'bg-primary text-white' },
  Out: { label: 'Out', style: 'bg-sun text-ink' },
  Left: { label: 'Left for good', style: 'bg-ink/10 text-ink' },
}

export type MovementType = 'Arrived' | 'WentOut' | 'Returned' | 'LeftForGood' | 'AllowedBack'

interface MovementText {
  label: string
  tone: 'positive' | 'danger' | 'neutral'
  icon: LucideIcon
}

export const MOVEMENTS: Record<MovementType, MovementText> = {
  Arrived: { label: 'Arrived in camp', tone: 'positive', icon: LogIn },
  WentOut: { label: 'Went out', tone: 'neutral', icon: DoorOpen },
  Returned: { label: 'Came back', tone: 'positive', icon: RotateCcw },
  LeftForGood: { label: 'Left for good', tone: 'danger', icon: LogOut },
  AllowedBack: { label: 'Allowed back by the state', tone: 'neutral', icon: Undo2 },
}