import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from './trainersApi'

export type BatchStatus = 'WaitingForHq' | 'Approved'

export interface BatchListItem {
  id: string
  number: string
  state: string | null
  status: BatchStatus
  trainerCount: number
  sentBy: string | null
  sentAt: string
  approvedAt: string | null
}

export function useBatches(filters: { status: BatchStatus; stateId: string; page: number }) {
  return useQuery({
    queryKey: ['batches', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ status: filters.status, page: String(filters.page) })
      if (filters.stateId) query.set('stateId', filters.stateId)
      return api.get<Page<BatchListItem>>(`/api/admin/trainer-batches?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export function useApproveBatch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (batchId: string) =>
      api.post<{ number: string; approvedCount: number }>(`/api/admin/trainer-batches/${batchId}/approve`),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['batches'] }),
        queryClient.invalidateQueries({ queryKey: ['trainers'] }),
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] === 'trainer' && queryKey.length === 2,
        }),
      ]),
  })
}