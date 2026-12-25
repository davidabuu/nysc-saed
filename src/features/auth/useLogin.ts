import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Session } from './authApi'
import { useAuth } from './authContext'

const SLOW_AFTER_MS = 4_000
const TOAST_ID = 'login'

export function useLogin<TDetails>(sendLogin: (details: TDetails) => Promise<Session>) {
  const { logIn } = useAuth()

  const mutation = useMutation({
    mutationFn: sendLogin,
    onSuccess: (session) => {
      logIn(session)
      toast.success(`Welcome, ${session.fullName.split(' ')[0]}`, { id: TOAST_ID })
    },
    onError: (error) => {
      toast.error(error.message, { id: TOAST_ID, duration: 6_000 })
    },
  })

  return { ...mutation, isSlow: useIsSlow(mutation.isPending) }
}

function useIsSlow(isPending: boolean) {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    if (!isPending) return
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => {
      clearTimeout(timer)
      setIsSlow(false)
    }
  }, [isPending])

  return isSlow
}