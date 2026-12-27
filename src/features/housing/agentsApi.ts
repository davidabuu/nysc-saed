import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'

export type AgentStatus = 'Pending' | 'Approved' | 'Rejected'

interface AgentBase {
  id: string
  userId: string
  reference: string
  fullName: string
  businessName: string | null
  phoneNumber: string | null
  state: string | null
  lga: string | null
  status: AgentStatus
  accountStatus: 'PendingApproval' | 'Active' | 'Suspended'
}

export interface AgentListItem extends AgentBase {
  registeredAt: string
}

export interface AgentDocument {
  id: string
  type: 'PassportPhoto' | 'IdCard' | 'CacCertificate'
  originalName: string
  sizeInBytes: number
}

export interface AgentDetails extends AgentBase {
  email: string | null
  officeAddress: string
  idType: string
  guarantorName: string | null
  guarantorPhone: string | null
  rejectionReason: string | null
  documents: AgentDocument[]
}

export interface AgentFilters {
  search: string
  status: string
  stateId: string
  page: number
}

export function useAgents(filters: AgentFilters) {
  return useQuery({
    queryKey: ['agents', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams()
      for (const [name, value] of Object.entries(filters)) {
        if (value) query.set(name, String(value))
      }
      return api.get<Page<AgentListItem>>(`/api/admin/agents?${query}`, signal)
    },
    placeholderData: keepPreviousData,
  })
}

export function useAgent(agentId: string) {
  return useQuery({
    queryKey: ['agents', 'one', agentId],
    queryFn: ({ signal }) => api.get<AgentDetails>(`/api/admin/agents/${agentId}`, signal),
  })
}

export function useAgentDocument(agentId: string, documentId: string) {
  return useQuery({
    queryKey: ['agent-document', documentId],
    queryFn: ({ signal }) => api.file(`/api/admin/agents/${agentId}/documents/${documentId}`, signal),
    staleTime: Infinity,
  })
}

export type AgentAction =
  | { type: 'approve' }
  | { type: 'reject'; reason: string }
  | { type: 'suspend' }
  | { type: 'reactivate' }

export function useAgentAction(agent: Pick<AgentDetails, 'id' | 'userId'>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (action: AgentAction) => {
      switch (action.type) {
        case 'approve':
          return api.post<void>(`/api/admin/agents/${agent.id}/approve`)
        case 'reject':
          return api.post<void>(`/api/admin/agents/${agent.id}/reject`, { reason: action.reason })
        default:
          return api.post<void>(`/api/admin/users/${agent.userId}/${action.type}`)
      }
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['agents'] }),
        // A suspended agent's houses disappear.
        queryClient.invalidateQueries({ queryKey: ['houses'] }),
      ]),
  })
}