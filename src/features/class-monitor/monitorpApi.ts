import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { TrainerClass } from '../training/classesApi'

export interface MonitoredClass {
  id: string
  title: string
  skill: string
  trainer: string
  stateId: number
  lga: string
  venue: string
  startDate: string
  endDate: string
  capacity: number
  seatsTaken: number
  status: TrainerClass['status']
  isOverdue: boolean
  daysHeld: number
  passed: number
}

export interface MonitorFilters {
  search: string
  stateId: string
  lgaId: string
  status: string
  overdue: boolean
  page: number
}

export function useMonitoredClasses(filters: MonitorFilters) {
  return useQuery({
    queryKey: ['monitored-classes', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams()
      for (const [name, value] of Object.entries(filters)) {
        if (value) query.set(name, String(value))
      }
      return api.get<Page<MonitoredClass>>(`/api/admin/classes?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}