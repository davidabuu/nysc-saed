import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Dialog } from '../../components/Dialog'
import { SelectInput, TextAreaInput, TextInput } from '../../components/Fields'
import { today } from '../training/classText'
import { LEAVE_REASONS, useAskToLeave, type LeaveReason } from './myCampApi'

/** "2026-12-26T18:00" typed in Nigeria, with Nigeria's time added. */
const toNigerianTime = (value: string) => `${value}:00+01:00`

const schema = z
  .object({
    reason: z.string().min(1, 'Choose a reason.'),
    explanation: z
      .string()
      .trim()
      .min(10, 'Write at least 10 letters.')
      .max(500, 'Use 500 letters or fewer.'),
    leaveOn: z.string().min(1, 'Choose a day.'),
    isNotReturning: z.boolean(),
    returnBy: z.string(),
  })
  .refine(({ isNotReturning, returnBy }) => isNotReturning || returnBy !== '', {
    path: ['returnBy'],
    message: 'Choose when you will return.',
  })
  .refine(
    ({ isNotReturning, returnBy, leaveOn }) =>
      isNotReturning ||
      returnBy === '' ||
      (new Date(toNigerianTime(returnBy)).getTime() > Date.now() &&
        returnBy.slice(0, 10) >= leaveOn),
    { path: ['returnBy'], message: 'This must be after you leave.' },
  )

type FormValues = z.infer<typeof schema>

export function AskToLeaveDialog({
  lastDay,
  onClose,
}: {
  lastDay: string
  onClose: () => void
}) {
  const askToLeave = useAskToLeave()
  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      reason: '',
      explanation: '',
      leaveOn: today(),
      isNotReturning: false,
      returnBy: '',
    },
  })
  const { errors } = formState
  const isNotReturning = useWatch({ control, name: 'isNotReturning' })

  async function send(values: FormValues, close: () => void) {
    try {
      await askToLeave.mutateAsync({
        reason: values.reason as LeaveReason,
        explanation: values.explanation,
        leaveOn: values.leaveOn,
        returnBy: values.isNotReturning ? null : toNigerianTime(values.returnBy),
      })
      toast.success('Your request was sent')
      close()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <Dialog title="Ask to leave camp" onClose={onClose}>
      {(close) => (
        <form
          noValidate
          onSubmit={handleSubmit((values) => send(values, close))}
          className="space-y-5"
        >
          <SelectInput
            label="Reason"
            options={Object.entries(LEAVE_REASONS).map(([value, label]) => ({
              value,
              label,
            }))}
            placeholder="Choose a reason"
            error={errors.reason?.message}
            {...register('reason')}
          />

          <div>
            <TextAreaInput
              label="Explain what happened"
              rows={4}
              maxLength={500}
              placeholder="Tell us briefly what happened and why you need to leave."
              error={errors.explanation?.message}
              {...register('explanation')}
            />
            <p className="mt-2 flex items-start gap-1.5 text-xs text-ink/60">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink/30" />
              Only the state and NYSC HQ can read this. Security cannot.
            </p>
          </div>

          <TextInput
            label="Day you want to leave"
            type="date"
            min={today()}
            max={lastDay}
            error={errors.leaveOn?.message}
            {...register('leaveOn')}
          />

          {/* Custom checkbox row */}
          <label className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-ink/10 bg-ink/2 px-4 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary/3">
            <span className="relative flex size-5 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                className="peer sr-only"
                {...register('isNotReturning')}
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
            <span className="text-sm font-medium text-ink">
              I am not coming back to camp
            </span>
          </label>

          {!isNotReturning && (
            <TextInput
              label="When will you return?"
              type="datetime-local"
              error={errors.returnBy?.message}
              {...register('returnBy')}
            />
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Not now
            </button>
            <button
              type="submit"
              disabled={askToLeave.isPending}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {askToLeave.isPending ? 'Sending…' : 'Send request'}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  )
}