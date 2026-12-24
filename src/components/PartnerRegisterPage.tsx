import { useEffect, useState, type ChangeEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, Check, Clock } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../assets/logo.png'
import { FormField, inputStyle } from '../components/FormFields'
import { addApplication, type Application } from '../data/application'
import { PARTNER_TYPES, STATES, SUPPORT_TYPES } from '../data/option'

const EMPTY = {
  organisation: '',
  type: '',
  regNumber: '',
  location: '',
  contactName: '',
  jobTitle: '',
  email: '',
  phone: '',
  goal: '',
}

const SAMPLE: typeof EMPTY = {
  organisation: 'Bright Path Foundation',
  type: 'NGO or foundation',
  regNumber: 'DEMO-000001',
  location: 'FCT',
  contactName: 'Ibrahim Musa',
  jobTitle: 'Programme manager',
  email: 'ibrahim@demo.test',
  phone: '08000000000',
  goal: 'We want to fund starter kits for corps members who complete solar training.',
}

type Form = typeof EMPTY
type Field = keyof Form
type Errors = Partial<Record<Field | 'support' | 'agree', string>>

const STEPS = ['Organisation', 'Contact person', 'Your support']

function validate(step: number, form: Form, support: string[], agree: boolean): Errors {
  const errors: Errors = {}

  if (step === 0) {
    if (form.organisation.trim().length < 2) errors.organisation = 'Enter the organisation name.'
    if (!form.type) errors.type = 'Choose the type of organisation.'
    if (!form.regNumber.trim()) errors.regNumber = 'Enter the registration number.'
    if (!form.location) errors.location = 'Choose where your main office is.'
  }

  if (step === 1) {
    if (form.contactName.trim().length < 3) errors.contactName = 'Enter the full name.'
    if (!form.jobTitle.trim()) errors.jobTitle = 'Enter the job title.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errors.email = 'Enter an email address, like name@example.com.'
    }
    if (!/^\+?\d{10,15}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      errors.phone = 'Enter a phone number with 10 to 15 digits.'
    }
  }

  if (step === 2) {
    if (support.length === 0) errors.support = 'Choose at least one type of support.'
    if (form.goal.trim().length < 20) {
      errors.goal = 'Write at least 20 characters about what you want to support.'
    }
    if (!agree) errors.agree = 'Confirm that you can act for this organisation.'
  }

  return errors
}

export function PartnerRegisterPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<Form>(EMPTY)
  const [support, setSupport] = useState<string[]>([])
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [application, setApplication] = useState<Application | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step, application])

  /** Shared props for every text box, list and text area. */
  function bind(field: Field) {
    return {
      id: field,
      value: form[field],
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? `${field}-error` : undefined,
      onChange: (
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => {
        const { value } = event.target
        setForm((current) => ({ ...current, [field]: value }))
        setErrors((current) => ({ ...current, [field]: undefined }))
      },
    }
  }

  function toggleSupport(item: string) {
    setSupport((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    )
    setErrors((current) => ({ ...current, support: undefined }))
  }

  function handleNext() {
    const found = validate(step, form, support, agree)
    setErrors(found)

    const firstError = Object.keys(found)[0]
    if (firstError) {
      document.getElementById(firstError)?.focus()
      return
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      return
    }

    setApplication(
      addApplication({
        kind: 'partner',
        name: form.organisation.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.replace(/[\s-]/g, ''),
        state: form.location,
        details: {
          type: form.type,
          regNumber: form.regNumber.trim(),
          contactName: form.contactName.trim(),
          jobTitle: form.jobTitle.trim(),
          support: support.join(', '),
          goal: form.goal.trim(),
        },
      }),
    )
  }

  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink">
      <header className="border-b-4 border-sun bg-primary text-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
          <img src={logo} alt="NYSC logo" className="size-12 object-contain" />
          <p className="font-display leading-tight font-semibold">
            NYSC SAED
            <br />
            &amp; Safety Connect
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 md:py-12">
        {application ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-primary/15 bg-white p-6 md:p-10"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-sun">
              <Clock size={32} aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-3xl font-semibold">Waiting for NYSC approval</h1>
            <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink/75">
              Thank you. NYSC will check the details for {application.name}. Once you are approved,
              your contact person can set a password and log in.
            </p>
            <p className="mt-6 rounded-lg bg-primary/10 px-5 py-4">
              Your reference number is{' '}
              <strong className="font-display text-xl text-primary">{application.reference}</strong>
            </p>
            <Link
              to="/login"
              className="mt-7 inline-flex min-h-13 items-center rounded-lg bg-primary px-8 font-semibold text-white hover:bg-ink"
            >
              Go to login
            </Link>
          </motion.div>
        ) : (
          <>
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
            >
              <ArrowLeft size={18} aria-hidden /> Login
            </Link>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                Register as a partner
              </h1>
              <button
                type="button"
                onClick={() => {
                  setForm(SAMPLE)
                  setSupport(['Grants', 'Equipment'])
                  setErrors({})
                }}
                className="min-h-11 cursor-pointer rounded-full border border-primary/40 bg-white px-4 text-sm font-medium hover:border-primary hover:text-primary"
              >
                Fill in sample details
              </button>
            </div>

            {/* Progress */}
            <ol className="mt-8 grid grid-cols-3 gap-3">
              {STEPS.map((label, index) => (
                <li key={label} aria-current={index === step ? 'step' : undefined}>
                  <span className="block h-2 overflow-hidden rounded-full bg-primary/15">
                    <motion.span
                      className="block h-full rounded-full bg-primary"
                      initial={false}
                      animate={{ width: index <= step ? '100%' : '0%' }}
                      transition={{ duration: 0.4 }}
                    />
                  </span>
                  <span
                    className={`mt-2 flex items-center gap-1.5 text-sm ${
                      index === step ? 'font-semibold text-primary' : 'text-ink/75'
                    }`}
                  >
                    {index < step && <Check size={16} aria-label="Done" />}
                    {label}
                  </span>
                </li>
              ))}
            </ol>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                handleNext()
              }}
              className="mt-6 rounded-2xl border border-primary/15 bg-white p-6 md:p-10"
            >
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="grid gap-6 md:grid-cols-2"
              >
                {step === 0 && (
                  <>
                    <FormField
                      id="organisation"
                      label="Organisation name"
                      error={errors.organisation}
                    >
                      <input
                        {...bind('organisation')}
                        autoComplete="organization"
                        className={inputStyle}
                      />
                    </FormField>
                    <FormField id="type" label="Type of organisation" error={errors.type}>
                      <select {...bind('type')} className={inputStyle}>
                        <option value="">Choose a type</option>
                        {PARTNER_TYPES.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField
                      id="regNumber"
                      label="CAC or registration number"
                      error={errors.regNumber}
                    >
                      <input {...bind('regNumber')} autoComplete="off" className={inputStyle} />
                    </FormField>
                    <FormField id="location" label="Main office" error={errors.location}>
                      <select {...bind('location')} className={inputStyle}>
                        <option value="">Choose a location</option>
                        {STATES.map((state) => (
                          <option key={state}>{state}</option>
                        ))}
                        <option>Outside Nigeria</option>
                      </select>
                    </FormField>
                  </>
                )}

                {step === 1 && (
                  <>
                    <FormField id="contactName" label="Full name" error={errors.contactName}>
                      <input {...bind('contactName')} autoComplete="name" className={inputStyle} />
                    </FormField>
                    <FormField id="jobTitle" label="Job title" error={errors.jobTitle}>
                      <input
                        {...bind('jobTitle')}
                        autoComplete="organization-title"
                        className={inputStyle}
                      />
                    </FormField>
                    <FormField id="email" label="Work email" error={errors.email}>
                      <input
                        {...bind('email')}
                        type="email"
                        autoComplete="email"
                        className={inputStyle}
                      />
                    </FormField>
                    <FormField id="phone" label="Phone number" error={errors.phone}>
                      <input
                        {...bind('phone')}
                        type="tel"
                        autoComplete="tel"
                        className={inputStyle}
                      />
                    </FormField>
                  </>
                )}

                {step === 2 && (
                  <div className="space-y-6 md:col-span-2">
                    <fieldset
                      id="support"
                      tabIndex={-1}
                      aria-describedby={errors.support ? 'support-error' : undefined}
                      className="outline-none"
                    >
                      <legend className="mb-2 font-medium">How do you want to help?</legend>
                      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                        {SUPPORT_TYPES.map((item) => (
                          <label
                            key={item}
                            className={`flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border px-4 font-medium has-focus-visible:ring-3 has-focus-visible:ring-primary/40 ${
                              support.includes(item)
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-ink/40 hover:border-primary'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={support.includes(item)}
                              onChange={() => toggleSupport(item)}
                              className="size-5 accent-primary outline-none"
                            />
                            {item}
                          </label>
                        ))}
                      </div>
                      {errors.support && (
                        <p
                          id="support-error"
                          className="mt-1.5 text-sm font-medium text-[#b3202d]"
                        >
                          {errors.support}
                        </p>
                      )}
                    </fieldset>

                    <FormField id="goal" label="What do you want to support?" error={errors.goal}>
                      <textarea
                        {...bind('goal')}
                        rows={4}
                        maxLength={500}
                        className={`${inputStyle} h-auto py-3`}
                      />
                    </FormField>

                    <div>
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          id="agree"
                          type="checkbox"
                          checked={agree}
                          aria-describedby={errors.agree ? 'agree-error' : undefined}
                          onChange={(event) => {
                            setAgree(event.target.checked)
                            setErrors((current) => ({ ...current, agree: undefined }))
                          }}
                          className="mt-0.5 size-6 shrink-0 accent-primary"
                        />
                        <span>
                          I can act for this organisation, and NYSC may check these details before
                          approving us.
                        </span>
                      </label>
                      {errors.agree && (
                        <p id="agree-error" className="mt-1.5 text-sm font-medium text-[#b3202d]">
                          {errors.agree}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>

              <div className="mt-8 flex justify-between gap-4 border-t border-ink/10 pt-6">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({})
                      setStep(step - 1)
                    }}
                    className="min-h-13 cursor-pointer rounded-lg border border-primary px-6 font-semibold text-primary hover:bg-primary/10"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="min-h-13 cursor-pointer rounded-lg bg-primary px-8 font-semibold text-white transition-colors hover:bg-ink"
                >
                  {step === STEPS.length - 1 ? 'Send application' : 'Continue'}
                </button>
              </div>
            </form>

            <p className="mt-5 text-sm text-ink/75">
              This is a demo. Details stay in this browser, so please use sample details.
            </p>
          </>
        )}
      </main>
    </div>
  )
}