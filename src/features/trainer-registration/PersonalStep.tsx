import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ChoiceInput, SelectInput, TextInput } from '../../components/Fields'
import { GENDERS, ID_TYPES } from './options'

import { StepForm, type StepProps } from './StepForm'
import { personalSchema, type PersonalValues } from './shema'

export function PersonalStep({ saved, onNext, onBack }: StepProps<PersonalValues>) {
  const { register, handleSubmit, getValues, formState } = useForm({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      dateOfBirth: saved.dateOfBirth ?? '',
      gender: saved.gender ?? '',
      nin: saved.nin ?? '',
      idType: saved.idType ?? '',
      idNumber: saved.idNumber ?? '',
      nextOfKinName: saved.nextOfKinName ?? '',
      nextOfKinPhone: saved.nextOfKinPhone ?? '',
    },
  })
  const { errors } = formState

  return (
    <StepForm onSubmit={handleSubmit(onNext)} onBack={() => onBack(getValues())}>
      <TextInput
        label="Date of birth"
        type="date"
        autoComplete="bday"
        error={errors.dateOfBirth?.message}
        {...register('dateOfBirth')}
      />
      <ChoiceInput label="Gender" options={GENDERS} error={errors.gender?.message} {...register('gender')} />
      <div className="sm:col-span-2">
        <TextInput
          label="NIN"
          inputMode="numeric"
          maxLength={11}
          autoComplete="off"
          error={errors.nin?.message}
          {...register('nin')}
        />
      </div>
      <SelectInput
        label="ID you will upload"
        options={ID_TYPES}
        error={errors.idType?.message}
        {...register('idType')}
      />
      <TextInput
        label="Number on that ID"
        autoComplete="off"
        error={errors.idNumber?.message}
        {...register('idNumber')}
      />
      <TextInput
        label="Next of kin’s name"
        autoComplete="off"
        error={errors.nextOfKinName?.message}
        {...register('nextOfKinName')}
      />
      <TextInput
        label="Next of kin’s phone"
        type="tel"
        autoComplete="off"
        error={errors.nextOfKinPhone?.message}
        {...register('nextOfKinPhone')}
      />
    </StepForm>
  )
}