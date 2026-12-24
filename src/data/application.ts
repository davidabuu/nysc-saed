export interface Application {
  reference: string
  kind: 'trainer' | 'partner'
  name: string
  email: string
  phone: string
  state: string
  details: Record<string, string>
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
}

const STORAGE_KEY = 'saed-applications'

export function getApplications(): Application[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Application[]
  } catch {
    return []
  }
}

export function addApplication(
  data: Omit<Application, 'reference' | 'status' | 'submittedAt'>,
): Application {
  const prefix = data.kind === 'trainer' ? 'TRN' : 'PTN'
  const application: Application = {
    ...data,
    reference: `${prefix}-${Date.now().toString().slice(-6)}`,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([application, ...getApplications()]))
  } catch {
    // Storage is blocked. The success screen still works for the demo.
  }
  return application
}