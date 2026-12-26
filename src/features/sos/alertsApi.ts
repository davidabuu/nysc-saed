import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { Position } from './location'
import type { EmergencyType, MySos } from './sosApi'

export interface SosAlert {
  id: string
  fullName: string
  callUpNumber: string
  phoneNumber: string | null
  state: string | null
  lga: string | null
  type: EmergencyType
  details: string | null
  status: MySos['status']
  sentAt: string
  latitude: number | null
  longitude: number | null
  accuracyMeters: number | null
  lastSeenAt: string | null
  handledByName: string | null
  handledAt: string | null
  closedByName: string | null
  closedAt: string | null
  outcome: string | null
  earlierFalseAlarms: number
}

export type PathPoint = Position & { at: string }

const REFRESH_EVERY = 10_000

export function useOpenAlerts() {
  return useQuery({
    queryKey: ['sos-alerts', 'open'],
    queryFn: ({ signal }) => api.get<Page<SosAlert>>('/api/admin/sos?open=true&pageSize=100', signal),
    refetchInterval: REFRESH_EVERY,
    // Keep checking when the officer is on another tab.
    refetchIntervalInBackground: true,
  })
}

export function useClosedAlerts(filters: { status: 'Resolved' | 'FalseAlarm'; page: number }, enabled: boolean) {
  return useQuery({
    queryKey: ['sos-alerts', filters],
    queryFn: ({ signal }) =>
      api.get<Page<SosAlert>>(`/api/admin/sos?status=${filters.status}&page=${filters.page}`, signal),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useAlert(alertId: string) {
  return useQuery({
    queryKey: ['sos-alerts', 'one', alertId],
    queryFn: ({ signal }) =>
      api.get<{ alert: SosAlert; path: PathPoint[] }>(`/api/admin/sos/${alertId}`, signal),
    refetchInterval: (query) => (query.state.data?.alert.closedAt ? false : REFRESH_EVERY),
  })
}

export function useHandleAlert(alertId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post<void>(`/api/admin/sos/${alertId}/handle`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sos-alerts'] }),
  })
}

export function useCloseAlert(alertId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (result: { isFalseAlarm: boolean; outcome: string }) =>
      api.post<void>(`/api/admin/sos/${alertId}/close`, result),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sos-alerts'] }),
  })
}