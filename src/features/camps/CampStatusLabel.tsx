import { AlertTriangle } from 'lucide-react'
import { CAMP_STATUS, type CampStatus } from './campText'

// Override the "late" state with a danger pill + icon so it reads as an alert,
// not just a colored label. Everything else delegates to CAMP_STATUS.
export function CampStatusLabel({ status, isLate }: { status: CampStatus; isLate?: boolean }) {
  if (isLate) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-red-700 ring-1 ring-red-200 ring-inset">
        <AlertTriangle size={11} aria-hidden />
        Late to return
      </span>
    )
  }

  const { label, style } = CAMP_STATUS[status]

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  )
}