import { ArrowLeft, ChevronLeft, ChevronRight, Eye, Inbox, UserRound, X } from 'lucide-react'
import { Link, Outlet, useParams, useSearchParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { ApproveBar } from './ApproveBar'

import { useTrainers } from './trainersApi'
import { StatusLabel } from './Statuslabel'

const scrollToFile = (file: HTMLElement | null) => file?.scrollIntoView({ block: 'start' })

export function BatchPage() {
  const { batchId = '', trainerId } = useParams()
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page')) || 1

  const trainers = useTrainers({ batchId, page })
  const waiting = useTrainers({ batchId, status: 'SentToHq' })
  const waitingCount = waiting.data?.totalCount ?? 0

  return (
    <>
      <Link
        to="/app/batches"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All batches
      </Link>

      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        {trainers.data?.items[0]?.state}
      </h1>

      {waitingCount > 0 && <ApproveBar batchId={batchId} count={waitingCount} />}

      <section
        aria-label="Trainers in this batch"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {trainers.isPending && <LoadingRows />}

        {trainers.isError && (
          <div className="p-4">
            <LoadError message={trainers.error.message} onRetry={() => void trainers.refetch()} />
          </div>
        )}

        {trainers.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">There are no trainers in this batch.</p>
          </div>
        )}

        {trainers.data && trainers.data.items.length > 0 && (
          <div className={`overflow-x-auto ${trainers.isPlaceholderData ? 'opacity-50' : ''}`}>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-ink/2 text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Trainer
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    LGA
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {trainers.data.items.map((trainer) => {
                  const isOpen = trainer.id === trainerId
                  return (
                    <tr
                      key={trainer.id}
                      className={`group transition-colors ${
                        isOpen ? 'bg-primary/6' : 'hover:bg-canvas'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                              isOpen
                                ? 'bg-primary text-white'
                                : 'bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary'
                            }`}
                          >
                            <UserRound size={14} aria-hidden />
                          </span>
                          <span className="truncate">{trainer.fullName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink/70 sm:px-5">{trainer.category}</td>
                      <td className="px-4 py-3 text-ink/70 sm:px-5">{trainer.lga}</td>
                      <td className="px-4 py-3 sm:px-5">
                        <StatusLabel status={trainer.status} />
                      </td>
                      <td className="px-4 py-3 text-right sm:px-5">
                        <Link
                          to={{
                            pathname: `/app/batches/${batchId}/${trainer.id}`,
                            search: params.toString(),
                          }}
                          aria-label={`View details of ${trainer.fullName}`}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                            isOpen
                              ? 'bg-primary text-white'
                              : 'border border-ink/15 text-ink hover:border-primary hover:bg-primary/4 hover:text-primary'
                          }`}
                        >
                          <Eye size={14} aria-hidden />
                          {isOpen ? 'Viewing' : 'View details'}
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {trainers.data && trainers.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setParams({ page: String(page - 1) })}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {trainers.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= trainers.data.totalPages}
              onClick={() => setParams({ page: String(page + 1) })}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {trainerId && (
        <section
          key={trainerId}
          ref={scrollToFile}
          aria-label="Trainer file"
          className="mt-8 scroll-mt-20 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5 lg:scroll-mt-6"
        >
          <div className="flex items-center justify-between border-b border-ink/10 py-2.5 pr-2 pl-5 sm:pl-7">
            <h2 className="font-display text-lg font-semibold">Trainer file</h2>
            <Link
              to={{ pathname: `/app/batches/${batchId}`, search: params.toString() }}
              aria-label="Close trainer file"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <X size={16} aria-hidden /> Close
            </Link>
          </div>
          <Outlet />
        </section>
      )}
    </>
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