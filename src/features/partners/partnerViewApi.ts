import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'

export interface SkillTotal {
  skill: string
  learning: number
  passed: number
}

export interface Overview {
  learning: number
  passed: number
  skills: SkillTotal[]
}

export function useOverview(stateId: string) {
  return useQuery({
    queryKey: ['partner-overview', stateId],
    queryFn: ({ signal }) =>
      api.get<Overview>(`/api/partner/overview${stateId ? `?stateId=${stateId}` : ''}`, signal),
    placeholderData: keepPreviousData,
  })
}

export interface TrainedPerson {
  id: string
  fullName: string
  skill: string
  classTitle: string
  trainer: string
  stateId: number
  lga: string
  hasPassed: boolean
  percent: number | null
  certificateNumber: string | null
}

export function useTrainedPeople(filters: { skill: string; stateId: string; passedOnly: boolean; page: number }) {
  return useQuery({
    queryKey: ['partner-people', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(filters.page) })
      if (filters.skill) query.set('skill', filters.skill)
      if (filters.stateId) query.set('stateId', filters.stateId)
      if (filters.passedOnly) query.set('passedOnly', 'true')
      return api.get<Page<TrainedPerson>>(`/api/partner/people?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export function useSharing() {
  return useQuery({
    queryKey: ['sharing'],
    queryFn: ({ signal }) => api.get<{ isSharing: boolean }>('/api/corps/sharing', signal),
  })
}

export function useChangeSharing() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (isSharing: boolean) => api.put<void>('/api/corps/sharing', { isSharing }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sharing'] }),
  })
}