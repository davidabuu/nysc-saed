import { ChevronLeft, ChevronRight, Eye, Inbox, UserRound, X } from 'lucide-react'
import { Link, Outlet, useParams, useSearchParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { daysAgo } from '../../lib/dates'
import { SendBatchBar } from './SendBatchBar'

import { useTrainers, type ApplicationStatus } from './trainersApi'
import { StatusLabel } from './Statuslabel'

const TABS: { label: string; status?: ApplicationStatus; empty: string }[] = [
  {
    label: 'To check',
    status: 'PendingStateReview',
    empty: 'You have checked everyone. New applications will show here.',
  },
  {
    label: 'Ready',
    status: 'ReadyForHq',
    empty: 'Nobody is ready yet. Trainers you accept will show here.',
  },
  { label: 'Sent to HQ', status: 'SentToHq', empty: 'Nobody is waiting for HQ.' },
  { label: 'Approved', status: 'Approved', empty: 'HQ has not approved anyone yet.' },
  { label: 'Rejected', status: 'Rejected', empty: 'Nobody has been rejected.' },
  { label: 'All', empty: 'No trainers have registered yet.' },
]

// Brings the opened file into view, because the table can be long.
const scrollToFile = (file: HTMLElement | null) => file?.scrollIntoView({ block: 'start' })

export function ReviewPage() {
  const { trainerId } = useParams()
  const [params, setParams] = useSearchParams()

  const tab = TABS.find(({ label }) => label === params.get('show')) ?? TABS[0]
  const page = Number(params.get('page')) || 1
  const trainers = useTrainers({ status: tab.status, page })

  function goToPage(nextPage: number) {
    setParams((previous) => {
      previous.set('page', String(nextPage))
      return previous
    })
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Review trainers</h1>

      <SendBatchBar />

      <section
        aria-label="Trainers"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex overflow-x-auto border-b border-ink/10">
          {TABS.map(({ label }) => {
            const isActive = label === tab.label
            const showCount = isActive && trainers.data && !trainers.isPlaceholderData
            return (
              <button
                key={label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setParams({ show: label })}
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
                      {trainers.data.totalCount}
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
            <p className="text-sm text-ink/70">{tab.empty}</p>
          </div>
        )}

        {/* Table */}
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
                  <th scope="col" className="px-4 py-3 whitespace-nowrap sm:px-5">
                    Applied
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
                      <td className="px-4 py-3 whitespace-nowrap text-ink/50 sm:px-5">
                        {daysAgo(trainer.registeredAt)}
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <StatusLabel status={trainer.status} />
                      </td>
                      <td className="px-4 py-3 text-right sm:px-5">
                        <Link
                          to={{ pathname: `/app/review/${trainer.id}`, search: params.toString() }}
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

        {/* Pages */}
        {trainers.data && trainers.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {trainers.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= trainers.data.totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {/* The open file, below the table */}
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
              to={{ pathname: '/app/review', search: params.toString() }}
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