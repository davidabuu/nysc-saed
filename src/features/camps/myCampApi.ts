import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { CampStatus } from './campText'

export const LEAVE_REASONS = {
  Medical: 'Medical',
  FamilyEmergency: 'Family emergency',
  Exam: 'Exam',
  Official: 'Official',
  Other: 'Other',
} as const

export type LeaveReason = keyof typeof LEAVE_REASONS
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Used' | 'Expired' | 'Cancelled'

export interface MyLeave {
  id: string
  reason: LeaveReason
  explanation: string
  leaveOn: string
  returnBy: string | null
  status: LeaveStatus
  rejectionReason: string | null
  askedAt: string
}

export interface MyCamp {
  name: string
  state: string
  address: string
  firstDay: string
  lastDay: string
  status: CampStatus
  arrivedAt: string | null
  returnBy: string | null
  isLate: boolean
  latestRequest: MyLeave | null
  movements: { type: 'Arrived' | 'WentOut' | 'Returned' | 'LeftForGood' | 'AllowedBack'; at: string }[]
}

const REFRESH_EVERY = 15_000

export function useMyCamp() {
  return useQuery({
    queryKey: ['my-camp'],
    queryFn: ({ signal }) => api.get<{ camp: MyCamp | null }>('/api/corps/camp', signal),
    select: (data) => data.camp,
    refetchInterval: REFRESH_EVERY,
  })
}

export interface AskToLeave {
  reason: LeaveReason
  explanation: string
  leaveOn: string
  /** Empty when the person is not coming back. */
  returnBy: string | null
}

export function useAskToLeave() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: AskToLeave) => api.post<void>('/api/corps/camp/leave', request),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['my-camp'] }),
  })
}

export function useCancelLeave() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post<void>('/api/corps/camp/leave/cancel'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['my-camp'] }),
  })
}