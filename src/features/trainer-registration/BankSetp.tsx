import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Landmark } from 'lucide-react'
import { SelectInput, TextInput } from '../../components/Fields'
import { BANKS } from './options'

import { StepForm, type StepProps } from './StepForm'
import { bankSchema, type BankValues } from './shema'

export function BankStep({ saved, onNext, onBack }: StepProps<BankValues>) {
  const { register, handleSubmit, getValues, formState } = useForm({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      bankCode: saved.bankCode ?? '',
      accountNumber: saved.accountNumber ?? '',
      accountName: saved.accountName ?? '',
    },
  })
  const { errors } = formState

  return (
    <StepForm onSubmit={handleSubmit(onNext)} onBack={() => onBack(getValues())}>
      {/* Context note */}
      <div className="flex gap-3 rounded-lg border border-ink/10 bg-primary/3 px-4 py-3 sm:col-span-2">
        <Landmark size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
        <div>
          <p className="font-medium text-ink">Where your payments go</p>
          <p className="mt-0.5 text-sm text-ink/70">
            We will pay you into this account. The name must match the name you registered with.
          </p>
        </div>
      </div>

      <SelectInput
        label="Bank"
        options={BANKS}
        error={errors.bankCode?.message}
        {...register('bankCode')}
      />

      <TextInput
        label="Account number"
        inputMode="numeric"
        maxLength={10}
        autoComplete="off"
        placeholder="10 digits"
        error={errors.accountNumber?.message}
        {...register('accountNumber')}
      />

      <div className="sm:col-span-2">
        <TextInput
          label="Account name"
          autoComplete="off"
          placeholder="Exactly as it appears on your bank account"
          error={errors.accountName?.message}
          {...register('accountName')}
        />
      </div>
    </StepForm>
  )
}