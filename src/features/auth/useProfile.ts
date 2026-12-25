import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useAuth } from './authContext'

export interface Profile {
  id: string
  fullName: string
  email: string | null
  phoneNumber: string | null
  role: string
  state: string | null
  lga: string | null
}

export function useProfile() {
  const { session } = useAuth()

  return useQuery({
    queryKey: ['me', session?.userId],
    queryFn: ({ signal }) => api.get<Profile>('/api/users/me', signal),
    enabled: session !== null,
    staleTime: Infinity,
  })
}