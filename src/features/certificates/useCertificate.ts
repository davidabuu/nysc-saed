import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from '../../lib/api'

export interface Certificate {
  number: string
  name: string
  skill: string
  classTitle: string
  trainer: string
  trainerNumber: string
  startDate: string
  endDate: string
  attendancePercent: number
  issuedAt: string
}

export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404

export function useCertificate(number: string) {
  return useQuery({
    queryKey: ['certificate', number],
    queryFn: ({ signal }) =>
      api.get<Certificate>(`/api/certificates/${encodeURIComponent(number)}`, signal),
    // A wrong number will not become right, so do not keep trying.
    retry: (count, error) => !isNotFound(error) && count < 2,
    staleTime: Infinity,
  })
}