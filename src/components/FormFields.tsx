import type { ReactNode } from 'react'

export const inputStyle =
  'h-13 w-full rounded-lg border border-ink/40 bg-white px-4 text-base outline-none focus:border-primary focus:ring-3 focus:ring-primary/25 aria-invalid:border-alert'

interface FormFieldProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

export function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-[#b3202d]">
          {error}
        </p>
      )}
    </div>
  )
}