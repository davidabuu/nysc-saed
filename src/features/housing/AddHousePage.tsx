import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Camera, FileText, Home, MapPin } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import {
  ListError,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/Fields'
import { FilePicker } from '../../components/FilePicker'
import { useProfile } from '../auth/useProfile'

import { HOUSE_TYPES } from './houseText'
import { useAddHouse } from './myHousesApi'
import { IMAGES } from './registerAgent'
import { useLgas, useStates } from '../lookup/lookup'

/** "350,000" becomes 350000 */
const toNumber = (typed: string) => Number(typed.replace(/[,\s₦]/g, ''))

const schema = z.object({
  type: z.string().min(1, 'Choose the type of house.'),
  price: z.string().refine((typed) => {
    const amount = toNumber(typed)
    return Number.isInteger(amount) && amount >= 1_000 && amount <= 100_000_000
  }, 'Enter the real price for one year, like 350,000.'),
  lgaId: z.string().min(1, 'Choose an LGA.'),
  area: z.string().trim().min(3, 'Enter the area, like Allen Avenue.').max(150),
  description: z.string().trim().min(20, 'Write at least 20 letters.').max(1000),
  picture: z
    .instanceof(File, { message: 'Add a picture of the house.' })
    .refine(
      ({ type }) => IMAGES.split(',').includes(type),
      'Choose a JPG or PNG picture.',
    ),
})

type FormValues = z.infer<typeof schema>

export function AddHousePage() {
  const navigate = useNavigate()
  const { data: profile } = useProfile()
  const states = useStates()
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const lgas = useLgas(String(ownState?.id ?? ''))
  const addHouse = useAddHouse()

  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: '', price: '', lgaId: '', area: '', description: '' },
  })
  const { errors } = formState

  async function save({ price, ...house }: FormValues) {
    try {
      await addHouse.mutateAsync({ ...house, pricePerYear: toNumber(price) })
      toast.success('Your house was added. Corps members can see it now.')
      void navigate('/app/my-houses')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <div className="max-w-3xl">
      <Link
        to="/app/my-houses"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> My houses
      </Link>

      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        Add a house
      </h1>

      <form
        noValidate
        onSubmit={handleSubmit(save)}
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Photo */}
        <div className="border-b border-ink/10 p-5 sm:p-7">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            <Camera size={13} aria-hidden className="text-primary" />
            Picture
          </h2>
          <Controller
            control={control}
            name="picture"
            render={({ field, fieldState }) => (
              <FilePicker
                label="Picture of the house"
                hint="Show only the house. No people and no documents, because anyone with the link can open it."
                accept={IMAGES}
                file={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </div>

        {/* Basics */}
        <div className="border-b border-ink/10 p-5 sm:p-7">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            <Home size={13} aria-hidden className="text-primary" />
            The house
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <SelectInput
              label="Type"
              options={Object.entries(HOUSE_TYPES).map(([value, label]) => ({
                value,
                label,
              }))}
              placeholder="Choose the type"
              error={errors.type?.message}
              {...register('type')}
            />
            <TextInput
              label="Price for one year, in naira"
              inputMode="numeric"
              placeholder="350,000"
              error={errors.price?.message}
              {...register('price')}
            />
          </div>
        </div>

        {/* Where */}
        <div className="border-b border-ink/10 p-5 sm:p-7">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            <MapPin size={13} aria-hidden className="text-primary" />
            Where it is
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <SelectInput
                label={profile?.state ? `LGA in ${profile.state}` : 'LGA'}
                options={(lgas.data ?? []).map(({ id, name }) => ({
                  value: String(id),
                  label: name,
                }))}
                placeholder={lgas.data ? 'Choose an LGA' : 'Loading…'}
                error={errors.lgaId?.message}
                {...register('lgaId')}
              />
              {lgas.isError && <ListError onRetry={() => void lgas.refetch()} />}
            </div>
            <TextInput
              label="Area or street"
              placeholder="Allen Avenue"
              error={errors.area?.message}
              {...register('area')}
            />
          </div>
        </div>

        {/* Description */}
        <div className="p-5 sm:p-7">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            <FileText size={13} aria-hidden className="text-primary" />
            Description
          </h2>

          <TextAreaInput
            label="Describe the house"
            placeholder="Water, light, security, distance to the main road, and any other fee"
            rows={5}
            maxLength={1000}
            error={errors.description?.message}
            {...register('description')}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-ink/10 bg-ink/2 p-5 sm:flex-row sm:items-center sm:justify-end sm:p-7">
          <Link
            to="/app/my-houses"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={addHouse.isPending}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
          >
            {addHouse.isPending ? 'Adding the house…' : 'Add house'}
          </button>
        </div>
      </form>
    </div>
  )
}