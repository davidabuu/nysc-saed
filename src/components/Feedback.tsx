export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border-l-4 border-alert bg-alert/10 px-5 py-4">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 min-h-11 cursor-pointer font-semibold text-primary underline underline-offset-4"
      >
        Try again
      </button>
    </div>
  )
}

export function LoadingRows({ count = 5 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse divide-y divide-ink/10">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-2.5 px-4 py-4">
          <div className="h-4 w-2/3 rounded bg-ink/10" />
          <div className="h-3 w-1/2 rounded bg-ink/10" />
        </div>
      ))}
    </div>
  )
}