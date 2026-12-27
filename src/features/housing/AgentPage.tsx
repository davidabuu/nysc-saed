import { useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Building2,

  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../components/Dialog'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { TextAreaInput } from '../../components/Fields'
import { useObjectUrl } from '../../lib/useObjectUrl'
import { useAuth } from '../auth/authContext'
import {
  useAgent,
  useAgentAction,
  useAgentDocument,
  type AgentAction,
  type AgentDetails,
  type AgentDocument,
} from './agentsApi'
import { AgentStatusLabel } from './AgentStatusLabel'

const DOCUMENTS: Record<AgentDocument['type'], string> = {
  PassportPhoto: 'Passport photo',
  IdCard: 'ID card',
  CacCertificate: 'CAC certificate',
}

const ID_TYPES: Record<string, string> = {
  NinSlip: 'NIN slip',
  VotersCard: 'Voter’s card',
  DriversLicense: 'Driver’s licence',
  InternationalPassport: 'International passport',
}

export function AgentPage() {
  const { agentId = '' } = useParams()
  const agent = useAgent(agentId)

  return (
    <>
      <Link
        to="/app/agents"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All agents
      </Link>

      {agent.isPending && (
        <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          <LoadingRows count={3} />
        </div>
      )}
      {agent.isError && (
        <LoadError message={agent.error.message} onRetry={() => void agent.refetch()} />
      )}
      {agent.data && <AgentContent agent={agent.data} />}
    </>
  )
}

function AgentContent({ agent }: { agent: AgentDetails }) {
  const { session } = useAuth()
  const [opened, setOpened] = useState<AgentDocument | null>(null)
  const canReview =
    session?.role === 'NyscState' || session?.role === 'NyscNationalHQ'

  return (
    <>
      {/* Title + status */}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {agent.fullName}
        </h1>
        <AgentStatusLabel agent={agent} />
      </div>

      {agent.businessName && (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink/70">
          <Building2 size={14} aria-hidden className="shrink-0 text-ink/40" />
          {agent.businessName}
        </p>
      )}

      {canReview && <Actions agent={agent} />}

      {/* Rejection callout */}
      {agent.rejectionReason && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:px-6">
          <AlertTriangle
            size={18}
            aria-hidden
            className="mt-0.5 shrink-0 text-red-600"
          />
          <div>
            <p className="text-sm font-semibold text-red-800">
              Why they were rejected
            </p>
            <p className="mt-0.5 text-sm text-red-700/90">{agent.rejectionReason}</p>
          </div>
        </div>
      )}

      {/* Facts + documents card */}
      <div className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
        <div className="p-5 sm:p-7">
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            <Fact icon={Phone} label="Phone">
              {agent.phoneNumber}
            </Fact>
            <Fact icon={Mail} label="Email">
              {agent.email}
            </Fact>
            <Fact icon={MapPin} label="Address">
              {agent.officeAddress}
              <span className="block text-sm font-normal text-ink/60">
                {agent.lga}, {agent.state}
              </span>
            </Fact>
            <Fact icon={FileText} label="Reference">
              <span className="font-mono text-sm">{agent.reference}</span>
            </Fact>
            {agent.guarantorName && (
              <Fact icon={UserRound} label="Guarantor">
                {agent.guarantorName}
                <span className="block text-sm font-normal text-ink/60">
                  {agent.guarantorPhone}
                </span>
              </Fact>
            )}
          </dl>
        </div>

        {agent.documents.length > 0 && (
          <div className="border-t border-ink/10 px-5 py-5 sm:px-7">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-widest text-primary/70 uppercase">
              <span aria-hidden className="h-px w-4 bg-primary/30" />
              Documents
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {agent.documents.map((document) => (
                <li key={document.id}>
                  <button
                    type="button"
                    onClick={() => setOpened(document)}
                    className="group flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg border border-ink/10 bg-white px-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/3 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    <FileText
                      size={18}
                      aria-hidden
                      className="shrink-0 text-primary"
                    />
                    <span className="flex-1 truncate text-sm font-semibold">
                      {DOCUMENTS[document.type]}
                      {document.type === 'IdCard' &&
                        ` (${ID_TYPES[agent.idType] ?? agent.idType})`}
                    </span>
                    <span className="text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      Open
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {opened && (
        <DocumentDialog
          agentId={agent.id}
          document={opened}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  )
}

function Fact({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Phone
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon
        size={16}
        aria-hidden
        className="mt-0.5 shrink-0 text-ink/40"
      />
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-ink/50 uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-semibold wrap-break-word text-ink">
          {children}
        </dd>
      </div>
    </div>
  )
}

function Actions({ agent }: { agent: AgentDetails }) {
  const [isRejecting, setIsRejecting] = useState(false)
  const act = useAgentAction(agent)

  async function run(action: AgentAction, message: string) {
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
    <div className="mt-5 flex flex-wrap gap-2">
      {agent.status === 'Pending' && (
        <>
          <button
            type="button"
            disabled={act.isPending}
            onClick={() =>
              void run(
                { type: 'approve' },
                `${agent.fullName} was approved and can log in now`,
              )
            }
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            <ShieldCheck size={16} aria-hidden />
            Approve
          </button>
          <button
            type="button"
            disabled={act.isPending}
            onClick={() => setIsRejecting(true)}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:opacity-60"
          >
            Reject
          </button>
        </>
      )}

      {agent.status === 'Approved' && agent.accountStatus === 'Active' && (
        <button
          type="button"
          disabled={act.isPending}
          onClick={() =>
            void run(
              { type: 'suspend' },
              `${agent.fullName} was suspended. Their houses are hidden.`,
            )
          }
          className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          Suspend and hide their houses
        </button>
      )}

      {agent.accountStatus === 'Suspended' && (
        <button
          type="button"
          disabled={act.isPending}
          onClick={() =>
            void run(
              { type: 'reactivate' },
              `${agent.fullName} can work again. Their houses are back.`,
            )
          }
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          Reactivate
        </button>
      )}

      {isRejecting && (
        <RejectDialog
          name={agent.fullName}
          isBusy={act.isPending}
          onReject={(reason) =>
            run({ type: 'reject', reason }, `${agent.fullName} was rejected`)
          }
          onClose={() => setIsRejecting(false)}
        />
      )}
    </div>
  )
}

interface RejectDialogProps {
  name: string
  isBusy: boolean
  onReject: (reason: string) => Promise<boolean>
  onClose: () => void
}

function RejectDialog({ name, isBusy, onReject, onClose }: RejectDialogProps) {
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const isTooShort = reason.trim().length < 10

  return (
    <Dialog title={`Reject ${name}?`} onClose={onClose}>
      {(close) => (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle
              size={18}
              aria-hidden
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-800">
              They will read your reason when they try to log in.
            </p>
          </div>

          <div className="mt-5">
            <TextAreaInput
              name="rejectReason"
              label="Why?"
              rows={4}
              maxLength={500}
              placeholder="Explain briefly why this agent is not approved."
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
              disabled={isBusy}
              onClick={async () => {
                if (isTooShort) setShowError(true)
                else if (await onReject(reason.trim())) onClose()
              }}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {isBusy ? 'Rejecting…' : 'Reject'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}

function DocumentDialog({
  agentId,
  document,
  onClose,
}: {
  agentId: string
  document: AgentDocument
  onClose: () => void
}) {
  const file = useAgentDocument(agentId, document.id)
  const blob = file.data
  const url = useObjectUrl(blob)

  return (
    <Dialog title={DOCUMENTS[document.type]} onClose={onClose}>
      {() => (
        <>
          {file.isPending && <LoadingRows count={3} />}
          {file.isError && (
            <LoadError
              message={file.error.message}
              onRetry={() => void file.refetch()}
            />
          )}
          {url && (
            <div className="overflow-hidden rounded-lg bg-ink/3">
              {blob?.type.includes('pdf') ? (
                <iframe
                  src={url}
                  title={DOCUMENTS[document.type]}
                  className="h-[70dvh] w-full border-0"
                />
              ) : (
                <img
                  src={url}
                  alt={DOCUMENTS[document.type]}
                  className="mx-auto max-h-[70dvh] p-4"
                />
              )}
            </div>
          )}
        </>
      )}
    </Dialog>
  )
}