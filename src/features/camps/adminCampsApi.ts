import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { LeaveReason, LeaveStatus } from './myCampApi'

export interface CampSummary {
  id: string
  stateId: number
  state: string
  batch: string
  name: string
  address: string
  firstDay: string
  lastDay: string
  notArrived: number
  inCamp: number
  out: number
  lateToReturn: number
  left: number
}

export interface CampDetails {
  name: string
  address: string
  firstDay: string
  lastDay: string
}

export function useCamps(filters: { stateId: string; page: number }) {
  return useQuery({
    queryKey: ['camps', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(filters.page) })
      if (filters.stateId) query.set('stateId', filters.stateId)
      return api.get<Page<CampSummary>>(`/api/admin/camps?${query}`, signal)
    },
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}

export function useBatches(stateId: string) {
  return useQuery({
    queryKey: ['camp-batches', stateId],
    queryFn: ({ signal }) => api.get<string[]>(`/api/admin/camps/batches?stateId=${stateId}`, signal),
    enabled: stateId !== '',
  })
}

export function useOpenCamp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (camp: CampDetails & { stateId: number; batch: string }) =>
      api.post<{ campId: string; expected: number }>('/api/admin/camps', camp),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['camps'] }),
  })
}

export function useChangeCamp(campId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (camp: CampDetails) => api.put<void>(`/api/admin/camps/${campId}`, camp),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['camps'] }),
  })
}

export interface LeaveItem {
  id: string
  fullName: string
  callUpNumber: string
  camp: string
  state: string
  reason: LeaveReason
  explanation: string
  leaveOn: string
  returnBy: string | null
  status: LeaveStatus
  rejectionReason: string | null
  askedAt: string
}

export function useLeaveRequests(filters: { status: LeaveStatus; page: number }) {
  return useQuery({
    queryKey: ['leave-requests', filters],
    queryFn: ({ signal }) =>
      api.get<Page<LeaveItem>>(`/api/admin/leave-requests?status=${filters.status}&page=${filters.page}`, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  })
}

export function useDecideLeave() {
  const queryClient = useQueryClient()

  return useMutation({
    // A reason means "reject". No reason means "approve".
    mutationFn: ({ id, rejectionReason }: { id: string; rejectionReason?: string }) =>
      rejectionReason === undefined
        ? api.post<void>(`/api/admin/leave-requests/${id}/approve`)
        : api.post<void>(`/api/admin/leave-requests/${id}/reject`, { reason: rejectionReason }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['leave-requests'] }),
  })
}