import { AlertCircle, FileCheck, Upload } from 'lucide-react'
import type { Ref } from 'react'

interface FileInputProps {
  name: string
  label: string
  hint: string
  accept: string
  file: File | undefined
  error?: string
  onChoose: (file: File) => void
  ref: Ref<HTMLInputElement>
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

export function FileInput({ name, label, hint, accept, file, error, onChoose, ref }: FileInputProps) {
  const hasFile = Boolean(file) && !error

  return (
    <div>
      <label
        className={`relative flex min-h-20 cursor-pointer items-center gap-4 rounded-xl border-2 px-5 py-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-primary/40 ${
          error
            ? 'border-red-400 bg-red-50/60 hover:border-red-500'
            : hasFile
              ? 'border-primary bg-primary/6'
              : 'border-dashed border-ink/30 bg-white hover:border-primary hover:bg-primary/2'
        }`}
      >
        {hasFile ? (
          <FileCheck size={26} aria-hidden className="shrink-0 text-primary" />
        ) : (
          <Upload size={26} aria-hidden className="shrink-0 text-ink/60" />
        )}

        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{label}</span>
          <span className={`block truncate text-sm ${error ? 'text-red-600' : 'text-ink/70'}`}>
            {file ? `${file.name}, ${formatSize(file.size)}` : hint}
          </span>
        </span>

        <span className="shrink-0 text-sm font-semibold text-primary">
          {hasFile ? 'Change' : 'Choose file'}
        </span>

        {/* Keep this inside the label. That is what makes a click open the file window. */}
        <input
          ref={ref}
          type="file"
          accept={accept}
          aria-invalid={Boolean(error)}
          aria-describedby={`${name}-error`}
          onChange={(event) => {
            const chosen = event.target.files?.[0]
            if (chosen) onChoose(chosen)
          }}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>

      {error && (
        <p
          id={`${name}-error`}
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600"
        >
          <AlertCircle size={14} aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}