import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../../lib/api'
import { getPosition } from './location'
import { sendPosition, useMySos } from './sosApi'

const SEND_EVERY = 15_000

export function SosTracker() {
  const queryClient = useQueryClient()
  const { data: alert } = useMySos()
  const isOpen = alert?.isOpen ?? false

  useEffect(() => {
    if (!isOpen) return
    let isStopped = false
    let isSending = false
    const timer = setInterval(() => void track(), SEND_EVERY)

    async function track() {
      // Skip if the previous turn is still running. GPS + network can easily
      // take longer than the interval, and overlapping sends would stack up.
      if (isSending || isStopped) return
      if (document.visibilityState !== 'visible') return

      isSending = true
      try {
        const position = await getPosition()
        if (!position || isStopped) return
        await sendPosition(position)
      } catch (error) {
        // 404 means an officer closed the SOS. Stop sending immediately and
        // refresh the alert so the banner/polling clears.
        if (error instanceof ApiError && error.status === 404) {
          isStopped = true
          clearInterval(timer)
          void queryClient.invalidateQueries({ queryKey: ['my-sos'] })
        }
        // For any other error (network, permission), the next turn tries again.
      } finally {
        isSending = false
      }
    }

    // Send straight away when the tab becomes visible again, since the
    // person may have moved while the app was in the background.
    const handleReturn = () => {
      if (document.visibilityState === 'visible') void track()
    }

    // Backgrounded tabs pause location updates anyway, so don't burn the
    // interval while hidden — just wait for visibilitychange.
    if (document.visibilityState === 'visible') void track()

    document.addEventListener('visibilitychange', handleReturn)

    return () => {
      isStopped = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', handleReturn)
    }
  }, [isOpen, queryClient])

  return null
}