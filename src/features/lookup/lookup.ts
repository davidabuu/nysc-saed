import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'

export interface Place {
  id: number
  name: string
  code: string
}

export interface TrainingCategory {
  id: number
  name: string
  skills: { id: number; name: string }[]
}

// These lists rarely change, so we ask for them only once per visit.
const once = { staleTime: Infinity }

export const useStates = () =>
  useQuery({
    queryKey: ['states'],
    queryFn: ({ signal }) => api.get<Place[]>('/api/lookups/states', signal),
    ...once,
  })

export const useLgas = (stateId: string) =>
  useQuery({
    queryKey: ['lgas', stateId],
    queryFn: ({ signal }) => api.get<Place[]>(`/api/lookups/states/${stateId}/lgas`, signal),
    enabled: stateId !== '',
    ...once,
  })

export const useTrainingCategories = () =>
  useQuery({
    queryKey: ['training-categories'],
    queryFn: ({ signal }) => api.get<TrainingCategory[]>('/api/lookups/training-categories', signal),
    ...once,
  })