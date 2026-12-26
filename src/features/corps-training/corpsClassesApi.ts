import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { ClassTime } from '../training/classesApi'
import type { Page } from '../trainers/trainersApi'

interface ClassDetails {
  title: string
  skill: string
  trainer: string
  lga: string
  venue: string
  startDate: string
  endDate: string
  times: ClassTime[]
}

export interface OpenClass extends ClassDetails {
  id: string
  capacity: number
  seatsLeft: number
}

export interface CurrentClass extends ClassDetails {
  enrolmentId: string
  classId: string
  canLeave: boolean
  daysPresent: number
  daysMarked: number
  percent: number | null
}

export interface PastClass {
  enrolmentId: string
  title: string
  skill: string
  trainer: string
  startDate: string
  endDate: string
  status: 'Left' | 'ClassCancelled' | 'Removed' | 'Passed' | 'DidNotPass'
  reason: string | null
  certificateNumber: string | null
}

export function useOpenClasses(filters: { search: string; lgaId: string; page: number }) {
  return useQuery({
    queryKey: ['corps', 'open', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(filters.page) })
      if (filters.search) query.set('search', filters.search)
      if (filters.lgaId) query.set('lgaId', filters.lgaId)
      return api.get<Page<OpenClass>>(`/api/corps/classes?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export function useCurrentClass() {
  return useQuery({
    queryKey: ['corps', 'current'],
    queryFn: ({ signal }) => api.get<{ class: CurrentClass | null }>('/api/corps/classes/mine', signal),
    select: (data) => data.class,
  })
}

export function usePastClasses() {
  return useQuery({
    queryKey: ['corps', 'past'],
    queryFn: ({ signal }) => api.get<PastClass[]>('/api/corps/classes/past', signal),
  })
}

export function useJoinClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId: string) => api.post<void>(`/api/corps/classes/${classId}/join`),
    // Refresh after an error too, because the class may have just become full.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['corps'] }),
  })
}

export function useLeaveClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post<void>('/api/corps/classes/mine/leave'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['corps'] }),
  })
}