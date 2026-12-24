import { useEffect, useState, type ChangeEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, Check, Clock, Upload } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../assets/logo.png'
import { addApplication, type Application } from '../data/application'
import { SKILLS, STATES } from '../data/option'
import { FormField, inputStyle } from './FormFields'


const EMPTY = {
  name: '',
  email: '',
  phone: '',
  state: '',
  skill: '',
  years: '',
  about: '',
  certificate: '',
}

const SAMPLE: typeof EMPTY = {
  name: 'Aisha Bello',
  email: 'aisha@demo.test',
  phone: '08000000000',
  state: 'Kaduna',
  skill: 'Power and energy',
  years: '6',
  about: 'I teach solar installation and basic electrical repairs to beginners.',
  certificate: 'sample-certificate.pdf',
}

type Form = typeof EMPTY
type Field = keyof Form
type Errors = Partial<Record<Field | 'agree', string>>

const STEPS = ['Your details', 'Your skill', 'Certificate']
const MAX_FILE_SIZE = 5 * 1024 * 1024

function validate(step: number, form: Form, agree: boolean): Errors {
  const errors: Errors = {}

  if (step === 0) {
    if (form.name.trim().length < 3) errors.name = 'Enter your full name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errors.email = 'Enter an email address, like name@example.com.'
    }
    if (!/^(\+234|0)[789]\d{9}$/.test(form.phone.replace(/\s/g, ''))) {
      errors.phone = 'Enter a Nigerian phone number, like 08012345678.'
    }
    if (!form.state) errors.state = 'Choose your state.'
  }

  if (step === 1) {
    const years = Number(form.years)
    if (!form.skill) errors.skill = 'Choose the skill you teach.'
    if (form.years === '' || !Number.isInteger(years) || years < 0 || years > 60) {
      errors.years = 'Enter your years of experience as a number.'
    }
    if (form.about.trim().length < 20) {
      errors.about = 'Write at least 20 characters about what you teach.'
    }
  }

  if (step === 2) {
    if (!form.certificate) errors.certificate = 'Choose your certificate file.'
    if (!agree) errors.agree = 'Confirm that your details are correct.'
  }

  return errors
}

export function TrainerRegisterPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<Form>(EMPTY)
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [application, setApplication] = useState<Application | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step, application])

  function setField(field: Field, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  /** Shared props for every text box, list and text area. */
  function bind(field: Field) {
    return {
      id: field,
      value: form[field],
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? `${field}-error` : undefined,
      onChange: (
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => setField(field, event.target.value),
    }
  }

  function chooseFile(file: File | undefined) {
    if (!file) return
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setErrors((current) => ({ ...current, certificate: 'Choose a PDF, JPG or PNG file.' }))
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors((current) => ({ ...current, certificate: 'Choose a file smaller than 5 MB.' }))
      return
    }
    setField('certificate', file.name)
  }

  function handleNext() {
    const found = validate(step, form, agree)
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

    const { name, email, phone, state, skill, years, about, certificate } = form
    setApplication(
      addApplication({
        kind: 'trainer',
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.replace(/\s/g, ''),
        state,
        details: { skill, years, about: about.trim(), certificate },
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
              Thank you, {application.name}. NYSC will check your certificate and details. Once you
              are approved, you can set a password and log in.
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
                Register as a SAED trainer
              </h1>
              <button
                type="button"
                onClick={() => {
                  setForm(SAMPLE)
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
                    <FormField id="name" label="Full name" error={errors.name}>
                      <input {...bind('name')} autoComplete="name" className={inputStyle} />
                    </FormField>
                    <FormField id="email" label="Email" error={errors.email}>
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
                    <FormField id="state" label="State where you train" error={errors.state}>
                      <select {...bind('state')} className={inputStyle}>
                        <option value="">Choose a state</option>
                        {STATES.map((state) => (
                          <option key={state}>{state}</option>
                        ))}
                      </select>
                    </FormField>
                  </>
                )}

                {step === 1 && (
                  <>
                    <FormField id="skill" label="Skill you teach" error={errors.skill}>
                      <select {...bind('skill')} className={inputStyle}>
                        <option value="">Choose a skill</option>
                        {SKILLS.map((skill) => (
                          <option key={skill}>{skill}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField id="years" label="Years of experience" error={errors.years}>
                      <input {...bind('years')} inputMode="numeric" className={inputStyle} />
                    </FormField>
                    <div className="md:col-span-2">
                      <FormField id="about" label="What will you teach?" error={errors.about}>
                        <textarea
                          {...bind('about')}
                          rows={5}
                          maxLength={500}
                          className={`${inputStyle} h-auto py-3`}
                        />
                      </FormField>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <div className="space-y-6 md:col-span-2">
                    <div>
                      <label
                        htmlFor="certificate"
                        className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-primary/50 bg-primary/5 px-5 py-10 text-center hover:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-primary/40"
                      >
                        <Upload size={32} aria-hidden className="text-primary" />
                        <span className="mt-3 font-semibold break-all">
                          {form.certificate || 'Choose your training certificate'}
                        </span>
                        <span className="mt-1 text-sm text-ink/75">
                          {form.certificate
                            ? 'Click to choose a different file'
                            : 'PDF, JPG or PNG, up to 5 MB'}
                        </span>
                        <input
                          id="certificate"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          aria-describedby={errors.certificate ? 'certificate-error' : undefined}
                          onChange={(event) => chooseFile(event.target.files?.[0])}
                          className="sr-only"
                        />
                      </label>
                      {errors.certificate && (
                        <p
                          id="certificate-error"
                          className="mt-1.5 text-sm font-medium text-[#b3202d]"
                        >
                          {errors.certificate}
                        </p>
                      )}
                    </div>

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
                          My details are correct, and NYSC may check them before approving me.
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
              This is a demo. Your file is not uploaded, and details stay in this browser. Please
              use sample details.
            </p>
          </>
        )}
      </main>
    </div>
  )
}