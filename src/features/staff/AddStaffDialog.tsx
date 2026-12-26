import { useEffect, useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Copy, X } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ListError, SelectInput, TextInput } from '../../components/Fields'

import { useAddStaff, type CreatedStaff, type StaffRole } from './staffApi'
import { useLgas, useStates } from '../lookup/lookup'

const ROLE_NAMES: Record<StaffRole, string> = {
  NyscState: 'state coordinator',
  NyscLgi: 'LGI',
    Security: 'security officer',
}

const createSchema = (role: StaffRole) =>
  z.object({
    fullName: z.string().trim().min(3, 'Enter their full name.').max(150),
    email: z.email('Enter an email address, like name@example.com.'),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^((\+234|0)[789]\d{9})?$/, 'Enter a Nigerian number, or leave it empty.'),
    stateId: z.string().min(1, 'Choose a state.'),
    lgaId: role === 'NyscLgi' ? z.string().min(1, 'Choose an LGA.') : z.string(),
  })

interface AddStaffDialogProps {
  role: StaffRole
  /** Set for a state coordinator, who can only add people in their own state. */
  fixedStateId?: string
  onClose: () => void
}

export function AddStaffDialog({ role, fixedStateId, onClose }: AddStaffDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const addStaff = useAddStaff(role)

  useEffect(() => dialogRef.current?.showModal(), [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-staff-title"
      onClose={onClose}
      className="m-auto w-[min(34rem,94vw)] max-w-none rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-ink/10 py-2.5 pr-2 pl-5 sm:pl-6">
        <h2 id="add-staff-title" className="font-display text-lg font-semibold">
          {addStaff.isSuccess
            ? 'Account created'
            : `Add ${role === 'NyscLgi' ? 'an' : 'a'} ${ROLE_NAMES[role]}`}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      {addStaff.isSuccess ? (
        <LoginDetails staff={addStaff.data} onDone={() => dialogRef.current?.close()} />
      ) : (
        <StaffForm role={role} fixedStateId={fixedStateId} addStaff={addStaff} />
      )}
    </dialog>
  )
}

function StaffForm({
  role,
  fixedStateId,
  addStaff,
}: {
  role: StaffRole
  fixedStateId?: string
  addStaff: ReturnType<typeof useAddStaff>
}) {
  const { register, handleSubmit, setValue, control, formState } = useForm({
    resolver: zodResolver(createSchema(role)),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      stateId: fixedStateId ?? '',
      lgaId: '',
    },
  })
  const { errors } = formState
  const stateId = useWatch({ control, name: 'stateId' })
  const states = useStates()
  const lgas = useLgas(role === 'NyscLgi' ? stateId : '')

  const save = handleSubmit((values) =>
    addStaff.mutate(
      {
        fullName: values.fullName,
        email: values.email,
        phoneNumber: values.phoneNumber || undefined,
        stateId: Number(values.stateId),
        lgaId: values.lgaId ? Number(values.lgaId) : undefined,
      },
      { onError: (error) => toast.error(error.message) },
    ),
  )

  return (
    <form noValidate onSubmit={save} className="space-y-5 p-5 sm:p-6">
      <TextInput
        label="Full name"
        autoComplete="off"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextInput
        label="Email"
        type="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextInput
        label="Phone number, if you have it"
        type="tel"
        autoComplete="off"
        error={errors.phoneNumber?.message}
        {...register('phoneNumber')}
      />

      {!fixedStateId && (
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
      )}

      {role === 'NyscLgi' && (
        <div>
          <SelectInput
            label="LGA"
            options={(lgas.data ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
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
            <p className="mt-2 flex items-start gap-1.5 text-sm text-ink/70">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sun" />
              LGAs for this state are not ready yet. Try Lagos, Kano or FCT.
            </p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={addStaff.isPending}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-80"
      >
        {addStaff.isPending ? 'Creating the account…' : 'Create account'}
      </button>
    </form>
  )
}

function LoginDetails({ staff, onDone }: { staff: CreatedStaff; onDone: () => void }) {
  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(
        `Email: ${staff.email}\nPassword: ${staff.temporaryPassword}`,
      )
      toast.success('Login details copied')
    } catch {
      toast.error('Could not copy. Please write them down.')
    }
  }

  return (
    <div className="p-5 sm:p-6">
      <p className="text-sm leading-relaxed text-ink/80">
        Give these details to <strong className="text-ink">{staff.fullName}</strong>. The password
        shows only once, so copy it before you close this.
      </p>

      <dl className="mt-5 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-ink/[0.02]">
        <div className="px-4 py-3">
          <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">Email</dt>
          <dd className="mt-0.5 font-medium break-all">{staff.email}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">Password</dt>
          <dd className="mt-0.5 font-mono text-xl font-bold tracking-wide break-all">
            {staff.temporaryPassword}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onDone}
          className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => void copyDetails()}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Copy size={14} aria-hidden /> Copy details
        </button>
      </div>
    </div>
  )
}