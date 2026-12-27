import { useState } from 'react'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useDebounced } from '../../lib/usedebounced'
import { useAuth } from '../auth/authContext'
import { useStates } from '../lookup/lookup'
import { useAgents, type AgentStatus } from './agentsApi'
import { AgentStatusLabel } from './AgentStatusLabel'

const TABS: { status: AgentStatus; label: string; empty: string }[] = [
  { status: 'Pending', label: 'Waiting', empty: 'No agent is waiting for you.' },
  { status: 'Approved', label: 'Approved', empty: 'No agent has been approved yet.' },
  { status: 'Rejected', label: 'Rejected', empty: 'No agent has been rejected.' },
]

export function AgentsPage() {
  const { session } = useAuth()
  const states = useStates()
  const isHq = session?.role === 'NyscNationalHQ'
  const isLgi = session?.role === 'NyscLgi'

  const [tab, setTab] = useState(isLgi ? TABS[1] : TABS[0])
  const [typed, setTyped] = useState('')
  const [stateId, setStateId] = useState('')
  const [page, setPage] = useState(1)

  const search = useDebounced(typed.trim())
  const agents = useAgents({ search, status: tab.status, stateId, page })

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Housing agents
      </h1>

      <section
        aria-label="Housing agents"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        {!isLgi && (
          <div
            role="group"
            aria-label="Show"
            className="flex overflow-x-auto border-b border-ink/10"
          >
            {TABS.map((item) => {
              const isActive = item === tab
              const showCount =
                isActive && agents.data && !agents.isPlaceholderData
              return (
                <button
                  key={item.status}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setTab(item)
                    setPage(1)
                  }}
                  className={`relative min-h-13 shrink-0 cursor-pointer px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                    isActive ? 'text-primary' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item.label}
                    {showCount && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'bg-ink/5 text-ink/60'
                        }`}
                      >
                        {agents.data.totalCount}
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
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-ink/10 p-4">
          <div className="relative w-full sm:w-96">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
            />
            <input
              type="search"
              aria-label="Search by name, business or reference"
              placeholder="Search by name, business or reference"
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
              value={stateId}
              onChange={(event) => {
                setStateId(event.target.value)
                setPage(1)
              }}
              className={`${control} w-full sm:w-48`}
            >
              <option value="">All states</option>
              {states.data?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>

        {agents.isPending && <LoadingRows />}

        {agents.isError && (
          <div className="p-4">
            <LoadError message={agents.error.message} onRetry={() => void agents.refetch()} />
          </div>
        )}

        {agents.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search ? `Nobody matches “${search}”.` : tab.empty}
            </p>
          </div>
        )}

        {agents.data && agents.data.items.length > 0 && (
          <div
            className={`overflow-x-auto ${agents.isPlaceholderData ? 'opacity-50' : ''}`}
          >
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-ink/2 text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Agent
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Phone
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
                {agents.data.items.map((agent) => (
                  <tr
                    key={agent.id}
                    className="group transition-colors hover:bg-canvas"
                  >
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary">
                          {agent.businessName ? (
                            <Building2 size={14} aria-hidden />
                          ) : (
                            <UserRound size={14} aria-hidden />
                          )}
                        </span>
                        <div className="min-w-0">
                          <span className="block truncate font-semibold">
                            {agent.fullName}
                          </span>
                          <span className="block truncate text-xs text-ink/55">
                            {agent.businessName ?? agent.reference}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink/70 tabular-nums sm:px-5">
                      {agent.phoneNumber}
                    </td>
                    <td className="px-4 py-3 text-ink/70 sm:px-5">
                      {agent.lga}
                      {isHq && (
                        <span className="block text-xs text-ink/50">
                          {agent.state}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 sm:px-5">
                      <AgentStatusLabel agent={agent} />
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <Link
                        to={`/app/agents/${agent.id}`}
                        aria-label={`Open ${agent.fullName}`}
                        className="inline-flex min-h-9 items-center rounded-lg border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {agents.data && agents.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {agents.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= agents.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>
    </>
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