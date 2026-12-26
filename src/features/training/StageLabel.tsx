import type { TrainerClass } from './classesApi'
import { getStage, type ClassStage } from './classText'

const STAGES: Record<ClassStage, { label: string; style: string }> = {
  running: { label: 'Running now', style: 'bg-primary text-white' },
  coming: { label: 'Not started', style: 'bg-primary/15 text-primary' },
  'to-finish': { label: 'Ended. Please finish it', style: 'bg-sun text-ink' },
  finished: { label: 'Finished', style: 'bg-ink/10 text-ink' },
  cancelled: { label: 'Cancelled', style: 'bg-alert/15 text-[#9c1c28]' },
}

export function StageLabel({ item }: { item: Pick<TrainerClass, 'status' | 'startDate' | 'endDate'> })  {
  const { label, style } = STAGES[getStage(item)]
  return <span className={`inline-block rounded px-2.5 py-1 text-sm font-semibold ${style}`}>{label}</span>
}