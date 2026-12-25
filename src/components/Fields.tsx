import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'
import { FormField, inputStyle } from './FormFields'

interface Option {
  value: string
  label: string
}

interface FieldProps {
  name: string
  label: string
  error?: string
}

export function TextInput({ label, error, name, ...props }: ComponentProps<'input'> & FieldProps) {
  return (
    <FormField id={name} label={label} error={error}>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-error`}
        className={`${inputStyle} ${error ? 'border-red-400 focus:ring-red-400/30' : ''}`}
        {...props}
      />
    </FormField>
  )
}

export function PasswordInput({ label, error, name, ...props }: ComponentProps<'input'> & FieldProps) {
  const [shown, setShown] = useState(false)

  return (
    <FormField id={name} label={label} error={error}>
      <div className="relative">
        <input
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={`${name}-error`}
          className={`${inputStyle} pr-14 ${error ? 'border-red-400 focus:ring-red-400/30' : ''}`}
          {...props}
          type={shown ? 'text' : 'password'}
        />
        <button
          type="button"
          aria-label={shown ? 'Hide password' : 'Show password'}
          onClick={() => setShown((current) => !current)}
          className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </FormField>
  )
}

export function SelectInput({
  label,
  error,
  name,
  options,
  placeholder = 'Choose one',
  ...props
}: ComponentProps<'select'> & FieldProps & { options: Option[]; placeholder?: string }) {
  return (
    <FormField id={name} label={label} error={error}>
      <div className="relative">
        <select
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={`${name}-error`}
          className={`${inputStyle} appearance-none pr-10 ${
            error ? 'border-red-400 focus:ring-red-400/30' : ''
          }`}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {/* Custom chevron */}
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="currentColor"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink/40"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </FormField>
  )
}

/** For two or three choices, buttons are quicker than opening a list. */
export function ChoiceInput({
  label,
  error,
  name,
  options,
  ...props
}: ComponentProps<'input'> & FieldProps & { options: Option[] }) {
  return (
    <fieldset aria-describedby={`${name}-error`}>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex h-13 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-4 font-medium transition-all hover:border-primary/60 hover:bg-primary/3checked:border-primary has-checked:bg-primary has-checked:text-white has-checked:shadow-lg has-checked:shadow-primary/20 has-focus-visible:ring-2 has-focus-visible:ring-primary/40 has-focus-visible:ring-offset-2"
          >
            <input type="radio" name={name} value={option.value} className="sr-only" {...props} />
            {option.label}
          </label>
        ))}
      </div>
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
    </fieldset>
  )
}

export function TextAreaInput({ label, error, name, ...props }: ComponentProps<'textarea'> & FieldProps) {
  return (
    <FormField id={name} label={label} error={error}>
      <textarea
        id={name}
        name={name}
        rows={3}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-error`}
        className={`${inputStyle} h-auto resize-y py-3 leading-relaxed ${
          error ? 'border-red-400 focus:ring-red-400/30' : ''
        }`}
        {...props}
      />
    </FormField>
  )
}

/** One tick box in a group where people can choose more than one. */
export function CheckChip({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-ink/15 bg-white px-4 py-2 font-medium transition-all hover:border-primary/60 hover:bg-primary/3 has-checked:border-primary has-checked:bg-primary/[0.07] has-focus-visible:ring-2 has-focus-visible:ring-primary/40 has-focus-visible:ring-offset-2">
      <input
        type="checkbox"
        className="size-5 shrink-0 cursor-pointer accent-primary outline-none"
        {...props}
      />
      <span className="transition-colors group-has-checked:text-primary">{label}</span>
    </label>
  )
}

/** Shown when a list could not be loaded, usually because of the network. */
export function ListError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
    >
      <AlertCircle size={16} aria-hidden className="mt-0.5 shrink-0" />
      <p>
        The list did not load.{' '}
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer font-semibold underline underline-offset-2 hover:text-red-900 focus-visible:rounded focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
        >
          Try again
        </button>
      </p>
    </div>
  )
}