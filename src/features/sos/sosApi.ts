import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '../../lib/api'
import type { Position } from './location'

export type EmergencyType = 'Accident' | 'Kidnap' | 'Robbery' | 'Medical' | 'Other'

export interface MySos {
  id: string
  type: EmergencyType
  status: 'New' | 'Handling' | 'Resolved' | 'FalseAlarm'
  isOpen: boolean
  sentAt: string
  lastSeenAt: string | null
  handledByName: string | null
}

const REFRESH_EVERY = 15_000

export function useMySos() {
  return useQuery({
    queryKey: ['my-sos'],
    queryFn: ({ signal }) => api.get<{ alert: MySos | null }>('/api/corps/sos', signal),
    refetchInterval: (query) => (query.state.data?.alert?.isOpen ? REFRESH_EVERY : false),
    select: (data) => data.alert,
  })
}

const isRefused = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500

export function useSendSos() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sos: { type: EmergencyType; details: string | null; position: Position | null }) =>
      api.post<{ alertId: string }>('/api/corps/sos', sos),
    // Bad network is common in an emergency, so keep trying.
    networkMode: 'always',
    retry: (count, error) => !isRefused(error) && count < 10,
    retryDelay: 3_000,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-sos'] }),
  })
}

export const sendPosition = (position: Position) => api.post<void>('/api/corps/sos/position', position)

export function useMyPhone() {
  return useQuery({
    queryKey: ['my-phone'],
    queryFn: ({ signal }) => api.get<{ phoneNumber: string | null }>('/api/users/me', signal),
    select: (data) => data.phoneNumber,
  })
}

export function useSavePhone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (phoneNumber: string) => api.put<void>('/api/users/me/phone', { phoneNumber }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-phone'] }),
  })
}