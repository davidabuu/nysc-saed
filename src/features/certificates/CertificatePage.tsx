import { useEffect } from 'react'
import { FileQuestion, Printer, ShieldCheck } from 'lucide-react'
import { useParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { CertificateSheet } from './CertificateSheet'
import { isNotFound, useCertificate } from './useCertificate'

export function CertificatePage() {
  const { number = '' } = useParams()
  const certificate = useCertificate(number)
  const data = certificate.data

  // The browser uses the page title as the PDF file name.
  useEffect(() => {
    if (!data) return
    const oldTitle = document.title
    document.title = `${data.name} - ${data.number}`
    return () => {
      document.title = oldTitle
    }
  }, [data])

  return (
    <main className="min-h-dvh bg-canvas px-4 py-8 font-sans text-ink sm:px-8 print:min-h-0 print:bg-white print:p-0">
      <style>{'@page { size: A4 landscape; margin: 0; }'}</style>

      <div className="mx-auto max-w-5xl print:max-w-none">
        {certificate.isPending && <LoadingRows count={3} />}

        {certificate.isError &&
          (isNotFound(certificate.error) ? (
            <div className="mx-auto max-w-xl rounded-xl border border-ink/10 bg-white p-6 text-center shadow-sm shadow-ink/5 sm:p-8">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50">
                <FileQuestion size={22} aria-hidden className="text-red-600" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                We could not find this certificate
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                There is no certificate with the number{' '}
                <strong className="font-mono break-all text-ink">{number}</strong>. Check the
                number and try again.
              </p>
            </div>
          ) : (
            <LoadError message={certificate.error.message} onRetry={() => void certificate.refetch()} />
          ))}

        {data && (
          <>
            {/* Verified banner — hidden on print */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/4 p-5 print:hidden sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck size={18} aria-hidden />
                </div>
                <div>
                  <h1 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                    This certificate is in our records
                  </h1>
                  <p className="mt-0.5 text-sm text-ink/70">
                    <strong className="font-semibold text-ink">{data.name}</strong> completed{' '}
                    {data.skill}.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <Printer size={16} aria-hidden /> Print or save as PDF
              </button>
            </div>

            <CertificateSheet certificate={data} />
          </>
        )}
      </div>
    </main>
  )
}