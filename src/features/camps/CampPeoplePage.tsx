import { useState } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  History,

  LogOut,
  Search,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { toast } from 'sonner'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useAddNewPeople, useCampPeople, type CampPerson } from './campPeopleApi'
import { AllowBackDialog, HistoryDialog, UrgentLeaveDialog } from './CampPersonDialogs'
import { CampStatusLabel } from './CampStatusLabel'
import { formatMoment } from './campText'
import { useDebounced } from '../../lib/usedebounced'

const FILTERS = [
  { value: '', label: 'Everyone' },
  { value: 'InCamp', label: 'In camp' },
  { value: 'Out', label: 'Out' },
  { value: 'Late', label: 'Late to return' },
  { value: 'NotArrived', label: 'Not arrived' },
  { value: 'Left', label: 'Left for good' },
]

export function CampPeoplePage() {
  const { campId = '' } = useParams()
  const location = useLocation() as { state: { name?: string } | null }

  const [typed, setTyped] = useState('')
  const [show, setShow] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<{
    type: 'history' | 'urgent' | 'back'
    person: CampPerson
  } | null>(null)

  const search = useDebounced(typed.trim())
  const people = useCampPeople({ campId, search, show, page })
  const addNewPeople = useAddNewPeople()
  const closeDialog = () => setDialog(null)

  async function handleAddNew() {
    try {
      const { added } = await addNewPeople.mutateAsync(campId)
      toast.success(
        added === 0 ? 'Everyone is already on the list' : `${added} new added to the list`,
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <>
      <Link
        to="/app/camps"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All camps
      </Link>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {location.state?.name ?? 'People in camp'}
        </h1>
        <button
          type="button"
          disabled={addNewPeople.isPending}
          onClick={() => void handleAddNew()}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          {addNewPeople.isPending ? 'Checking…' : 'Check for new corps members'}
        </button>
      </div>

      <section
        aria-label="People"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div
          role="group"
          aria-label="Show"
          className="flex overflow-x-auto border-b border-ink/10"
        >
          {FILTERS.map(({ value, label }) => {
            const isActive = value === show
            const showCount =
              isActive && people.data && !people.isPlaceholderData
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setShow(value)
                  setPage(1)
                }}
                className={`relative min-h-13 shrink-0 cursor-pointer px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive ? 'text-primary' : 'text-ink/60 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {label}
                  {showCount && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                        isActive ? 'bg-primary/10 text-primary' : 'bg-ink/5 text-ink/60'
                      }`}
                    >
                      {people.data.totalCount}
                    </span>
                  )}
                </span>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div className="border-b border-ink/10 p-4">
          <div className="relative sm:max-w-sm">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
            />
            <input
              type="search"
              aria-label="Search by name or call-up number"
              placeholder="Search by name or call-up number"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink transition-colors outline-none placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>
        </div>

        {people.isPending && <LoadingRows />}

        {people.isError && !people.data && (
          <div className="p-4">
            <LoadError message={people.error.message} onRetry={() => void people.refetch()} />
          </div>
        )}

        {people.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <UserRound size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search
                ? `Nobody matches “${search}”.`
                : show === 'Late'
                  ? 'Good. Nobody is late.'
                  : 'Nobody here.'}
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
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Last movement
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap sm:px-5">
                    Return by
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    <span className="sr-only">Actions</span>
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
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            person.isLate
                              ? 'bg-red-50 text-red-700'
                              : 'bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary'
                          }`}
                        >
                          {person.fullName
                            .split(' ')
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate font-semibold">
                            {person.fullName}
                          </span>
                          <span className="block text-xs text-ink/55 tabular-nums">
                            {person.callUpNumber} · {person.gender}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <CampStatusLabel status={person.status} isLate={person.isLate} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink/70 sm:px-5">
                      {person.lastMovedAt
                        ? formatMoment(person.lastMovedAt)
                        : <span className="text-ink/40">None yet</span>}
                    </td>
                    <td
                      className={`px-4 py-3 whitespace-nowrap tabular-nums sm:px-5 ${
                        person.isLate
                          ? 'font-semibold text-red-600'
                          : 'text-ink/70'
                      }`}
                    >
                      {person.returnBy ? formatMoment(person.returnBy) : <span className="text-ink/40">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                      <div className="inline-flex items-center gap-1.5">
                        {person.status === 'InCamp' && (
                          <RowButton
                            icon={LogOut}
                            label="Urgent leave"
                            name={person.fullName}
                            tone="default"
                            onClick={() => setDialog({ type: 'urgent', person })}
                          />
                        )}
                        {person.status === 'Left' && (
                          <RowButton
                            icon={ShieldCheck}
                            label="Allow back"
                            name={person.fullName}
                            tone="default"
                            onClick={() => setDialog({ type: 'back', person })}
                          />
                        )}
                        <RowButton
                          icon={History}
                          label="History"
                          name={person.fullName}
                          tone="default"
                          onClick={() => setDialog({ type: 'history', person })}
                        />
                      </div>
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
      </section>

      {dialog?.type === 'history' && (
        <HistoryDialog person={dialog.person} onClose={closeDialog} />
      )}
      {dialog?.type === 'urgent' && (
        <UrgentLeaveDialog person={dialog.person} onClose={closeDialog} />
      )}
      {dialog?.type === 'back' && (
        <AllowBackDialog person={dialog.person} onClose={closeDialog} />
      )}
    </>
  )
}

function RowButton({
  icon: Icon,
  label,
  name,
  tone,
  onClick,
}: {
  icon: typeof LogOut
  label: string
  name: string
  tone: 'default' | 'danger'
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={`${label}, ${name}`}
      onClick={onClick}
      className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none sm:px-3 sm:text-sm ${
        tone === 'danger'
          ? 'text-red-600 hover:bg-red-50 focus-visible:ring-red-500'
          : 'text-ink/70 hover:bg-ink/5 hover:text-primary focus-visible:ring-primary'
      }`}
    >
      <Icon size={14} aria-hidden className="hidden sm:inline" />
      {label}
    </button>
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