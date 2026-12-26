import { useState } from 'react'
import { ChevronLeft, ChevronRight, Inbox, Plus, Search, UserRound } from 'lucide-react'
import { LoadError, LoadingRows } from '../../components/Feedback'

import { useAuth } from '../auth/authContext'
import { useProfile } from '../auth/useProfile'

import { AddStaffDialog } from './AddStaffDialog'
import { StaffActionDialog } from './StaffActionDialog'
import { useStaff, type StaffAction, type StaffMember, type StaffRole } from './staffApi'
import { useStates } from '../lookup/lookup'
import { useDebounced } from '../../lib/usedebounced'

const TABS: { role: StaffRole; label: string; addLabel: string }[] = [
  { role: 'NyscState', label: 'State coordinators', addLabel: 'Add coordinator' },
  { role: 'NyscLgi', label: 'LGIs', addLabel: 'Add LGI' },
  { role: 'Security', label: 'Security officers', addLabel: 'Add security officer' },
]

export function StaffPage() {
  const { session } = useAuth()
  const { data: profile } = useProfile()
  const states = useStates()
  const isHq = session?.role === 'NyscNationalHQ'

  // A coordinator cannot add other coordinators.
  const tabs = isHq ? TABS : TABS.filter((item) => item.role !== 'NyscState')

  const [role, setRole] = useState<StaffRole>(isHq ? 'NyscState' : 'NyscLgi')
  const [typed, setTyped] = useState('')
  const [page, setPage] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [selected, setSelected] = useState<{ person: StaffMember; action: StaffAction } | null>(null)

  const search = useDebounced(typed.trim())
  const staff = useStaff({ role, search, page })
  const tab = tabs.find((item) => item.role === role) ?? tabs[0] ?? TABS[1]

  // A coordinator can only add people in their own state.
  const ownState = states.data?.find(({ name }) => name === profile?.state)
  const canAdd = isHq || ownState !== undefined

  function handleActionDone() {
    // If we deleted the last person on this page, go back one page.
    if (selected?.action === 'delete' && staff.data?.items.length === 1 && page > 1) {
      setPage(page - 1)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Staff</h1>
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => setIsAdding(true)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} aria-hidden /> {tab.addLabel}
        </button>
      </div>

      <section
        aria-label={tab.label}
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div
          role="group"
          aria-label="Show"
          className="flex overflow-x-auto border-b border-ink/10"
        >
          {tabs.map((item) => {
            const isActive = item.role === role
            return (
              <button
                key={item.role}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setRole(item.role)
                  setPage(1)
                }}
                className={`relative min-h-13 shrink-0 cursor-pointer px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive ? 'text-primary' : 'text-ink/60 hover:text-ink'
                }`}
              >
                {item.label}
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
              aria-label="Search by name or email"
              placeholder="Search by name or email"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink outline-none transition-colors placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>
        </div>

        {staff.isPending && <LoadingRows />}

        {staff.isError && (
          <div className="p-4">
            <LoadError message={staff.error.message} onRetry={() => void staff.refetch()} />
          </div>
        )}

        {staff.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search ? `Nobody matches “${search}”.` : 'Nobody here yet. Add the first person.'}
            </p>
          </div>
        )}

        {staff.data && staff.data.items.length > 0 && (
          <div className={`overflow-x-auto ${staff.isPlaceholderData ? 'opacity-50' : ''}`}>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-ink/[0.02] text-left text-xs font-semibold tracking-wider text-ink/55 uppercase">
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    {role === 'NyscLgi' ? 'LGA' : 'State'}
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Contact
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 sm:px-5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {staff.data.items.map((person) => {
                  const isActive = person.status === 'Active'
                  return (
                    <tr key={person.id} className="group transition-colors hover:bg-canvas">
                      <td className="px-4 py-3 font-semibold sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/60 group-hover:bg-primary/10 group-hover:text-primary">
                            <UserRound size={14} aria-hidden />
                          </span>
                          <span className="truncate">{person.fullName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink/70 sm:px-5">
                        {role === 'NyscLgi' ? person.lga : person.state}
                        {role === 'NyscLgi' && isHq && (
                          <span className="block text-xs text-ink/50">{person.state}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <span className="block truncate text-ink/70">{person.email}</span>
                        <span className="block text-xs text-ink/50">{person.phoneNumber}</span>
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${
                            isActive
                              ? 'bg-primary/10 text-primary ring-primary/20'
                              : 'bg-red-50 text-red-700 ring-red-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                        <button
                          type="button"
                          aria-label={`${isActive ? 'Suspend' : 'Reactivate'} ${person.fullName}`}
                          onClick={() =>
                            setSelected({ person, action: isActive ? 'suspend' : 'reactivate' })
                          }
                          className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                          {isActive ? 'Suspend' : 'Reactivate'}
                        </button>
                        {isHq && (
                          <button
                            type="button"
                            aria-label={`Delete ${person.fullName}`}
                            onClick={() => setSelected({ person, action: 'delete' })}
                            className="ml-1 inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {staff.data && staff.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {staff.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= staff.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {isAdding && (
        <AddStaffDialog
          role={role}
          fixedStateId={isHq ? undefined : String(ownState?.id)}
          onClose={() => setIsAdding(false)}
        />
      )}

      {selected && (
        <StaffActionDialog
          person={selected.person}
          action={selected.action}
          onDone={handleActionDone}
          onClose={() => setSelected(null)}
        />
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