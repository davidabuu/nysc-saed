import { useEffect, useId, useRef } from 'react'
import { Upload } from 'lucide-react'

interface FilePickerProps {
  label: string
  hint?: string
  accept: string
  file: File | undefined
  onChange: (file: File | undefined) => void
  error?: string
}

function ImagePreview({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const img = ref.current
    if (!img) return
    const url = URL.createObjectURL(file)
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  return <img ref={ref} alt="" className="size-14 shrink-0 rounded object-cover" />
}

export function FilePicker({ label, hint, accept, file, onChange, error }: FilePickerProps) {
  const id = useId()

  return (
    <div>
      <p className="font-semibold">{label}</p>
      {hint && <p className="text-sm text-ink/75">{hint}</p>}

      <label
        htmlFor={id}
        className={`mt-2 flex min-h-20 cursor-pointer items-center gap-4 rounded-lg border-2 border-dashed bg-white p-4 hover:border-primary has-focus-visible:border-primary has-focus-visible:ring-3 has-focus-visible:ring-primary/25 ${
          error ? 'border-[#b3202d]' : 'border-ink/30'
        }`}
      >
        <input
          id={id}
          type="file"
          accept={accept}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            const chosen = event.target.files?.[0]
            if (chosen) onChange(chosen)
          }}
          className="sr-only"
        />
        {file?.type.startsWith('image/') ? (
          <ImagePreview file={file} />
        ) : (
          <Upload size={24} aria-hidden className="shrink-0 text-primary" />
        )}
        <span className="min-w-0">
          <span className="block truncate font-semibold">{file ? file.name : 'Choose a file'}</span>
          <span className="block text-sm text-ink/75">{file ? 'Click to change it' : '5 MB or smaller'}</span>
        </span>
      </label>

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[#b3202d]">
          {error}
        </p>
      )}
    </div>
  )
}