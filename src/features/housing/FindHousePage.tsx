import { useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Search,
} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'

import { useProfile } from '../auth/useProfile'

import { useHouses, type House } from './housesApi'
import { formatNaira, HOUSE_TYPES, pictureUrl } from './houseText'
import { useLgas, useStates } from '../lookup/lookup'
import { useDebounced } from '../../lib/usedebounced'

const PRICES = [150_000, 300_000, 500_000, 1_000_000]
const NO_FILTERS = { type: '', lgaId: '', maxPrice: '' }

export function FindHousePage() {
  const { data: profile } = useProfile()
  const states = useStates()
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const lgas = useLgas(String(ownState?.id ?? ''))

  const [typed, setTyped] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [page, setPage] = useState(1)

  const search = useDebounced(typed.trim())
  const houses = useHouses({ ...filters, search, page })
  const isFiltering = search !== '' || Object.values(filters).some(Boolean)

  function changeFilter(changes: Partial<typeof NO_FILTERS>) {
    setFilters((previous) => ({ ...previous, ...changes }))
    setPage(1)
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Find a house{profile?.state && ` in ${profile.state}`}
      </h1>

      {/* Safety callout */}
      <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
        <AlertTriangle
          size={18}
          aria-hidden
          className="mt-0.5 shrink-0 text-amber-700"
        />
        <p className="text-sm text-amber-900">
          NYSC checked these agents, but not every house.{' '}
          <strong className="font-semibold">Never pay before you visit.</strong>
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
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
          aria-label="Type"
          value={filters.type}
          onChange={(event) => changeFilter({ type: event.target.value })}
          className={`${control} w-full sm:w-44`}
        >
          <option value="">Any type</option>
          {Object.entries(HOUSE_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          aria-label="Highest price"
          value={filters.maxPrice}
          onChange={(event) => changeFilter({ maxPrice: event.target.value })}
          className={`${control} w-full sm:w-52`}
        >
          <option value="">Any price</option>
          {PRICES.map((price) => (
            <option key={price} value={price}>
              Up to {formatNaira(price)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {houses.isPending && <LoadingRows count={3} />}

        {houses.isError && (
          <LoadError message={houses.error.message} onRetry={() => void houses.refetch()} />
        )}

        {houses.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-ink/10 bg-white px-6 py-10 text-center shadow-sm shadow-ink/5">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Home size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {isFiltering
                ? 'No house matches. Try another area or a higher price.'
                : 'No agent has added a house in your state yet. Please check again later.'}
            </p>
          </div>
        )}

        <ul
          className={`grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 ${
            houses.isPlaceholderData ? 'opacity-50' : ''
          }`}
        >
          {houses.data?.items.map((house) => (
            <HouseCard key={house.id} house={house} />
          ))}
        </ul>

        {houses.data && houses.data.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-ink/10 py-2">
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
      </div>
    </>
  )
}

function HouseCard({ house }: { house: House }) {
  return (
    <li>
      <Link
        to={`/app/houses/${house.id}`}
        className="group block overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        {/* Image */}
        <div className="relative aspect-4/3 overflow-hidden bg-ink/10">
          <img
            src={pictureUrl(house.id)}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </div>

        {/* Body */}
        <div className="p-4">
          <p className="flex items-baseline gap-1.5">
            <span className="font-display text-xl font-semibold tracking-tight transition-colors group-hover:text-primary">
              {formatNaira(house.pricePerYear)}
            </span>
            <span className="text-sm text-ink/55">a year</span>
          </p>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-ink/80">
            <Home size={14} aria-hidden className="shrink-0 text-ink/40" />
            <span className="truncate">
              {HOUSE_TYPES[house.type]} in {house.area}
            </span>
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/55">
            <MapPin size={12} aria-hidden className="shrink-0 text-ink/40" />
            {house.lga}
          </p>
        </div>
      </Link>
    </li>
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