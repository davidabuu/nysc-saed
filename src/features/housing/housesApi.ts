import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { HouseType } from './houseText'

interface HouseBase {
  id: string
  type: HouseType
  pricePerYear: number
  area: string
  lga: string
  description: string
  addedAt: string
  businessName: string | null
  agentPhone: string | null
}

export interface House extends HouseBase {
  agentName: string
}

export interface AdminHouse extends HouseBase {
  stateId: number
  status: 'Listed' | 'RemovedByNysc'
  removalReason: string | null
  /** Empty when the agent is suspended. */
  agentName: string | null
}

function toQuery(filters: object) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, String(value))
  }
  return query
}

export interface HouseFilters {
  search: string
  type: string
  lgaId: string
  maxPrice: string
  page: number
}

export function useHouses(filters: HouseFilters) {
  return useQuery({
    queryKey: ['houses', 'find', filters],
    queryFn: ({ signal }) => api.get<Page<House>>(`/api/corps/houses?${toQuery(filters)}`, signal),
    placeholderData: keepPreviousData,
  })
}

export function useHouse(houseId: string) {
  return useQuery({
    queryKey: ['houses', 'one', houseId],
    queryFn: ({ signal }) => api.get<House>(`/api/corps/houses/${houseId}`, signal),
  })
}

export interface AdminHouseFilters {
  search: string
  status: string
  stateId: string
  lgaId: string
  page: number
}

export function useAdminHouses(filters: AdminHouseFilters) {
  return useQuery({
    queryKey: ['houses', 'nysc', filters],
    queryFn: ({ signal }) => api.get<Page<AdminHouse>>(`/api/admin/houses?${toQuery(filters)}`, signal),
    placeholderData: keepPreviousData,
  })
}

export function useRemoveHouse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ houseId, reason }: { houseId: string; reason: string }) =>
      api.post<void>(`/api/admin/houses/${houseId}/remove`, { reason }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['houses'] }),
  })
}