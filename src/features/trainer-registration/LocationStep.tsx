import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { MapPin, Building2, Home } from 'lucide-react'
import { ChoiceInput, ListError, SelectInput, TextAreaInput, TextInput } from '../../components/Fields'

import { YES_NO } from './options'

import { StepForm, type StepProps } from './StepForm'
import { useLgas, useStates, type Place } from '../lookup/lookup'
import { locationSchema, type LocationValues } from './shema'

const toOptions = (places: Place[] = []) =>
  places.map((place) => ({ value: String(place.id), label: place.name }))

export function LocationStep({ saved, onNext, onBack }: StepProps<LocationValues>) {
  const { register, handleSubmit, getValues, setValue, control, formState } = useForm({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      stateId: saved.stateId ?? '',
      lgaId: saved.lgaId ?? '',
      ward: saved.ward ?? '',
      residentialAddress: saved.residentialAddress ?? '',
      trainingCentreAddress: saved.trainingCentreAddress ?? '',
      willingToTravel: saved.willingToTravel ?? '',
    },
  })
  const { errors } = formState

  const stateId = useWatch({ control, name: 'stateId' })
  const states = useStates()
  const lgas = useLgas(stateId)

  function lgaPlaceholder() {
    if (stateId === '') return 'Choose a state first'
    return lgas.isPending ? 'Loading…' : 'Choose your LGA'
  }

  return (
    <StepForm onSubmit={handleSubmit(onNext)} onBack={() => onBack(getValues())}>
      {/* Where you are */}
      <div className="sm:col-span-2">
        <SectionHeading icon={MapPin} title="Where you are" />
      </div>

      <div>
        <SelectInput
          label="State"
          options={toOptions(states.data)}
          placeholder={states.isPending ? 'Loading…' : 'Choose your state'}
          error={errors.stateId?.message}
          {...register('stateId', { onChange: () => setValue('lgaId', '') })}
        />
        {states.isError && <ListError onRetry={() => void states.refetch()} />}
      </div>

      <div>
        <SelectInput
          label="LGA"
          options={toOptions(lgas.data)}
          placeholder={lgaPlaceholder()}
          error={errors.lgaId?.message}
          {...register('lgaId')}
        />
        {lgas.isError && <ListError onRetry={() => void lgas.refetch()} />}
        {lgas.data?.length === 0 && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-ink/70">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sun" aria-hidden />
            LGAs for this state are not ready yet. Try Lagos, Kano or FCT.
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <TextInput
          label="Ward"
          placeholder="e.g. Ward 3"
          error={errors.ward?.message}
          {...register('ward')}
        />
      </div>

      {/* Addresses */}
      <div className="sm:col-span-2">
        <SectionHeading icon={Home} title="Addresses" />
      </div>

      <div className="sm:col-span-2">
        <TextAreaInput
          label="Home address"
          autoComplete="street-address"
          placeholder="Street, area, landmark"
          error={errors.residentialAddress?.message}
          {...register('residentialAddress')}
        />
      </div>

      <div className="sm:col-span-2">
        <TextAreaInput
          label="Training centre address, if you have one"
          autoComplete="off"
          placeholder="Leave blank if you don't have a fixed centre"
          error={errors.trainingCentreAddress?.message}
          {...register('trainingCentreAddress')}
        />
      </div>

      {/* Availability */}
      <div className="sm:col-span-2">
        <SectionHeading icon={Building2} title="Availability" />
      </div>

      <div className="sm:col-span-2">
        <ChoiceInput
          label="Can you travel to teach?"
          options={YES_NO}
          error={errors.willingToTravel?.message}
          {...register('willingToTravel')}
        />
      </div>
    </StepForm>
  )
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: typeof MapPin
  title: string
}) {
  return (
    <div className="flex items-center gap-2 border-b border-ink/10 pb-2">
      <Icon size={16} aria-hidden className="text-primary" />
      <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">{title}</h3>
    </div>
  )
}