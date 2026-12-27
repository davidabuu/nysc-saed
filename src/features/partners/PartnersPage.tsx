import { useState } from 'react'
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
  Mail,
  Phone,
  Search,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { ReasonDialog } from '../../components/ReasonDialog'
import {
  usePartnerAction,
  usePartners,
  type Partner,
  type PartnerAction,
  type PartnerStatus,
} from './partnersApi'
import { useDebounced } from '../../lib/usedebounced'

const TABS: { status: PartnerStatus; label: string; empty: string }[] = [
  { status: 'Pending', label: 'Waiting', empty: 'No partner is waiting for you.' },
  { status: 'Approved', label: 'Approved', empty: 'No partner has been approved yet.' },
  { status: 'Rejected', label: 'Rejected', empty: 'No partner has been rejected.' },
]

export function PartnersPage() {
  const [tab, setTab] = useState(TABS[0])
  const [typed, setTyped] = useState('')
  const [page, setPage] = useState(1)
  const [toReject, setToReject] = useState<Partner | null>(null)

  const search = useDebounced(typed.trim())
  const partners = usePartners({ status: tab.status, search, page })
  const act = usePartnerAction()

  async function run(action: PartnerAction, message: string) {
    try {
      await act.mutateAsync(action)
      toast.success(message)
      return true
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
      return false
    }
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Partners</h1>

      <section
        aria-label="Partners"
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex overflow-x-auto border-b border-ink/10">
          {TABS.map((item) => {
            const isActive = item === tab
            const showCount =
              isActive && partners.data && !partners.isPlaceholderData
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
                        isActive ? 'bg-primary/10 text-primary' : 'bg-ink/5 text-ink/60'
                      }`}
                    >
                      {partners.data.totalCount}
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
              aria-label="Search by organisation or person"
              placeholder="Search by organisation or person"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-ink/15 bg-white pr-3 pl-9 text-sm text-ink transition-colors outline-none placeholder:text-ink/50 focus:border-primary focus:ring-3 focus:ring-primary/25"
            />
          </div>
        </div>

        {partners.isPending && <LoadingRows count={3} />}

        {partners.isError && (
          <div className="p-4">
            <LoadError
              message={partners.error.message}
              onRetry={() => void partners.refetch()}
            />
          </div>
        )}

        {partners.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">
              {search ? `Nobody matches “${search}”.` : tab.empty}
            </p>
          </div>
        )}

        <ul
          className={`divide-y divide-ink/10 ${partners.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {partners.data?.items.map((partner) => (
            <PartnerRow
              key={partner.id}
              partner={partner}
              isBusy={act.isPending}
              onApprove={() =>
                void run(
                  { type: 'approve', partner },
                  `${partner.organisationName} can log in now`,
                )
              }
              onReject={() => setToReject(partner)}
              onToggleSuspend={() => {
                const isSuspended = partner.accountStatus === 'Suspended'
                void run(
                  {
                    type: isSuspended ? 'reactivate' : 'suspend',
                    partner,
                  },
                  `${partner.organisationName} was ${
                    isSuspended ? 'reactivated' : 'suspended'
                  }`,
                )
              }}
            />
          ))}
        </ul>

        {partners.data && partners.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {partners.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= partners.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {toReject && (
        <ReasonDialog
          title={`Reject ${toReject.organisationName}?`}
          text="They will read your reason when they try to log in."
          actionLabel="Reject"
          isBusy={act.isPending}
          onConfirm={(reason) =>
            run(
              { type: 'reject', partner: toReject, reason },
              `${toReject.organisationName} was rejected`,
            )
          }
          onClose={() => setToReject(null)}
        />
      )}
    </>
  )
}

function PartnerRow({
  partner,
  isBusy,
  onApprove,
  onReject,
  onToggleSuspend,
}: {
  partner: Partner
  isBusy: boolean
  onApprove: () => void
  onReject: () => void
  onToggleSuspend: () => void
}) {
  const isSuspended = partner.accountStatus === 'Suspended'
  const isPending = partner.status === 'Pending'
  const isApproved = partner.status === 'Approved'

  return (
    <li className="grid gap-x-8 gap-y-5 px-5 py-5 transition-colors hover:bg-canvas/60 sm:px-6 lg:grid-cols-[1.2fr_1fr_auto]">
      {/* Organisation */}
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Building2 size={18} aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
            {partner.organisationName}
          </h2>

          {partner.website ? (
            <a
              href={partner.website}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <ExternalLink size={12} aria-hidden className="shrink-0 opacity-70" />
              <span className="truncate">
                {partner.website.replace(/^https?:\/\//, '')}
              </span>
            </a>
          ) : (
            <p className="mt-1 text-sm text-ink/50">No website</p>
          )}

          {isSuspended && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-red-700 ring-1 ring-red-200 ring-inset">
              <AlertTriangle size={11} aria-hidden />
              Suspended
            </span>
          )}

          {partner.rejectionReason && (
            <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <AlertTriangle
                size={14}
                aria-hidden
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-sm text-red-800">{partner.rejectionReason}</p>
            </div>
          )}
        </div>
      </div>

      {/* Contact person */}
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <UserRound size={14} aria-hidden className="shrink-0 text-ink/40" />
          <span className="truncate">{partner.fullName}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
          <Mail size={14} aria-hidden className="shrink-0 text-ink/40" />
          <span className="break-all">{partner.email}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70 tabular-nums">
          <Phone size={14} aria-hidden className="shrink-0 text-ink/40" />
          <span>{partner.phoneNumber}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-start gap-2 lg:justify-end">
        {isPending && (
          <>
            <button
              type="button"
              disabled={isBusy}
              aria-label={`Approve ${partner.organisationName}`}
              onClick={onApprove}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
            >
              Approve
            </button>
            <button
              type="button"
              disabled={isBusy}
              aria-label={`Reject ${partner.organisationName}`}
              onClick={onReject}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:opacity-60"
            >
              Reject
            </button>
          </>
        )}

        {isApproved && (
          <button
            type="button"
            disabled={isBusy}
            aria-label={`${isSuspended ? 'Reactivate' : 'Suspend'} ${partner.organisationName}`}
            onClick={onToggleSuspend}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-ink/15 px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            {isSuspended ? 'Reactivate' : 'Suspend'}
          </button>
        )}
      </div>
    </li>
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