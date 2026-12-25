import { useState, type ReactNode } from 'react'
import { FileText, UserRound } from 'lucide-react'
import { useParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useObjectUrl } from '../../lib/useObjectUrl'
import { useAuth } from '../auth/authContext'
import { EXPERIENCE, ID_TYPES, QUALIFICATIONS, type Option } from '../trainer-registration/options'
import { DocumentViewer } from './DocumentViewer'

import { TrainerActions } from './TrainerActions'
import {
  useTrainer,
  useTrainerDocument,
  type TrainerDetails,
  type TrainerDocument,
} from './trainersApi'
import { StatusLabel } from './Statuslabel'

const DOCUMENT_NAMES: Record<TrainerDocument['type'], string> = {
  PassportPhoto: 'Passport photo',
  IdDocument: 'ID',
  Certificate: 'Certificate',
  Cv: 'CV',
  SchemeOfWork: 'Scheme of work',
}

const labelOf = (options: Option[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value

const yesNo = (value: boolean) => (value ? 'Yes' : 'No')

const longDate = (date: string) =>
  new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })

export function TrainerFile() {
  const { trainerId = '' } = useParams()
  const trainer = useTrainer(trainerId)

  if (trainer.isPending) return <LoadingRows count={7} />

  if (trainer.isError) {
    return (
      <div className="p-5 sm:p-7">
        <LoadError message={trainer.error.message} onRetry={() => void trainer.refetch()} />
      </div>
    )
  }

  return <OpenFile key={trainer.data.id} trainer={trainer.data} />
}

function OpenFile({ trainer }: { trainer: TrainerDetails }) {
  const { session } = useAuth()
  const [openDocument, setOpenDocument] = useState<TrainerDocument | null>(null)

  // The backend does not let an LGI open documents, so we do not offer it.
  const canOpenDocuments = session?.role === 'NyscState' || session?.role === 'NyscNationalHQ'

  // The state can decide until the trainer is sent to HQ.
 // The state decides before sending. HQ can still reject someone the state sent.
const canDecide =
  (session?.role === 'NyscState' &&
    (trainer.status === 'PendingStateReview' || trainer.status === 'ReadyForHq')) ||
  (session?.role === 'NyscNationalHQ' && trainer.status === 'SentToHq')

  const photo = trainer.documents.find(({ type }) => type === 'PassportPhoto')
  const skills = trainer.otherSkill
    ? [...trainer.skills, `${trainer.otherSkill} (typed by the trainer)`]
    : trainer.skills

  return (
    <article>
      <header className="flex items-start gap-5 border-b border-ink/15 p-5 sm:p-7">
        <div className="min-w-0 flex-1">
          <StatusLabel status={trainer.status} />
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl">
            {trainer.fullName}
          </h3>
          <p className="mt-1 text-lg">{skills.join(', ')}</p>
          <p className="mt-3 text-ink/75">
            {trainer.lga}, {trainer.state}
          </p>
          <p className="text-ink/75">{trainer.trainerNumber ?? trainer.reference}</p>
        </div>

        {canOpenDocuments && photo ? (
          <PassportPhoto trainerId={trainer.id} documentId={photo.id} name={trainer.fullName} />
        ) : (
          <PhotoFrame />
        )}
      </header>

      {trainer.rejectionReason && (
        <p className="border-b border-ink/15 bg-alert/10 px-5 py-4 sm:px-7">
          <strong>Why they were rejected:</strong> {trainer.rejectionReason}
        </p>
      )}

      {canOpenDocuments && (
        <Section title="Documents">
          <ul className="grid gap-3 sm:grid-cols-2">
            {trainer.documents.map((document) => (
              <li key={document.id}>
                <button
                  type="button"
                  onClick={() => setOpenDocument(document)}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg border border-ink/25 px-4 text-left font-semibold hover:border-primary hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <FileText size={20} aria-hidden className="shrink-0 text-primary" />
                  <span className="flex-1">{DOCUMENT_NAMES[document.type]}</span>
                  <span className="text-primary underline underline-offset-4">Open</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Teaching">
        <p className="mb-6 max-w-prose leading-relaxed">{trainer.bio}</p>
        <Facts
          facts={[
            ['Category', trainer.category],
            ['Experience', labelOf(EXPERIENCE, trainer.experience)],
            ['Qualification', labelOf(QUALIFICATIONS, trainer.highestQualification)],
            ['Languages', trainer.languages.join(', ')],
            ['Has a venue or equipment', yesNo(trainer.hasVenueOrEquipment)],
            ['Can travel to teach', yesNo(trainer.willingToTravel)],
            ['Has a smartphone', yesNo(trainer.hasSmartphone)],
            ['Training done before', trainer.previousTraining],
          ]}
        />
      </Section>

      <Section title="Person">
        <Facts
          facts={[
            ['Phone', trainer.phoneNumber],
            ['Email', trainer.email],
            ['Date of birth', longDate(trainer.dateOfBirth)],
            ['Gender', trainer.gender],
            ['NIN', trainer.nin],
            ['ID uploaded', labelOf(ID_TYPES, trainer.idType)],
            ['Next of kin', `${trainer.nextOfKinName}, ${trainer.nextOfKinPhone}`],
          ]}
        />
      </Section>

      <Section title="Address">
        <Facts
          facts={[
            ['Ward', trainer.ward],
            ['Home', trainer.residentialAddress],
            ['Training centre', trainer.trainingCentreAddress],
          ]}
        />
      </Section>

      {canDecide && <TrainerActions trainer={trainer} />}

      {openDocument && (
        <DocumentViewer
          trainerId={trainer.id}
          document={openDocument}
          title={`${DOCUMENT_NAMES[openDocument.type]}, ${trainer.fullName}`}
          onClose={() => setOpenDocument(null)}
        />
      )}
    </article>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-ink/15 p-5 last:border-b-0 sm:p-7">
      <h4 className="mb-4 font-display text-lg font-semibold">{title}</h4>
      {children}
    </section>
  )
}

/** Leaves out anything the trainer did not fill in. */
function Facts({ facts }: { facts: [label: string, value: string | null][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {facts
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-ink/75">{label}</dt>
            <dd className="mt-0.5 font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
    </dl>
  )
}

function PassportPhoto({
  trainerId,
  documentId,
  name,
}: {
  trainerId: string
  documentId: string
  name: string
}) {
  const { data } = useTrainerDocument(trainerId, documentId)
  const url = useObjectUrl(data)
  return (
    <PhotoFrame>
      {url && <img src={url} alt={name} className="size-full object-cover" />}
    </PhotoFrame>
  )
}

function PhotoFrame({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-32 w-26 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink/25 bg-canvas">
      {children ?? <UserRound size={36} aria-hidden className="text-ink/30" />}
    </div>
  )
}