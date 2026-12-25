import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField, inputStyle } from '../../components/FormFields'
import { loginCorpsMember, loginStaff } from './authApi'
import { useLogin } from './useLogin'

const corpsSchema = z.object({
  nin: z.string().trim().regex(/^\d{11}$/, 'Your NIN has 11 digits, with no spaces.'),
  callUpNumber: z.string().trim().min(1, 'Enter the number on your call-up letter.'),
})

const staffSchema = z.object({
  email: z.email('Enter an email address, like name@example.com.'),
  password: z.string().min(1, 'Enter your password.'),
})

export function CorpsLoginForm() {
  const login = useLogin(loginCorpsMember)
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(corpsSchema),
    defaultValues: { nin: '', callUpNumber: '' },
  })
  const { errors } = formState

  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => login.mutate(values))}>
      <FormField id="nin" label="NIN" error={errors.nin?.message}>
        <input
          id="nin"
          inputMode="numeric"
          maxLength={11}
          autoComplete="off"
          aria-invalid={Boolean(errors.nin)}
          aria-describedby="nin-error"
          className={inputStyle}
          {...register('nin')}
        />
      </FormField>

      <FormField id="callUpNumber" label="Call-up number" error={errors.callUpNumber?.message}>
        <input
          id="callUpNumber"
          autoComplete="off"
          autoCapitalize="characters"
          aria-invalid={Boolean(errors.callUpNumber)}
          aria-describedby="callUpNumber-error"
          className={inputStyle}
          {...register('callUpNumber')}
        />
      </FormField>

      <SubmitArea isPending={login.isPending} isSlow={login.isSlow} />
    </form>
  )
}

export function StaffLoginForm() {
  const login = useLogin(loginStaff)
  const [showPassword, setShowPassword] = useState(false)
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: { email: '', password: '' },
  })
  const { errors } = formState

  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => login.mutate(values))}>
      <FormField id="email" label="Email" error={errors.email?.message}>
        <input
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={Boolean(errors.email)}
          aria-describedby="email-error"
          className={inputStyle}
          {...register('email')}
        />
      </FormField>

      <FormField id="password" label="Password" error={errors.password?.message}>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby="password-error"
            className={`${inputStyle} pr-14`}
            {...register('password')}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((shown) => !shown)}
            className="absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center rounded-md text-ink/70 hover:text-primary"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </FormField>

      <SubmitArea isPending={login.isPending} isSlow={login.isSlow} />
    </form>
  )
}

function SubmitArea({ isPending, isSlow }: { isPending: boolean; isSlow: boolean }) {
  return (
    <div className="space-y-4">
      <button
        type="submit"
        disabled={isPending}
        className="flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-primary text-lg font-semibold text-white transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-80"
      >
        {isPending && <LoaderCircle size={20} aria-hidden className="animate-spin" />}
        {isPending ? 'Logging in' : 'Log in'}
      </button>

      <p role="status" className="min-h-6 text-center text-sm text-ink/75">
        {isSlow && 'Still working. Please wait a moment.'}
      </p>
    </div>
  )
}