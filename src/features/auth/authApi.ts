import { api } from '../../lib/api'

export type Role =
  | 'NyscNationalHQ'
  | 'NyscState'
  | 'NyscLgi'
  | 'Trainer'
  | 'CorpsMember'
  | 'Security'
  | 'Partner'
  | 'Agent'

export interface Session {
  accessToken: string
  expiresAt: string
  userId: string
  fullName: string
  role: Role
}

export const loginStaff = (details: { email: string; password: string }) =>
  api.post<Session>('/api/auth/login', details)

export const loginCorpsMember = (details: { nin: string; callUpNumber: string }) =>
  api.post<Session>('/api/auth/corps/login', details)