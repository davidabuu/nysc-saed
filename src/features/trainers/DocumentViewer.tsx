import { useEffect, useRef } from 'react'
import { Download, FileText, X } from 'lucide-react'
import { LoadError } from '../../components/Feedback'
import { useObjectUrl } from '../../lib/useObjectUrl'
import { useTrainerDocument, type TrainerDocument } from './trainersApi'

interface DocumentViewerProps {
  trainerId: string
  document: TrainerDocument
  title: string
  onClose: () => void
}

export function DocumentViewer({ trainerId, document, title, onClose }: DocumentViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const file = useTrainerDocument(trainerId, document.id)
  const url = useObjectUrl(file.data)
  const isPdf = file.data?.type === 'application/pdf'

  useEffect(() => dialogRef.current?.showModal(), [])

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      className="m-auto h-[92dvh] w-[min(60rem,94vw)] max-w-none overflow-hidden rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 sm:px-5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/5 text-primary">
            <FileText size={18} aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-base font-semibold sm:text-lg">{title}</h2>
            <p className="truncate text-xs text-ink/55">{document.originalName}</p>
          </div>

          {url && (
            <a
              href={url}
              download={document.originalName}
              className="hidden min-h-10 items-center gap-2 rounded-lg border border-ink/15 px-3 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:inline-flex"
            >
              <Download size={16} aria-hidden />
              Download
            </a>
          )}

          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        {/* Viewer surface */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-ink/3">
          {file.isPending && (
            <div role="status" className="flex flex-col items-center gap-3 text-center">
              <span
                aria-hidden
                className="size-7 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
              />
              <p className="text-sm text-ink/60">Opening the document…</p>
            </div>
          )}

          {file.isError && (
            <div className="w-full max-w-sm p-6">
              <LoadError message={file.error.message} onRetry={() => void file.refetch()} />
            </div>
          )}

          {url && !file.isPending && !file.isError && (
            isPdf ? (
              <iframe src={url} title={title} className="size-full border-0" />
            ) : (
              <img
                src={url}
                alt={title}
                className="max-h-full max-w-full object-contain p-4 shadow-sm"
              />
            )
          )}
        </div>

        {/* Mobile download footer — the header button is hidden below sm */}
        {url && (
          <div className="border-t border-ink/10 p-3 sm:hidden">
            <a
              href={url}
              download={document.originalName}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-ink/15 bg-white text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <Download size={16} aria-hidden />
              Download {document.originalName}
            </a>
          </div>
        )}
      </div>
    </dialog>
  )
}