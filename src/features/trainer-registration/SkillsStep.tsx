import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'motion/react'
import { useForm, useWatch } from 'react-hook-form'
import { AlertCircle, BookOpen, GraduationCap, Languages, User } from 'lucide-react'
import {
  CheckChip,
  ChoiceInput,
  ListError,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/Fields'

import { EXPERIENCE, LANGUAGES, QUALIFICATIONS, YES_NO } from './options'

import { StepForm, type StepProps } from './StepForm'
import { skillsSchema, type SkillsValues } from './shema'
import { useTrainingCategories } from '../lookup/lookup'

const BIO_LIMIT = 300

export function SkillsStep({ saved, onNext, onBack }: StepProps<SkillsValues>) {
  const { register, handleSubmit, getValues, setValue, control, formState } = useForm({
    resolver: zodResolver(skillsSchema),
    defaultValues: {
      categoryId: saved.categoryId ?? '',
      skillIds: saved.skillIds ?? [],
      teachesOther: saved.teachesOther ?? false,
      otherSkill: saved.otherSkill ?? '',
      experience: saved.experience ?? '',
      highestQualification: saved.highestQualification ?? '',
      previousTraining: saved.previousTraining ?? '',
      languages: saved.languages ?? [],
      bio: saved.bio ?? '',
      hasSmartphone: saved.hasSmartphone ?? '',
      hasVenueOrEquipment: saved.hasVenueOrEquipment ?? '',
    },
  })
  const { errors } = formState

  const [categoryId, teachesOther, bio] = useWatch({
    control,
    name: ['categoryId', 'teachesOther', 'bio'],
  })
  const categories = useTrainingCategories()
  const category = categories.data?.find(({ id }) => String(id) === categoryId)
  const bioNearLimit = bio.length > BIO_LIMIT * 0.85

  return (
    <StepForm onSubmit={handleSubmit(onNext)} onBack={() => onBack(getValues())}>
      {/* What you teach */}
      <div className="sm:col-span-2">
        <SectionHeading icon={BookOpen} title="What you teach" />
      </div>

      <div className="sm:col-span-2">
        <SelectInput
          label="Category"
          options={(categories.data ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
          placeholder={categories.isPending ? 'Loading…' : 'Choose a category'}
          error={errors.categoryId?.message}
          {...register('categoryId', { onChange: () => setValue('skillIds', []) })}
        />
        {categories.isError && <ListError onRetry={() => void categories.refetch()} />}
      </div>

      {category && (
        <motion.fieldset
          key={category.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          aria-describedby="skillIds-error"
          className="sm:col-span-2"
        >
          <legend className="mb-2 font-medium">Which skills do you teach?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {category.skills.map(({ id, name }) => (
              <CheckChip key={id} label={name} value={String(id)} {...register('skillIds')} />
            ))}
            <CheckChip label="Other" {...register('teachesOther')} />
          </div>

          <AnimatePresence initial={false}>
            {teachesOther && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="-mx-1 overflow-hidden px-1"
              >
                <div className="py-4">
                  <TextInput
                    label="Type the skill you teach"
                    placeholder="e.g. Tailoring, Catering, Web design"
                    maxLength={100}
                    error={errors.otherSkill?.message}
                    {...register('otherSkill')}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {errors.skillIds && (
            <p
              id="skillIds-error"
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600"
            >
              <AlertCircle size={14} aria-hidden />
              {errors.skillIds.message}
            </p>
          )}
        </motion.fieldset>
      )}

      {/* Experience & qualification */}
      <div className="sm:col-span-2">
        <SectionHeading icon={GraduationCap} title="Experience & qualification" />
      </div>

      <SelectInput
        label="Years of experience"
        options={EXPERIENCE}
        error={errors.experience?.message}
        {...register('experience')}
      />
      <SelectInput
        label="Highest qualification"
        options={QUALIFICATIONS}
        error={errors.highestQualification?.message}
        {...register('highestQualification')}
      />

      {/* Languages */}
      <div className="sm:col-span-2">
        <SectionHeading icon={Languages} title="Languages" />
      </div>

      <fieldset aria-describedby="languages-error" className="sm:col-span-2">
        <legend className="mb-2 font-medium">Which languages can you teach in?</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {LANGUAGES.map((language) => (
            <CheckChip key={language} label={language} value={language} {...register('languages')} />
          ))}
        </div>
        {errors.languages && (
          <p
            id="languages-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-600"
          >
            <AlertCircle size={14} aria-hidden />
            {errors.languages.message}
          </p>
        )}
      </fieldset>

      {/* About you */}
      <div className="sm:col-span-2">
        <SectionHeading icon={User} title="About you" />
      </div>

      <div className="sm:col-span-2">
        <TextAreaInput
          label="About you and what you teach"
          rows={4}
          placeholder="Tell us what you teach, who you teach, and what makes your sessions useful."
          maxLength={BIO_LIMIT}
          error={errors.bio?.message}
          {...register('bio')}
        />
        <p
          className={`mt-1.5 text-right text-xs tabular-nums transition-colors ${
            bioNearLimit ? 'font-semibold text-amber-600' : 'text-ink/60'
          }`}
        >
          {bio.length} / {BIO_LIMIT}
        </p>
      </div>
      <div className="sm:col-span-2">
        <TextAreaInput
          label="Training you have done before, if any"
          placeholder="Optional — share past workshops, classes, or programmes."
          maxLength={1000}
          error={errors.previousTraining?.message}
          {...register('previousTraining')}
        />
      </div>

      {/* Equipment */}
      <div className="sm:col-span-2">
        <SectionHeading icon={BookOpen} title="Equipment" />
      </div>

      <ChoiceInput
        label="Do you have a smartphone?"
        options={YES_NO}
        error={errors.hasSmartphone?.message}
        {...register('hasSmartphone')}
      />
      <ChoiceInput
        label="Do you have a venue or equipment?"
        options={YES_NO}
        error={errors.hasVenueOrEquipment?.message}
        {...register('hasVenueOrEquipment')}
      />
    </StepForm>
  )
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: typeof BookOpen
  title: string
}) {
  return (
    <div className="flex items-center gap-2 border-b border-ink/10 pb-2">
      <Icon size={16} aria-hidden className="text-primary" />
      <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">{title}</h3>
    </div>
  )
}