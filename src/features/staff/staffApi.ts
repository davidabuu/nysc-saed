import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'

export type StaffRole = 'NyscState' | 'NyscLgi' | 'Security'

export interface StaffMember {
  id: string
  fullName: string
  email: string | null
  phoneNumber: string | null
  role: StaffRole
  status: 'PendingApproval' | 'Active' | 'Suspended'
  state: string | null
  lga: string | null
  createdAt: string
}

export function useStaff(filters: { role: StaffRole; search: string; page: number }) {
  return useQuery({
    queryKey: ['staff', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ role: filters.role, page: String(filters.page) })
      if (filters.search) query.set('search', filters.search)
      return api.get<Page<StaffMember>>(`/api/admin/users?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export interface NewStaff {
  fullName: string
  email: string
  phoneNumber?: string
  stateId: number
  lgaId?: number
}

export interface CreatedStaff {
  userId: string
  fullName: string
  email: string
  temporaryPassword: string
}
const ADD_PATHS: Record<StaffRole, string> = {
  NyscState: '/api/admin/state-coordinators',
  NyscLgi: '/api/admin/lgis',
  Security: '/api/admin/security',
}
export function useAddStaff(role: StaffRole) {
  const queryClient = useQueryClient()
  const path = ADD_PATHS[role]

  return useMutation({
    mutationFn: (staff: NewStaff) => api.post<CreatedStaff>(path, staff),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  })
}


export type StaffAction = 'suspend' | 'reactivate' | 'delete'

export function useStaffAction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: StaffAction }): Promise<unknown> =>
      action === 'delete'
        ? api.delete(`/api/admin/users/${id}`)
        : api.post(`/api/admin/users/${id}/${action}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  })
}