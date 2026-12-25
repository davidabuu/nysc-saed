import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { AlertCircle, FileText } from 'lucide-react'
import { CheckChip } from '../../components/Fields'
import { FileInput } from './FileInput'

import { StepForm, type StepProps } from './StepForm'
import { documentsSchema, type DocumentsValues } from './shema'

const PDF = 'application/pdf'
const IMAGE = 'image/jpeg,image/png'

const DOCUMENTS = [
  { name: 'passportPhoto', label: 'Passport photo', hint: 'JPG or PNG, up to 5 MB', accept: IMAGE },
  { name: 'idDocument', label: 'Your ID', hint: 'PDF, JPG or PNG, up to 5 MB', accept: `${PDF},${IMAGE}` },
  { name: 'certificate', label: 'Certificate', hint: 'PDF, JPG or PNG, up to 5 MB', accept: `${PDF},${IMAGE}` },
  { name: 'cv', label: 'CV', hint: 'PDF, up to 5 MB', accept: PDF },
  { name: 'schemeOfWork', label: 'Scheme of work', hint: 'PDF, up to 5 MB', accept: PDF },
] as const

const AGREEMENTS = [
  { name: 'acceptCodeOfConduct', label: 'I accept the code of conduct for SAED trainers' },
  { name: 'acceptTerms', label: 'I accept the terms, and my details are correct' },
] as const

export function DocumentsStep({
  saved,
  onNext,
  onBack,
  isSending,
}: StepProps<DocumentsValues> & { isSending: boolean }) {
  const { register, handleSubmit, getValues, control, formState } = useForm<DocumentsValues>({
    resolver: zodResolver(documentsSchema),
    defaultValues: {
      passportPhoto: saved.passportPhoto,
      idDocument: saved.idDocument,
      certificate: saved.certificate,
      cv: saved.cv,
      schemeOfWork: saved.schemeOfWork,
      acceptCodeOfConduct: saved.acceptCodeOfConduct ?? false,
      acceptTerms: saved.acceptTerms ?? false,
    },
  })
  const { errors } = formState

  return (
    <StepForm
      onSubmit={handleSubmit(onNext)}
      onBack={() => onBack(getValues())}
      submitLabel={isSending ? 'Sending…' : 'Send application'}
      isSending={isSending}
    >
      {/* Documents */}
      <div className="sm:col-span-2">
        <div className="mb-3 flex items-center gap-2 border-b border-ink/10 pb-2">
          <FileText size={16} aria-hidden className="text-primary" />
          <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">
            Documents
          </h3>
        </div>
        <div className="space-y-4">
          {DOCUMENTS.map(({ name, ...document }) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field, fieldState }) => (
                <FileInput
                  {...document}
                  name={name}
                  ref={field.ref}
                  file={field.value}
                  error={fieldState.error?.message}
                  onChoose={field.onChange}
                />
              )}
            />
          ))}
        </div>
      </div>

      {/* Agreements */}
      <div className="sm:col-span-2">
        <div className="mb-3 flex items-center gap-2 border-b border-ink/10 pb-2">
          <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">
            Before you submit
          </h3>
        </div>
        <div className="space-y-3">
          {AGREEMENTS.map(({ name, label }) => (
            <div key={name}>
              <CheckChip label={label} aria-describedby={`${name}-error`} {...register(name)} />
              {errors[name] && (
                <p
                  id={`${name}-error`}
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600"
                >
                  <AlertCircle size={14} aria-hidden />
                  {errors[name].message}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Sending status — only takes space when active */}
      {isSending && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/4 px-4 py-3 text-sm text-ink/80 sm:col-span-2"
        >
          <span
            aria-hidden
            className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
          />
          Sending your documents. Keep this page open — it can take a few minutes.
        </p>
      )}
    </StepForm>
  )
}