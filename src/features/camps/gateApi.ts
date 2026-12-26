import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { CampStatus } from './campText'

export interface GatePerson {
  id: string
  fullName: string
  callUpNumber: string
  gender: string
  status: CampStatus
  arrivedAt: string | null
  lastMovedAt: string | null
  returnBy: string | null
  isLate: boolean
  /** The API decides this, so the screen and the rules always agree. */
  action: 'None' | 'CheckIn' | 'CheckOut'
  message: string
}

export function useGateSearch(filters: { search: string; status: string; page: number }) {
  return useQuery({
    queryKey: ['gate', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(filters.page) })
      if (filters.search) query.set('search', filters.search)
      if (filters.status) query.set('status', filters.status)
      return api.get<Page<GatePerson>>(`/api/gate/members?${query}`, signal)
    },
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  })
}

export function useGateMove() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'CheckIn' | 'CheckOut' }) =>
      api.post<{ fullName: string; status: CampStatus; returnBy: string | null }>(
        `/api/gate/members/${id}/${action === 'CheckIn' ? 'check-in' : 'check-out'}`,
      ),
    // Refresh after an error too, because another officer may have changed this person.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['gate'] }),
  })
}