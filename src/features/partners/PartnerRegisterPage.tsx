import { zodResolver } from '@hookform/resolvers/zod'
import { Building2, CheckCircle2, Handshake, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { PasswordInput, TextInput } from '../../components/Fields'
import { useRegisterPartner } from './partnersApi'

/** People often type "example.com", so add the start for them. */
const toWebsite = (typed: string) => {
  const website = typed.trim()
  if (website === '') return null
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
}

const schema = z.object({
  organisationName: z
    .string()
    .trim()
    .min(2, 'Enter the name of your organisation.')
    .max(150),
  website: z
    .string()
    .trim()
    .max(190)
    .refine(
      (typed) =>
        typed === '' || /^(https?:\/\/)?[^\s/]+\.[^\s]+$/i.test(typed),
      'Enter a website, like example.com.',
    ),
  fullName: z.string().trim().min(3, 'Enter your full name.').max(150),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^(\+234|0)[789]\d{9}$/, 'Enter a Nigerian number, like 08031234567.'),
  email: z.email('Enter an email address, like name@example.com.'),
  password: z.string().min(8, 'Use at least 8 characters.').max(100),
})

type FormValues = z.infer<typeof schema>

export function PartnerRegisterPage() {
  const registerPartner = useRegisterPartner()
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      organisationName: '',
      website: '',
      fullName: '',
      phoneNumber: '',
      email: '',
      password: '',
    },
  })
  const { errors } = formState

  const send = handleSubmit((values) =>
    registerPartner.mutate(
      { ...values, website: toWebsite(values.website) },
      { onError: (error) => toast.error(error.message) },
    ),
  )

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
        {registerPartner.isSuccess ? (
          <Sent />
        ) : (
          <>
            {/* Hero */}
            <div className="flex items-start gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Handshake size={22} aria-hidden />
              </div>
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Register as a partner
                </h1>
                <p className="mt-1.5 max-w-prose text-sm text-ink/70 sm:text-base">
                  See how many corps members are learning each skill, and find
                  trained people to support or hire.
                </p>
              </div>
            </div>

            <form
              noValidate
              onSubmit={send}
              className="mt-8 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
            >
              {/* Organisation */}
              <div className="border-b border-ink/10 p-5 sm:p-7">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
                  <span aria-hidden className="h-px w-4 bg-primary/30" />
                  <Building2 size={13} aria-hidden className="text-primary" />
                  Your organisation
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <TextInput
                    label="Name of your organisation"
                    autoComplete="organization"
                    error={errors.organisationName?.message}
                    {...register('organisationName')}
                  />
                  <TextInput
                    label="Website, if you have one"
                    autoComplete="url"
                    placeholder="example.com"
                    error={errors.website?.message}
                    {...register('website')}
                  />
                </div>
              </div>

              {/* Contact person */}
              <div className="p-5 sm:p-7">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
                  <span aria-hidden className="h-px w-4 bg-primary/30" />
                  <UserRound size={13} aria-hidden className="text-primary" />
                  The person we should contact
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <TextInput
                    label="Your full name"
                    autoComplete="name"
                    error={errors.fullName?.message}
                    {...register('fullName')}
                  />
                  <TextInput
                    label="Phone number"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="08031234567"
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
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-ink/10 bg-ink/2 p-5 sm:flex-row sm:items-center sm:justify-end sm:p-7">
                <Link
                  to="/login"
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={registerPartner.isPending}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
                >
                  {registerPartner.isPending
                    ? 'Sending…'
                    : 'Send my application'}
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  )
}

function Sent() {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
      {/* Header */}
      <div className="flex items-start gap-3 border-b border-ink/10 px-6 py-6 sm:px-10">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 size={24} aria-hidden />
        </div>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your application was sent
          </h1>
          <p className="mt-2 max-w-prose text-sm text-ink/70 sm:text-base">
            NYSC HQ will check it. You can log in after they approve you. If they do
            not, the reason will show when you try to log in.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end bg-ink/2 px-6 py-4 sm:px-10">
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