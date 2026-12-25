import type { ComponentProps } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'

import type { Page } from './trainersApi'
import type { StatusLabel } from './Statuslabel'

interface TrainerRow {
  id: string
  fullName: string
  category: string | null
  state: string | null
  lga: string | null
  status: ComponentProps<typeof StatusLabel>['status']
}

export interface TrainerFilters {
  search: string
  status: string
  stateId: string
  lgaId: string
  page: number
}

export function useTrainerSearch(filters: TrainerFilters) {
  return useQuery({
    // Starts with "trainers", so it refreshes after someone accepts, rejects or approves.
    queryKey: ['trainers', 'search', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams()
      for (const [name, value] of Object.entries(filters)) {
        if (value) query.set(name, String(value))
      }
      return api.get<Page<TrainerRow>>(`/api/admin/trainers?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}