import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { CampStatus } from './campText'
import type { LeaveReason, MyCamp } from './myCampApi'

export interface CampPerson {
  id: string
  fullName: string
  callUpNumber: string
  gender: string
  status: CampStatus
  arrivedAt: string | null
  lastMovedAt: string | null
  returnBy: string | null
  isLate: boolean
}

export interface HistoryItem {
  type: MyCamp['movements'][number]['type']
  officerName: string
  at: string
}

export function useCampPeople(filters: { campId: string; search: string; show: string; page: number }) {
  return useQuery({
    queryKey: ['camp-people', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ campId: filters.campId, page: String(filters.page) })
      if (filters.search) query.set('search', filters.search)
      if (filters.show === 'Late') query.set('late', 'true')
      else if (filters.show) query.set('status', filters.show)
      return api.get<Page<CampPerson>>(`/api/admin/camp-members?${query}`, signal)
    },
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}

export function usePersonHistory(personId: string) {
  return useQuery({
    queryKey: ['camp-people', 'history', personId],
    queryFn: ({ signal }) => api.get<HistoryItem[]>(`/api/admin/camp-members/${personId}/history`, signal),
  })
}

function useCampAction<TInput, TResult>(send: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: send,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['camp-people'] }),
        queryClient.invalidateQueries({ queryKey: ['camps'] }),
      ]),
  })
}

export const useUrgentLeave = () =>
  useCampAction(
    ({ personId, ...leave }: {
      personId: string
      reason: LeaveReason
      explanation: string
      returnBy: string | null
    }) => api.post<void>(`/api/admin/camp-members/${personId}/urgent-leave`, leave),
  )

export const useAllowBack = () =>
  useCampAction((personId: string) => api.post<void>(`/api/admin/camp-members/${personId}/allow-back`))

export const useAddNewPeople = () =>
  useCampAction((campId: string) => api.post<{ added: number }>(`/api/admin/camps/${campId}/add-new-members`))