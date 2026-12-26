import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, MapPin, Users } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Dialog } from '../../components/Dialog'
import { ListError, SelectInput, TextInput } from '../../components/Fields'

import {
  useBatches,
  useChangeCamp,
  useOpenCamp,
  type CampSummary,
} from './adminCampsApi'
import { useStates } from '../lookup/lookup'

const schema = z
  .object({
    stateId: z.string().min(1, 'Choose a state.'),
    batch: z.string().min(1, 'Choose a batch.'),
    name: z.string().trim().min(3, 'Enter the name of the camp.').max(150),
    address: z.string().trim().min(5, 'Enter the full address.').max(300),
    firstDay: z.string().min(1, 'Choose the first day.'),
    lastDay: z.string().min(1, 'Choose the last day.'),
  })
  .refine(({ firstDay, lastDay }) => lastDay >= firstDay, {
    path: ['lastDay'],
    message: 'This is before the first day.',
  })

type FormValues = z.infer<typeof schema>

interface CampDialogProps {
  /** Give a camp to change it. Leave it out to open a new one. */
  camp?: CampSummary
  /** Set for a state coordinator, who has only one state. */
  fixedStateId?: string
  onClose: () => void
}

export function CampDialog({ camp, fixedStateId, onClose }: CampDialogProps) {
  const openCamp = useOpenCamp()
  const changeCamp = useChangeCamp(camp?.id ?? '')
  const states = useStates()

  const { register, handleSubmit, setValue, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      stateId: camp ? String(camp.stateId) : (fixedStateId ?? ''),
      batch: camp?.batch ?? '',
      name: camp?.name ?? '',
      address: camp?.address ?? '',
      firstDay: camp?.firstDay ?? '',
      lastDay: camp?.lastDay ?? '',
    },
  })
  const { errors } = formState
  const stateId = useWatch({ control, name: 'stateId' })
  const batches = useBatches(camp ? '' : stateId)
  const isSaving = openCamp.isPending || changeCamp.isPending

  async function save(
    { stateId: state, batch, ...details }: FormValues,
    close: () => void,
  ) {
    try {
      if (camp) {
        await changeCamp.mutateAsync(details)
        toast.success('The camp was changed')
      } else {
        const { expected } = await openCamp.mutateAsync({
          ...details,
          batch,
          stateId: Number(state),
        })
        toast.success(
          `Camp opened. ${expected} corps ${
            expected === 1 ? 'member is' : 'members are'
          } expected.`,
        )
      }
      close()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  const showState = !camp && !fixedStateId
  const showBatch = !camp

  return (
    <Dialog title={camp ? `Change ${camp.name}` : 'Open a camp'} onClose={onClose}>
      {(close) => (
        <form
          noValidate
          onSubmit={handleSubmit((values) => save(values, close))}
          className="space-y-6"
        >
          {/* Who this camp is for */}
          {(showState || showBatch) && (
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
                <span aria-hidden className="h-px w-4 bg-primary/30" />
                <Users size={13} aria-hidden className="text-primary" />
                Who this camp is for
              </h3>

              <div className="space-y-5">
                {showState && (
                  <div>
                    <SelectInput
                      label="State"
                      options={(states.data ?? []).map(({ id, name }) => ({
                        value: String(id),
                        label: name,
                      }))}
                      placeholder={states.isPending ? 'Loading…' : 'Choose a state'}
                      error={errors.stateId?.message}
                      {...register('stateId', { onChange: () => setValue('batch', '') })}
                    />
                    {states.isError && <ListError onRetry={() => void states.refetch()} />}
                  </div>
                )}

                {showBatch && (
                  <div>
                    <SelectInput
                      label="Batch"
                      options={(batches.data ?? []).map((batch) => ({
                        value: batch,
                        label: batch,
                      }))}
                      placeholder={
                        stateId === ''
                          ? 'Choose a state first'
                          : batches.isPending
                            ? 'Loading…'
                            : 'Choose a batch'
                      }
                      error={errors.batch?.message}
                      {...register('batch')}
                    />
                    {batches.isError && <ListError onRetry={() => void batches.refetch()} />}
                    {batches.data?.length === 0 && (
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-ink/60">
                        <span
                          aria-hidden
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ink/30"
                        />
                        There are no corps members in this state yet.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Where the camp is */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
              <span aria-hidden className="h-px w-4 bg-primary/30" />
              <MapPin size={13} aria-hidden className="text-primary" />
              Where the camp is
            </h3>

            <div className="space-y-5">
              <TextInput
                label="Name of the camp"
                placeholder="Iyana Ipaja camp"
                error={errors.name?.message}
                {...register('name')}
              />
              <TextInput
                label="Address"
                placeholder="Street, area, landmark"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>
          </div>

          {/* When it runs */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
              <span aria-hidden className="h-px w-4 bg-primary/30" />
              <CalendarDays size={13} aria-hidden className="text-primary" />
              When it runs
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput
                label="First day"
                type="date"
                error={errors.firstDay?.message}
                {...register('firstDay')}
              />
              <TextInput
                label="Last day"
                type="date"
                error={errors.lastDay?.message}
                {...register('lastDay')}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-2 border-t border-ink/10 pt-5">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Not now
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {isSaving ? 'Saving…' : camp ? 'Save changes' : 'Open camp'}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  )
}