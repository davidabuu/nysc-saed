import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { PasswordInput, TextInput } from '../../components/Fields'

import { StepForm, type StepProps } from './StepForm'
import { accountSchema, type AccountValues } from './shema'

export function AccountStep({ saved, onNext }: StepProps<AccountValues>) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      fullName: saved.fullName ?? '',
      email: saved.email ?? '',
      phoneNumber: saved.phoneNumber ?? '',
      password: saved.password ?? '',
    },
  })
  const { errors } = formState

  return (
    <StepForm onSubmit={handleSubmit(onNext)}>
      <TextInput
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextInput
        label="WhatsApp number"
        type="tel"
        autoComplete="tel"
        error={errors.phoneNumber?.message}
        {...register('phoneNumber')}
      />
      <TextInput
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <PasswordInput
        label="Create a password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
    </StepForm>
  )
}