import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ListError, PasswordInput, SelectInput, TextInput } from '../../components/Fields'
import { FilePicker } from '../../components/FilePicker'
import { useLgas, useStates } from '../lookup/lookup'
import {
  agentSchema,
  IMAGES,
  IMAGES_OR_PDF,
  useRegisterAgent,
  type AgentForm,
} from './registerAgent'

const ID_TYPES = [
  { value: 'NinSlip', label: 'NIN slip' },
  { value: 'VotersCard', label: 'Voter’s card' },
  { value: 'DriversLicense', label: 'Driver’s licence' },
  { value: 'InternationalPassport', label: 'International passport' },
]

export function AgentRegisterPage() {
  const registerAgent = useRegisterAgent()

  return (
    <div className="min-h-dvh bg-linear-to-br from-slate-50 via-white to-slate-100 font-sans text-ink">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-linear-to-r from-primary via-primary to-emerald-950 text-white shadow-lg shadow-primary/10">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight"
          >
            NYSC SAED &amp; Safety Connect
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-sun focus-visible:ring-2 focus-visible:ring-sun focus-visible:outline-none"
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10">
        {registerAgent.isSuccess ? (
          <Sent reference={registerAgent.data.reference} />
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck size={22} aria-hidden />
              </div>
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Register as a housing agent
                </h1>
                <p className="mt-1.5 max-w-prose text-sm text-ink/70 sm:text-base">
                  Your state’s NYSC office checks every agent. After they approve
                  you, you can add houses for corps members to see.
                </p>
              </div>
            </div>

            <RegisterForm registerAgent={registerAgent} />
          </>
        )}
      </main>
    </div>
  )
}

function RegisterForm({
  registerAgent,
}: {
  registerAgent: ReturnType<typeof useRegisterAgent>
}) {
  const { register, handleSubmit, setValue, control, formState } = useForm<AgentForm>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      stateId: '',
      lgaId: '',
      officeAddress: '',
      businessName: '',
      guarantorName: '',
      guarantorPhone: '',
      idType: '',
      acceptTerms: false,
    },
  })
  const { errors } = formState
  const stateId = useWatch({ control, name: 'stateId' })
  const states = useStates()
  const lgas = useLgas(stateId)

  const send = handleSubmit(
    (values) =>
      registerAgent.mutate(values, { onError: (error) => toast.error(error.message) }),
    () =>
      toast.error('Some answers need your attention. Look for the red messages.'),
  )

  return (
    <form noValidate onSubmit={send} className="mt-8 space-y-5">
      <Part title="About you">
        <TextInput
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextInput
          label="Phone number"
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
      </Part>

      <Part title="Where you work">
        <div>
          <SelectInput
            label="State"
            options={(states.data ?? []).map(({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
            placeholder={states.isPending ? 'Loading…' : 'Choose a state'}
            error={errors.stateId?.message}
            {...register('stateId', { onChange: () => setValue('lgaId', '') })}
          />
          {states.isError && <ListError onRetry={() => void states.refetch()} />}
        </div>
        <div>
          <SelectInput
            label="LGA"
            options={(lgas.data ?? []).map(({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
            placeholder={
              stateId === ''
                ? 'Choose a state first'
                : lgas.isPending
                  ? 'Loading…'
                  : 'Choose an LGA'
            }
            error={errors.lgaId?.message}
            {...register('lgaId')}
          />
          {lgas.isError && <ListError onRetry={() => void lgas.refetch()} />}
          {lgas.data?.length === 0 && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-ink/60">
              <span
                aria-hidden
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink/30"
              />
              LGAs for this state are not ready yet. Try Lagos, Kano or FCT.
            </p>
          )}
        </div>
        <TextInput
          label="Office or home address"
          autoComplete="street-address"
          error={errors.officeAddress?.message}
          {...register('officeAddress')}
        />
        <TextInput
          label="Business name, if you have one"
          autoComplete="organization"
          error={errors.businessName?.message}
          {...register('businessName')}
        />
      </Part>

      <Part
        title="Your guarantor"
        text="Someone who knows you well. NYSC may call them if there is a problem."
      >
        <TextInput
          label="Their full name"
          error={errors.guarantorName?.message}
          {...register('guarantorName')}
        />
        <TextInput
          label="Their phone number"
          type="tel"
          error={errors.guarantorPhone?.message}
          {...register('guarantorPhone')}
        />
      </Part>

      <Part title="Your documents" text="Only your state and NYSC HQ can open them.">
        <Controller
          control={control}
          name="passportPhoto"
          render={({ field, fieldState }) => (
            <FilePicker
              label="Passport photo"
              hint="JPG or PNG"
              accept={IMAGES}
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <SelectInput
          label="Which ID do you have?"
          options={ID_TYPES}
          placeholder="Choose your ID"
          error={errors.idType?.message}
          {...register('idType')}
        />
        <Controller
          control={control}
          name="idCard"
          render={({ field, fieldState }) => (
            <FilePicker
              label="Picture of your ID"
              hint="JPG, PNG or PDF"
              accept={IMAGES_OR_PDF}
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="cacCertificate"
          render={({ field, fieldState }) => (
            <FilePicker
              label="CAC certificate, if you have a company"
              hint="JPG, PNG or PDF"
              accept={IMAGES_OR_PDF}
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      </Part>

      {/* Terms */}
      <div>
        <label className="group flex cursor-pointer items-start gap-3 rounded-lg border border-ink/10 bg-white px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/3">
          <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
            <input
              type="checkbox"
              className="peer sr-only"
              {...register('acceptTerms')}
            />
            <span
              aria-hidden
              className="flex size-5 items-center justify-center rounded-md border-2 border-ink/25 bg-white transition-all peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 group-hover:border-primary/60"
            >
              <Check
                size={14}
                strokeWidth={3}
                aria-hidden
                className="text-white opacity-0 transition-opacity peer-checked:opacity-100"
              />
            </span>
          </span>
          <span className="text-sm leading-relaxed text-ink/80">
            My answers are true. I will only add real houses, and I will not ask a
            corps member to pay before they visit.
          </span>
        </label>
        {errors.acceptTerms && (
          <p
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600"
          >
            <span
              aria-hidden
              className="flex size-4 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600"
            >
              !
            </span>
            {errors.acceptTerms.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={registerAgent.isPending}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {registerAgent.isPending ? 'Sending… Please wait' : 'Send my application'}
      </button>
    </form>
  )
}

function Part({
  title,
  text,
  children,
}: {
  title: string
  text?: string
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
      <div className="border-b border-ink/10 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
          <span aria-hidden className="h-px w-4 bg-primary/30" />
          {title}
        </h2>
        {text && <p className="mt-1.5 text-sm text-ink/65">{text}</p>}
      </div>
      <div className="grid items-start gap-5 p-5 sm:grid-cols-2 sm:p-6">
        {children}
      </div>
    </section>
  )
}

function Sent({ reference }: { reference: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
      {/* Header with confirmation mark */}
      <div className="flex items-start gap-3 border-b border-ink/10 px-6 py-6 sm:px-10">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 size={24} aria-hidden />
        </div>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your application was sent
          </h1>
          <p className="mt-2 max-w-prose text-sm text-ink/70 sm:text-base">
            Your state’s NYSC office will check it. You can log in after they
            approve you. If they do not, the reason will show when you try to log
            in.
          </p>
        </div>
      </div>

      {/* Reference */}
      <div className="px-6 py-6 sm:px-10">
        <p className="text-xs font-semibold tracking-widest text-ink/55 uppercase">
          Your reference number
        </p>
        <p className="mt-1.5 font-display text-2xl font-bold tracking-wide tabular-nums sm:text-3xl">
          {reference}
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-end border-t border-ink/10 bg-ink/2 px-6 py-4 sm:px-10">
        <Link
          to="/login"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Go to login
        </Link>
      </div>
    </div>
  )
}