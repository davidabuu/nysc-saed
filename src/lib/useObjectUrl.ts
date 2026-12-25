import { useMemo, useSyncExternalStore } from 'react'

/** Holds the blob's address only while a component is subscribed to it. */
function createObjectUrlStore(blob: Blob | undefined) {
  let url: string | undefined

  return {
    subscribe(notify: () => void) {
      if (!blob) return () => {}
      const next = URL.createObjectURL(blob)
      url = next
      notify()
      return () => {
        URL.revokeObjectURL(next)
        url = undefined
      }
    },
    getSnapshot: () => url,
  }
}

/** Gives a downloaded file a temporary address, and frees the memory afterwards. */
export function useObjectUrl(blob: Blob | undefined) {
  const store = useMemo(() => createObjectUrlStore(blob), [blob])
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}
