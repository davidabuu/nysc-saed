import { useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Phone,
  Search,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'

import { useAuth } from '../auth/authContext'
import { useProfile } from '../auth/useProfile'

import { useAdminHouses, useRemoveHouse, type AdminHouse } from './housesApi'
import { formatNaira, HOUSE_TYPES, pictureUrl } from './houseText'
import { useDebounced } from '../../lib/usedebounced'
import { useLgas, useStates } from '../lookup/lookup'

const NO_FILTERS = { stateId: '', lgaId: '', status: '' }

export function AdminHousesPage() {
  const { session } = useAuth()
  const { data: profile } = useProfile()
  const states = useStates()
  const isHq = session?.role === 'NyscNationalHQ'
  const canRemove = isHq || session?.role === 'NyscState'
  const ownState = states.data?.find(({ name }) => name === profile?.state)

  const [typed, setTyped] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)
  const [toRemove, setToRemove] = useState<AdminHouse | null>(null)

  const lgas = useLgas(isHq ? filters.stateId : String(ownState?.id ?? ''))
  const search = useDebounced(typed.trim())
  const houses = useAdminHouses({ ...filters, search, page })
  const stateName = (stateId: number) =>
    states.data?.find(({ id }) => id === stateId)?.name

  function changeFilter(changes: Partial<typeof NO_FILTERS>) {
    setFilters((previous) => ({ ...previous, ...changes }))
    setPage(1)
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Houses</h1>

      <section
        aria-label="Houses"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink/10 p-4">
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
            />
            <input
              type="search"
              aria-label="Search by area"
              placeholder="Search by area"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink transition-colors outline-none placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>

          {isHq && (
            <select
              aria-label="State"
              value={filters.stateId}
              onChange={(event) =>
                changeFilter({ stateId: event.target.value, lgaId: '' })
              }
              className={`${control} w-full sm:w-44`}
            >
              <option value="">All states</option>
              {states.data?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="LGA"
            value={filters.lgaId}
            disabled={!lgas.data?.length}
            onChange={(event) => changeFilter({ lgaId: event.target.value })}
            className={`${control} w-full disabled:cursor-not-allowed disabled:bg-ink/3 disabled:text-ink/40 sm:w-44`}
          >
            <option value="">All LGAs</option>
            {lgas.data?.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Status"
            value={filters.status}
            onChange={(event) => changeFilter({ status: event.target.value })}
            className={`${control} w-full sm:w-48`}
          >
            <option value="">All houses</option>
            <option value="Listed">On the list</option>
            <option value="RemovedByNysc">Removed by NYSC</option>
          </select>
        </div>

        {houses.isPending && <LoadingRows />}

        {houses.isError && (
          <div className="p-4">
            <LoadError
              message={houses.error.message}
              onRetry={() => void houses.refetch()}
            />
          </div>
        )}

        {houses.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Home size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search || Object.values(filters).some(Boolean)
                ? 'No house matches.'
                : 'No agent has added a house yet.'}
            </p>
          </div>
        )}

        <ul
          className={`divide-y divide-ink/10 ${houses.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {houses.data?.items.map((house) => {
            const isRemoved = house.status === 'RemovedByNysc'
            const hasAgent = Boolean(house.agentName)
            return (
              <li
                key={house.id}
                className="grid gap-x-6 gap-y-4 p-5 transition-colors hover:bg-canvas/60 sm:grid-cols-[9rem_1fr_auto] sm:p-6"
              >
                {/* Thumbnail */}
                <a
                  href={pictureUrl(house.id)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open the picture"
                  className="relative block overflow-hidden rounded-lg bg-ink/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <img
                    src={pictureUrl(house.id)}
                    alt=""
                    loading="lazy"
                    className="aspect-4/3 w-full object-cover"
                  />
                </a>

                {/* Main info */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h2 className="font-display text-lg font-semibold tracking-tight">
                      {HOUSE_TYPES[house.type]} in {house.area}
                    </h2>
                    {isRemoved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-red-700 ring-1 ring-red-200 ring-inset">
                        Removed by NYSC
                      </span>
                    )}
                  </div>

                  <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
                    <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
                    {house.lga}
                    {isHq && stateName(house.stateId) && `, ${stateName(house.stateId)}`}
                  </p>

                  <p className="mt-1.5 text-sm font-semibold text-ink">
                    {formatNaira(house.pricePerYear)}
                    <span className="font-normal text-ink/55"> a year</span>
                  </p>

                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/70">
                    {house.description}
                  </p>

                  {isRemoved && (
                    <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
                      <AlertTriangle
                        size={14}
                        aria-hidden
                        className="mt-0.5 shrink-0 text-red-600"
                      />
                      <p className="text-sm text-red-800">
                        <strong className="font-semibold">Removed:</strong>{' '}
                        {house.removalReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Agent + action */}
                <div className="flex flex-col items-start gap-2 sm:w-52 sm:items-end sm:text-right">
                  {hasAgent ? (
                    <>
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink sm:justify-end">
                        <UserRound
                          size={14}
                          aria-hidden
                          className="shrink-0 text-ink/40"
                        />
                        {house.agentName}
                      </p>
                      <p className="flex items-center gap-1.5 text-sm text-ink/60 tabular-nums sm:justify-end">
                        <Phone
                          size={14}
                          aria-hidden
                          className="shrink-0 text-ink/40"
                        />
                        {house.agentPhone}
                      </p>
                    </>
                  ) : (
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 ring-inset">
                      <AlertTriangle size={11} aria-hidden />
                      Suspended agent · Hidden
                    </p>
                  )}

                  {canRemove && house.status === 'Listed' && (
                    <button
                      type="button"
                      aria-label={`Remove ${HOUSE_TYPES[house.type]} in ${house.area}`}
                      onClick={() => setToRemove(house)}
                      className="mt-1 inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        {houses.data && houses.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {houses.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= houses.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {toRemove && (
        <RemoveDialog house={toRemove} onClose={() => setToRemove(null)} />
      )}
    </>
  )
}

function RemoveDialog({
  house,
  onClose,
}: {
  house: AdminHouse
  onClose: () => void
}) {
  const removeHouse = useRemoveHouse()
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const isTooShort = reason.trim().length < 10

  async function handleRemove() {
    if (isTooShort) {
      setShowError(true)
      return
    }
    try {
      await removeHouse.mutateAsync({ houseId: house.id, reason: reason.trim() })
      toast.success('The house was removed')
      onClose()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <Dialog title="Remove this house?" onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-800">
              Corps members will not see it any more, and it cannot be put back.
              The agent will read your reason.
            </p>
          </div>

          <div className="mt-5">
            <TextAreaInput
              name="removeReason"
              label="Why?"
              rows={4}
              maxLength={500}
              placeholder="Explain briefly why this house is being removed."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              error={
                showError && isTooShort ? 'Write at least 10 letters.' : undefined
              }
            />
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Keep it
            </button>
            <button
              type="button"
              disabled={removeHouse.isPending}
              onClick={() => void handleRemove()}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {removeHouse.isPending ? 'Removing…' : 'Remove'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}

const control =
  'h-11 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink transition-colors outline-none focus:border-primary focus:ring-3 focus:ring-primary/25'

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