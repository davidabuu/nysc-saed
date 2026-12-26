import { useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  MapPin,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'
import { formatDate } from '../training/classText'
import { useDecideLeave, useLeaveRequests, type LeaveItem } from './adminCampsApi'
import { formatMoment } from './campText'
import { LEAVE_REASONS, type LeaveStatus } from './myCampApi'

const TABS: { status: LeaveStatus; label: string; empty: string }[] = [
  { status: 'Pending', label: 'Waiting', empty: 'Nobody is waiting for an answer.' },
  { status: 'Approved', label: 'Approved', empty: 'Nobody has an approval they have not used.' },
  { status: 'Used', label: 'Went out', empty: 'Nobody has gone out with an approval yet.' },
  { status: 'Rejected', label: 'Rejected', empty: 'No request has been rejected.' },
]

export function LeaveRequestsPage() {
  const [tab, setTab] = useState(TABS[0])
  const [page, setPage] = useState(1)
  const [toReject, setToReject] = useState<LeaveItem | null>(null)
  const requests = useLeaveRequests({ status: tab.status, page })
  const decide = useDecideLeave()

  async function handleApprove(request: LeaveItem) {
    try {
      await decide.mutateAsync({ id: request.id })
      toast.success(`${request.fullName} can leave. Security can see it now.`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Leave requests</h1>

      <section
        aria-label={tab.label}
        className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5"
      >
        {/* Tabs */}
        <div role="group" aria-label="Show" className="flex overflow-x-auto border-b border-ink/10">
          {TABS.map((item) => {
            const isActive = item === tab
            const showCount =
              isActive && requests.data && !requests.isPlaceholderData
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
                      {requests.data.totalCount}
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

        {requests.isPending && <LoadingRows count={3} />}

        {requests.isError && !requests.data && (
          <div className="p-4">
            <LoadError
              message={requests.error.message}
              onRetry={() => void requests.refetch()}
            />
          </div>
        )}

        {requests.data?.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-ink/5">
              <Inbox size={20} aria-hidden className="text-ink/50" />
            </div>
            <p className="text-sm text-ink/70">{tab.empty}</p>
          </div>
        )}

        <ul
          className={`divide-y divide-ink/10 ${requests.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {requests.data?.items.map((request) => (
            <RequestRow
              key={request.id}
              request={request}
              isBusy={decide.isPending}
              onApprove={() => void handleApprove(request)}
              onReject={() => setToReject(request)}
            />
          ))}
        </ul>

        {requests.data && requests.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink/10 px-3 py-2">
            <PageButton
              icon="left"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </PageButton>
            <span className="text-sm text-ink/60 tabular-nums">
              {page} of {requests.data.totalPages}
            </span>
            <PageButton
              icon="right"
              disabled={page >= requests.data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </PageButton>
          </div>
        )}
      </section>

      {toReject && <RejectDialog request={toReject} onClose={() => setToReject(null)} />}
    </>
  )
}

function RequestRow({
  request,
  isBusy,
  onApprove,
  onReject,
}: {
  request: LeaveItem
  isBusy: boolean
  onApprove: () => void
  onReject: () => void
}) {
  const isPending = request.status === 'Pending'

  return (
    <li className="grid gap-x-10 gap-y-5 px-5 py-5 transition-colors hover:bg-canvas/60 sm:px-6 lg:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        {/* Name + avatar */}
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink/5 text-xs font-semibold text-ink/60">
            {request.fullName
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
              {request.fullName}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink/55">
              <span className="tabular-nums">{request.callUpNumber}</span>
              <span aria-hidden className="text-ink/30">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={11} aria-hidden className="text-ink/40" />
                {request.camp}
              </span>
            </p>
          </div>
        </div>

        {/* Reason + explanation */}
        <div className="mt-4 rounded-lg border border-ink/10 bg-ink/2 px-4 py-3">
          <p className="text-sm leading-relaxed text-ink/85">
            <strong className="font-semibold text-ink">
              {LEAVE_REASONS[request.reason]}.
            </strong>{' '}
            {request.explanation}
          </p>
        </div>

        {/* Schedule */}
        <dl className="mt-3 space-y-1.5 text-sm text-ink/70">
          <div className="flex items-center gap-1.5">
            <CalendarDays size={14} aria-hidden className="shrink-0 text-ink/40" />
            <dt className="sr-only">Leave date</dt>
            <dd>
              Leave on <strong className="font-semibold text-ink">{formatDate(request.leaveOn)}</strong>
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} aria-hidden className="shrink-0 text-ink/40" />
            <dt className="sr-only">Return</dt>
            <dd>
              {request.returnBy ? (
                <>
                  Return by{' '}
                  <strong className="font-semibold text-ink">
                    {formatMoment(request.returnBy)}
                  </strong>
                </>
              ) : (
                'Not coming back'
              )}
            </dd>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ink/55">
            <dt className="sr-only">Asked</dt>
            <dd>Asked on {formatMoment(request.askedAt)}</dd>
          </div>
        </dl>

        {/* Rejection reason */}
        {request.rejectionReason && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm">
            <XCircle size={14} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-red-800">
              <strong className="font-semibold">Rejected:</strong> {request.rejectionReason}
            </p>
          </div>
        )}
      </div>

      {/* Actions — only for pending requests */}
      {isPending && (
        <div className="flex flex-wrap items-start gap-2 lg:flex-col lg:items-stretch">
          <button
            type="button"
            disabled={isBusy}
            onClick={onApprove}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
          >
            Approve
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onReject}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            Reject
          </button>
        </div>
      )}
    </li>
  )
}

function RejectDialog({
  request,
  onClose,
}: {
  request: LeaveItem
  onClose: () => void
}) {
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const decide = useDecideLeave()
  const isTooShort = reason.trim().length < 10

  async function handleReject(close: () => void) {
    if (isTooShort) {
      setShowError(true)
      return
    }
    try {
      await decide.mutateAsync({ id: request.id, rejectionReason: reason.trim() })
      toast.success('The request was rejected')
      close()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong. Try again.',
      )
    }
  }

  return (
    <Dialog title={`Reject ${request.fullName}’s request?`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-sm text-red-800">
              They will read your reason. You cannot change this after.
            </p>
          </div>

          <div className="mt-5">
            <TextAreaInput
              name="rejectionReason"
              label="Tell them why"
              rows={4}
              maxLength={500}
              placeholder="Explain briefly why this request is not approved."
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
              Not now
            </button>
            <button
              type="button"
              disabled={decide.isPending}
              onClick={() => void handleReject(close)}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {decide.isPending ? 'Rejecting…' : 'Reject'}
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