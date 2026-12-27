import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'

export interface PartnerApplication {
  fullName: string
  email: string
  phoneNumber: string
  password: string
  organisationName: string
  website: string | null
}

export function useRegisterPartner() {
  return useMutation({
    mutationFn: (application: PartnerApplication) =>
      api.post<{ message: string }>('/api/partners/register', application),
  })
}

export type PartnerStatus = 'Pending' | 'Approved' | 'Rejected'

export interface Partner {
  id: string
  userId: string
  organisationName: string
  website: string | null
  fullName: string
  email: string | null
  phoneNumber: string | null
  status: PartnerStatus
  rejectionReason: string | null
  accountStatus: 'PendingApproval' | 'Active' | 'Suspended'
  registeredAt: string
}

export function usePartners(filters: { status: PartnerStatus; search: string; page: number }) {
  return useQuery({
    queryKey: ['partners', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ status: filters.status, page: String(filters.page) })
      if (filters.search) query.set('search', filters.search)
      return api.get<Page<Partner>>(`/api/admin/partners?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export type PartnerAction = { partner: Partner } & (
  | { type: 'approve' | 'suspend' | 'reactivate' }
  | { type: 'reject'; reason: string }
)

export function usePartnerAction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (action: PartnerAction) => {
      const { partner } = action
      switch (action.type) {
        case 'approve':
          return api.post<void>(`/api/admin/partners/${partner.id}/approve`)
        case 'reject':
          return api.post<void>(`/api/admin/partners/${partner.id}/reject`, { reason: action.reason })
        default:
          return api.post<void>(`/api/admin/users/${partner.userId}/${action.type}`)
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['partners'] }),
  })
}