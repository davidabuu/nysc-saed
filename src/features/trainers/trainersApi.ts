import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'

export type ApplicationStatus =
  | 'PendingStateReview'
  | 'ReadyForHq'
  | 'SentToHq'
  | 'Approved'
  | 'Rejected'

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface TrainerListItem {
  id: string
  reference: string
  fullName: string
  state: string | null
  lga: string | null
  category: string | null
  status: ApplicationStatus
  registeredAt: string
}

export interface TrainerFilters {
  status?: ApplicationStatus
  search?: string
  batchId?: string
  page?: number
}

export interface TrainerDocument {
  id: string
  type: 'PassportPhoto' | 'IdDocument' | 'Certificate' | 'Cv' | 'SchemeOfWork'
  originalName: string
  sizeInBytes: number
}

export interface TrainerDetails {
  id: string
  reference: string
  fullName: string
  email: string | null
  phoneNumber: string | null
  dateOfBirth: string
  gender: string
  nin: string
  idType: string
  nextOfKinName: string
  nextOfKinPhone: string
  state: string | null
  lga: string | null
  ward: string
  residentialAddress: string
  trainingCentreAddress: string | null
  willingToTravel: boolean
  category: string | null
  skills: string[]
  otherSkill: string | null
  experience: string
  highestQualification: string
  previousTraining: string | null
  languages: string[]
  bio: string
  hasSmartphone: boolean
  hasVenueOrEquipment: boolean
  status: ApplicationStatus
  rejectionReason: string | null
  trainerNumber: string | null
  documents: TrainerDocument[]
}

export interface SentBatch {
  batchId: string
  number: string
  trainerCount: number
}

// ---------- Getting data ----------

export function useTrainers(filters: TrainerFilters) {
  return useQuery({
    queryKey: ['trainers', filters],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams()
      for (const [name, value] of Object.entries(filters)) {
        if (value) query.set(name, String(value))
      }
      return api.get<Page<TrainerListItem>>(`/api/admin/trainers?${query}`, signal)
    },
    // Keep showing the old page while the next one loads.
    placeholderData: keepPreviousData,
  })
}

export function useTrainer(trainerId: string) {
  return useQuery({
    queryKey: ['trainer', trainerId],
    queryFn: ({ signal }) => api.get<TrainerDetails>(`/api/admin/trainers/${trainerId}`, signal),
  })
}

export function useTrainerDocument(trainerId: string, documentId: string) {
  return useQuery({
    queryKey: ['trainer', trainerId, 'document', documentId],
    queryFn: ({ signal }) =>
      api.file(`/api/admin/trainers/${trainerId}/documents/${documentId}`, signal),
    staleTime: Infinity,
  })
}

// ---------- Changing data ----------

/** Shared by every action on one trainer: send it, then refresh the lists and that trainer. */
function useTrainerAction<TInput extends { trainerId: string }>(
  send: (input: TInput) => Promise<void>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: send,
    // Even if it failed, someone else may have changed this trainer, so refresh both.
    onSettled: (_data, _error, { trainerId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['trainers'] }),
        queryClient.invalidateQueries({ queryKey: ['trainer', trainerId], exact: true }),
      ]),
  })
}

export const useAcceptTrainer = () =>
  useTrainerAction(({ trainerId }: { trainerId: string }) =>
    api.post<void>(`/api/admin/trainers/${trainerId}/ready`),
  )

export const useRejectTrainer = () =>
  useTrainerAction(({ trainerId, reason }: { trainerId: string; reason: string }) =>
    api.post<void>(`/api/admin/trainers/${trainerId}/reject`, { reason }),
  )

/** Sends every trainer who is ready, together. */
export function useSendBatch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.post<SentBatch>('/api/admin/trainer-batches'),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['trainers'] }),
        // The documents never change, so refresh only the trainers' details.
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] === 'trainer' && queryKey.length === 2,
        }),
      ]),
  })
}