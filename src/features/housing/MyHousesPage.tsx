import { useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { formatNaira, HOUSE_TYPES, pictureUrl } from './houseText'
import { useDeleteHouse, useMyHouses, type MyHouse } from './myHousesApi'

export function MyHousesPage() {
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<MyHouse | null>(null)
  const houses = useMyHouses(page)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">My houses</h1>
        <Link
          to="/app/my-houses/new"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Plus size={16} aria-hidden /> Add a house
        </Link>
      </div>

      <section
        aria-label="My houses"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {houses.isPending && <LoadingRows count={3} />}

        {houses.isError && (
          <div className="p-4">
            <LoadError message={houses.error.message} onRetry={() => void houses.refetch()} />
          </div>
        )}

        {houses.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/5">
              <Home size={22} aria-hidden className="text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">
                You have not added a house yet.
              </p>
              <p className="mt-1 text-sm text-ink/65">
                When you add one, corps members in your state can see it and call
                you.
              </p>
            </div>
            <Link
              to="/app/my-houses/new"
              className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <Plus size={14} aria-hidden /> Add your first house
            </Link>
          </div>
        )}

        <ul
          className={`divide-y divide-ink/10 ${houses.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {houses.data?.items.map((house) => (
            <HouseRow key={house.id} house={house} onDelete={() => setToDelete(house)} />
          ))}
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

      {toDelete && <DeleteDialog house={toDelete} onClose={() => setToDelete(null)} />}
    </>
  )
}

function HouseRow({ house, onDelete }: { house: MyHouse; onDelete: () => void }) {
  const isRemoved = house.status === 'RemovedByNysc'

  return (
    <li className="grid gap-5 p-5 transition-colors hover:bg-canvas/60 sm:grid-cols-[14rem_1fr] sm:p-6">
      <div className="relative overflow-hidden rounded-lg bg-canvas">
        <img
          src={pictureUrl(house.id)}
          alt={`${HOUSE_TYPES[house.type]} in ${house.area}`}
          loading="lazy"
          className="aspect-4/3 w-full object-cover"
        />
        {isRemoved && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
            Removed by NYSC
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col items-start">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {formatNaira(house.pricePerYear)}
          </h2>
          <span className="text-sm text-ink/55">a year</span>
        </div>

        <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink/80">
          <MapPin size={14} aria-hidden className="shrink-0 text-ink/40" />
          {HOUSE_TYPES[house.type]} in {house.area}, {house.lga}
        </p>

        <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/70">
          {house.description}
        </p>

        {isRemoved && (
          <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle
              size={16}
              aria-hidden
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-800">
              <strong className="font-semibold">NYSC removed this house.</strong>{' '}
              {house.removalReason}
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center gap-1">
          <button
            type="button"
            aria-label={`Delete ${HOUSE_TYPES[house.type]} in ${house.area}`}
            onClick={onDelete}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
          >
            <Trash2 size={14} aria-hidden />
            Delete
          </button>
        </div>
      </div>
    </li>
  )
}

function DeleteDialog({ house, onClose }: { house: MyHouse; onClose: () => void }) {
  const deleteHouse = useDeleteHouse()

  async function handleDelete() {
    try {
      await deleteHouse.mutateAsync(house.id)
      toast.success('The house was deleted')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
    onClose()
  }

  return (
    <Dialog title="Delete this house?" onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-800">
              Corps members will not see{' '}
              <strong className="font-semibold">{house.area}</strong> any more. Do
              this when the house is taken.
            </p>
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
              disabled={deleteHouse.isPending}
              onClick={() => void handleDelete()}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {deleteHouse.isPending ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </>
      )}
    </Dialog>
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