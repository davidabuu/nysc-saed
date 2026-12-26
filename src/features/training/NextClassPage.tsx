import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { ListError, SelectInput, TextInput } from '../../components/Fields'
import { useCreateClass, useMySkills, WEEKDAYS } from './classesApi'
import { today } from './classText'

const OTHER_SKILL = 'other'
const MAX_TIMES = 14

const schema = z
  .object({
    title: z.string().trim().min(5, 'Use at least 5 letters.').max(150, 'Use 150 letters or fewer.'),
    skill: z.string().min(1, 'Choose a skill.'),
    venue: z.string().trim().min(5, 'Enter the full address.').max(300, 'Use 300 letters or fewer.'),
    startDate: z.string().min(1, 'Choose the first day.'),
    endDate: z.string().min(1, 'Choose the last day.'),
    capacity: z
      .string()
      .refine(
        (value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 200,
        'Enter 1 to 200.',
      ),
    times: z
      .array(
        z
          .object({
            day: z.string(),
            startsAt: z.string().min(1, 'Choose a time.'),
            endsAt: z.string().min(1, 'Choose a time.'),
          })
          .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
            path: ['endsAt'],
            message: 'Must be after the start.',
          }),
      )
      .min(1),
  })
  .refine(({ startDate }) => startDate >= today(), {
    path: ['startDate'],
    message: 'This day has passed.',
  })
  .refine(({ startDate, endDate }) => endDate >= startDate, {
    path: ['endDate'],
    message: 'This is before the first day.',
  })

type FormValues = z.infer<typeof schema>

export function NewClassPage() {
  const navigate = useNavigate()
  const skills = useMySkills()
  const createClass = useCreateClass()

  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      skill: '',
      venue: '',
      startDate: '',
      endDate: '',
      capacity: '30',
      times: [{ day: 'Monday', startsAt: '10:00', endsAt: '12:00' }],
    },
  })
  const { errors } = formState
  const times = useFieldArray({ control, name: 'times' })

  const save = handleSubmit((values) =>
    createClass.mutate(
      {
        title: values.title,
        skillId: values.skill === OTHER_SKILL ? null : Number(values.skill),
        venue: values.venue,
        startDate: values.startDate,
        endDate: values.endDate,
        capacity: Number(values.capacity),
        times: values.times.map((time) => ({
          day: time.day,
          startsAt: `${time.startsAt}:00`,
          endsAt: `${time.endsAt}:00`,
        })),
      },
      {
        onSuccess: ({ title }) => {
          toast.success(`${title} is open. Corps members can join now.`)
          void navigate('/app/classes')
        },
        onError: (error) => toast.error(error.message),
      },
    ),
  )

  return (
    <div className="max-w-3xl">
      <Link
        to="/app/classes"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> My classes
      </Link>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">New class</h1>

      <form
        noValidate
        onSubmit={save}
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Basics */}
        <div className="border-b border-ink/10 p-5 sm:p-7">
          <h2 className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            Basics
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <TextInput
                label="Name of the class"
                placeholder="Fashion design for beginners"
                error={errors.title?.message}
                {...register('title')}
              />
            </div>

            <div>
              <SelectInput
                label="Skill"
                options={(skills.data ?? []).map(({ id, name }) => ({
                  value: id === null ? OTHER_SKILL : String(id),
                  label: name,
                }))}
                placeholder={skills.isPending ? 'Loading…' : 'Choose a skill'}
                error={errors.skill?.message}
                {...register('skill')}
              />
              {skills.isError && <ListError onRetry={() => void skills.refetch()} />}
            </div>

            <TextInput
              label="How many people can you take?"
              type="number"
              inputMode="numeric"
              min={1}
              max={200}
              error={errors.capacity?.message}
              {...register('capacity')}
            />

            <div className="sm:col-span-2">
              <TextInput
                label="Address of the class"
                placeholder="12 Allen Avenue, Ikeja"
                error={errors.venue?.message}
                {...register('venue')}
              />
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="border-b border-ink/10 p-5 sm:p-7">
          <h2 className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            Runs between
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput
              label="First day"
              type="date"
              min={today()}
              error={errors.startDate?.message}
              {...register('startDate')}
            />
            <TextInput
              label="Last day"
              type="date"
              min={today()}
              error={errors.endDate?.message}
              {...register('endDate')}
            />
          </div>
        </div>

        {/* Weekly times */}
        <div className="p-5 sm:p-7">
          <h2 className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
            <span aria-hidden className="h-px w-4 bg-primary/30" />
            Every week on
          </h2>

          <fieldset>
            <legend className="sr-only">Weekly times</legend>

            <ul className="space-y-4">
              {times.fields.map((field, index) => (
                <li
                  key={field.id}
                  className="grid grid-cols-2 items-start gap-3 rounded-xl border border-ink/10 bg-ink/2 p-4 sm:grid-cols-[1fr_9rem_9rem_auto]"
                >
                  <div className="col-span-2 sm:col-span-1">
                    <SelectInput
                      label="Day"
                      options={WEEKDAYS.map((day) => ({ value: day, label: day }))}
                      {...register(`times.${index}.day`)}
                    />
                  </div>
                  <TextInput
                    label="Starts"
                    type="time"
                    error={errors.times?.[index]?.startsAt?.message}
                    {...register(`times.${index}.startsAt`)}
                  />
                  <TextInput
                    label="Ends"
                    type="time"
                    error={errors.times?.[index]?.endsAt?.message}
                    {...register(`times.${index}.endsAt`)}
                  />
                  {times.fields.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove time ${index + 1}`}
                      onClick={() => times.remove(index)}
                      className="col-span-2 inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none sm:col-span-1 sm:mt-7 sm:justify-start sm:px-2"
                    >
                      <Trash2 size={14} aria-hidden />
                      Remove
                    </button>
                  ) : (
                    <span className="hidden sm:block" aria-hidden />
                  )}
                </li>
              ))}
            </ul>

            {times.fields.length < MAX_TIMES && (
              <button
                type="button"
                onClick={() => times.append({ day: 'Wednesday', startsAt: '10:00', endsAt: '12:00' })}
                className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <Plus size={16} aria-hidden /> Add another day
              </button>
            )}
          </fieldset>
        </div>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 border-t border-ink/10 p-5 sm:flex-row sm:items-center sm:justify-end sm:p-7">
          <Link
            to="/app/classes"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createClass.isPending}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-80"
          >
            {createClass.isPending ? 'Creating the class…' : 'Create class'}
          </button>
        </div>
      </form>
    </div>
  )
}