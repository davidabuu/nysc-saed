import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Page } from '../trainers/trainersApi'

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const

export interface ClassTime {
  day: string
  /** Like "10:00:00" */
  startsAt: string
  endsAt: string
}

export interface TrainerClass {
  id: string
  title: string
  skill: string
  lga: string
  venue: string
  startDate: string
  endDate: string
  capacity: number
  seatsTaken: number
  status: 'Open' | 'Cancelled' | 'Finished'
  times: ClassTime[]
}

export function useMyClasses(page: number) {
  return useQuery({
    queryKey: ['my-classes', page],
    queryFn: ({ signal }) => api.get<Page<TrainerClass>>(`/api/trainer/classes?page=${page}`, signal),
    placeholderData: keepPreviousData,
  })
}

export function useMySkills() {
  return useQuery({
    queryKey: ['my-skills'],
    queryFn: ({ signal }) =>
      api.get<{ id: number | null; name: string }[]>('/api/trainer/classes/skills', signal),
    staleTime: Infinity,
  })
}

export interface NewClass {
  title: string
  skillId: number | null
  venue: string
  startDate: string
  endDate: string
  capacity: number
  times: ClassTime[]
}

export function useCreateClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newClass: NewClass) =>
      api.post<{ classId: string; title: string }>('/api/trainer/classes', newClass),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-classes'] }),
  })
}

export function useMyClass(classId: string) {
  return useQuery({
    queryKey: ['my-classes', 'one', classId],
    queryFn: ({ signal }) => api.get<TrainerClass>(`/api/trainer/classes/${classId}`, signal),
  })
}

export interface ClassMember {
  enrolmentId: string
  fullName: string
  callUpNumber: string
  daysPresent: number
  daysMarked: number
  percent: number | null
  /** Empty when that day has not been marked. */
  presentOnDate: boolean | null
}

export function useClassMembers(classId: string, date: string) {
  return useQuery({
    queryKey: ['class-members', classId, date],
    queryFn: ({ signal }) =>
      api.get<ClassMember[]>(`/api/trainer/classes/${classId}/members?date=${date}`, signal),
  })
}

export function useSaveAttendance(classId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: { date: string; presentEnrolmentIds: string[] }) =>
      api.post<{ present: number; absent: number }>(`/api/trainer/classes/${classId}/attendance`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['class-members', classId] }),
  })
}
export interface ClassResult {
  enrolmentId: string
  fullName: string
  callUpNumber: string
  status: 'Active' | 'Left' | 'ClassCancelled' | 'Removed' | 'Passed' | 'DidNotPass'
  reason: string | null
  percent: number | null
  certificateNumber: string | null
}

export type ResultsViewer = 'trainer' | 'nysc'

export function useClassResults(classId: string, viewer: ResultsViewer) {
  return useQuery({
    queryKey: ['class-results', classId, viewer],
    queryFn: ({ signal }) =>
      api.get<ClassResult[]>(
        viewer === 'nysc' ? `/api/admin/classes/${classId}/members` : `/api/trainer/classes/${classId}/results`,
        signal,
      ),
  })
}

function useClassAction<TInput, TResult>(classId: string, send: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: send,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['my-classes'] }),
        queryClient.invalidateQueries({ queryKey: ['class-members', classId] }),
        queryClient.invalidateQueries({ queryKey: ['class-results', classId] }),
      ]),
  })
}

export const useRemoveMember = (classId: string) =>
  useClassAction(classId, ({ enrolmentId, reason }: { enrolmentId: string; reason: string }) =>
    api.post<void>(`/api/trainer/classes/${classId}/members/${enrolmentId}/remove`, { reason }),
  )

export const useCancelClass = (classId: string) =>
  useClassAction<void, void>(classId, () => api.post<void>(`/api/trainer/classes/${classId}/cancel`))

export const useFinishClass = (classId: string) =>
  useClassAction(classId, (failed: { enrolmentId: string; reason: string }[]) =>
    api.post<{ passed: number; didNotPass: number }>(`/api/trainer/classes/${classId}/finish`, { failed }),
  )
