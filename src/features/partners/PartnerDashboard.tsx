import { useState } from 'react'
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  Inbox,
  MapPin,

} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'

import {
  useOverview,
  useTrainedPeople,
  type SkillTotal,
} from './partnerViewApi'
import { useStates } from '../lookup/lookup'

export function PartnerDashboard() {
  const states = useStates()
  const [stateId, setStateId] = useState('')
  const [skill, setSkill] = useState('')
  const [passedOnly, setPassedOnly] = useState(false)
  const [page, setPage] = useState(1)

  const overview = useOverview(stateId)
  const people = useTrainedPeople({ skill, stateId, passedOnly, page })
  const stateName = (id: number) =>
    states.data?.find((state) => state.id === id)?.name

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Corps members in training
        </h1>
        <select
          aria-label="State"
          value={stateId}
          onChange={(event) => {
            setStateId(event.target.value)
            setPage(1)
          }}
          className="h-11 w-full rounded-lg border border-ink/15 bg-white px-3 text-sm font-medium text-ink transition-colors outline-none focus:border-primary focus:ring-3 focus:ring-primary/25 sm:w-56"
        >
          <option value="">All of Nigeria</option>
          {states.data?.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {overview.isPending && (
        <div className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          <LoadingRows count={3} />
        </div>
      )}
      {overview.isError && (
        <div className="mt-6">
          <LoadError
            message={overview.error.message}
            onRetry={() => void overview.refetch()}
          />
        </div>
      )}

      {overview.data && (
        <section
          aria-label="Totals"
          className={`mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5 ${
            overview.isPlaceholderData ? 'opacity-50' : ''
          }`}
        >
          {/* Totals */}
          <div className="grid gap-6 border-b border-ink/10 p-5 sm:grid-cols-2 sm:p-6">
            <Total
              value={overview.data.passed}
              label="passed and have a certificate"
              icon={Award}
              tone="primary"
            />
            <Total
              value={overview.data.learning}
              label="learning now"
              icon={BookOpen}
              tone="amber"
            />
          </div>

          {/* Skills */}
          <div className="p-5 sm:p-6">
            {overview.data.skills.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-ink/5">
                  <GraduationCap size={18} aria-hidden className="text-ink/50" />
                </div>
                <p className="text-sm text-ink/70">
                  Nobody is in training here yet. Choose another state.
                </p>
              </div>
            ) : (
              <Skills
                skills={overview.data.skills}
                chosen={skill}
                onChoose={(name) => {
                  setSkill(name === skill ? '' : name)
                  setPage(1)
                }}
              />
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="people" className="mt-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="people" className="font-display text-2xl font-semibold tracking-tight">
              {skill || 'All skills'}
              {people.data && !people.isPlaceholderData && (
                <span className="ml-2 text-base font-medium text-ink/50 tabular-nums">
                  ({people.data.totalCount})
                </span>
              )}
            </h2>
            <p className="mt-1 text-sm text-ink/60">
              These people agreed to let partners see their details.
            </p>
          </div>

          <label className="group flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm font-medium text-ink/80 transition-colors hover:border-primary/40 hover:bg-primary/3">
            <span className="relative flex size-5 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={passedOnly}
                onChange={(event) => {
                  setPassedOnly(event.target.checked)
                  setPage(1)
                }}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="flex size-5 items-center justify-center rounded-md border-2 border-ink/25 bg-white transition-all peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2 group-hover:border-primary/60"
              >
                <CheckCircle2
                  size={12}
                  aria-hidden
                  className="text-white opacity-0 transition-opacity peer-checked:opacity-100"
                />
              </span>
            </span>
            Only those who passed
          </label>
        </div>

        {/* Table card */}
        <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          {people.isPending && <LoadingRows />}

          {people.isError && (
            <div className="p-4">
              <LoadError
                message={people.error.message}
                onRetry={() => void people.refetch()}
              />
            </div>
          )}

          {people.data?.items.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
                <Inbox size={20} aria-hidden className="text-ink/50" />
              </div>
              <p className="text-sm text-ink/70">
                Nobody here has agreed to share their details yet.
              </p>
            </div>
          )}

          {people.data && people.data.items.length > 0 && (
            <div
              className={`overflow-x-auto ${people.isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-ink/2 text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Name
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Skill
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-5">
                      Place
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap sm:px-5">
                      Attendance
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap sm:px-5">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {people.data.items.map((person) => (
                    <tr
                      key={person.id}
                      className="group transition-colors hover:bg-canvas"
                    >
                      <td className="px-4 py-3 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary">
                            {person.fullName
                              .split(' ')
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </span>
                          <span className="truncate font-semibold">
                            {person.fullName}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 sm:px-5">
                        <span className="block font-medium text-ink/85">
                          {person.skill}
                        </span>
                        <span className="block text-xs text-ink/55">
                          {person.classTitle}, with {person.trainer}
                        </span>
                      </td>

                      <td className="px-4 py-3 sm:px-5">
                        <span className="flex items-center gap-1.5 text-ink/70">
                          <MapPin
                            size={12}
                            aria-hidden
                            className="shrink-0 text-ink/40"
                          />
                          {person.lga}
                        </span>
                        <span className="mt-0.5 block pl-4.5 text-xs text-ink/50">
                          {stateName(person.stateId)}
                        </span>
                      </td>

                      <td className="px-4 py-3 sm:px-5">
                        {person.percent === null ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/50">
                            <Clock size={12} aria-hidden />
                            Not started
                          </span>
                        ) : (
                          <span className="font-display text-base font-semibold tabular-nums text-ink">
                            {person.percent}%
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                        {person.certificateNumber ? (
                          <Link
                            to={`/certificate/${person.certificateNumber}`}
                            target="_blank"
                            aria-label={`Open certificate for ${person.fullName}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink/15 px-3 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                          >
                            <Award size={14} aria-hidden />
                            Open certificate
                            <ExternalLink
                              size={12}
                              aria-hidden
                              className="opacity-70"
                            />
                          </Link>
                        ) : (
                          <span className="text-xs text-ink/55">Learning now</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {people.data && people.data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
              <PageButton
                icon="left"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </PageButton>
              <span className="text-sm text-ink/60 tabular-nums">
                {page} of {people.data.totalPages}
              </span>
              <PageButton
                icon="right"
                disabled={page >= people.data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </PageButton>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function Total({
  value,
  label,
  icon: Icon,
  tone,
}: {
  value: number
  label: string
  icon: typeof Award
  tone: 'primary' | 'amber'
}) {
  const toneClass =
    tone === 'primary'
      ? 'bg-primary/10 text-primary'
      : 'bg-amber-50 text-amber-700'

  return (
    <div className="flex items-start gap-3">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${toneClass}`}
      >
        <Icon size={18} aria-hidden />
      </span>
      <div>
        <p className="font-display text-4xl font-semibold tracking-tight tabular-nums">
          {value.toLocaleString('en-NG')}
        </p>
        <p className="mt-1 text-sm text-ink/65">{label}</p>
      </div>
    </div>
  )
}

interface SkillsProps {
  skills: SkillTotal[]
  chosen: string
  onChoose: (skill: string) => void
}

/** Green is passed and amber is learning, the same as the totals above. */
function Skills({ skills, chosen, onChoose }: SkillsProps) {
  const largest = Math.max(
    1,
    ...skills.map(({ learning, passed }) => learning + passed),
  )

  return (
    <div>
      <h3 className="text-xs font-semibold tracking-widest text-primary/70 uppercase">
        Choose a skill to see the people
      </h3>

      <ul className="mt-3 space-y-1">
        {skills.map(({ skill, learning, passed }) => {
          const isChosen = skill === chosen
          return (
            <li key={skill}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => onChoose(skill)}
                className={`grid w-full cursor-pointer items-center gap-x-5 gap-y-1.5 rounded-lg px-3 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:grid-cols-[13rem_1fr_13rem] ${
                  isChosen
                    ? 'bg-primary/6 ring-1 ring-primary/20'
                    : 'hover:bg-canvas'
                }`}
              >
                <span
                  className={`font-semibold ${
                    isChosen ? 'text-primary' : 'text-ink'
                  }`}
                >
                  {skill}
                </span>

                <span aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-ink/5">
                  <span
                    className="rounded-l-full bg-primary transition-all"
                    style={{ width: `${(passed / largest) * 100}%` }}
                  />
                  <span
                    className="rounded-r-full bg-amber-400 transition-all"
                    style={{ width: `${(learning / largest) * 100}%` }}
                  />
                </span>

                <span className="flex items-center gap-3 text-xs tabular-nums sm:justify-end">
                  <span className="inline-flex items-center gap-1 text-primary">
                    <span
                      aria-hidden
                      className="size-2 rounded-full bg-primary"
                    />
                    {passed.toLocaleString('en-NG')} passed
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <span
                      aria-hidden
                      className="size-2 rounded-full bg-amber-400"
                    />
                    {learning.toLocaleString('en-NG')} learning
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function PageButton({
  icon,
  disabled,
  onClick,
  children,
}: {
  icon: 'left' | 'right'
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-default disabled:text-ink/30 disabled:hover:bg-transparent"
    >
      {icon === 'left' && <ChevronLeft size={16} aria-hidden />}
      {children}
      {icon === 'right' && <ChevronRight size={16} aria-hidden />}
    </button>
  )
}