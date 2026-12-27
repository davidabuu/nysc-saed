import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'
import type { HouseType } from './houseText'
import { shrinkPicture } from './shrinkPicture'

export interface MyHouse {
  id: string
  type: HouseType
  pricePerYear: number
  area: string
  lga: string
  description: string
  status: 'Listed' | 'RemovedByNysc'
  removalReason: string | null
  addedAt: string
}

export function useMyHouses(page: number) {
  return useQuery({
    queryKey: ['my-houses', page],
    queryFn: ({ signal }) => api.get<Page<MyHouse>>(`/api/agent/houses?page=${page}`, signal),
    placeholderData: keepPreviousData,
  })
}

export interface NewHouse {
  type: string
  pricePerYear: number
  lgaId: string
  area: string
  description: string
  picture: File
}

export function useAddHouse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (house: NewHouse) => {
      const form = new FormData()
      form.append('Type', house.type)
      form.append('PricePerYear', String(house.pricePerYear))
      form.append('LgaId', house.lgaId)
      form.append('Area', house.area)
      form.append('Description', house.description)
      form.append('Picture', await shrinkPicture(house.picture))
      return api.post<{ houseId: string }>('/api/agent/houses', form)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-houses'] }),
  })
}

export function useDeleteHouse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (houseId: string) => api.delete(`/api/agent/houses/${houseId}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['my-houses'] }),
  })
}