import { QRCodeSVG } from 'qrcode.react'
import nyscLogo from '../../assets/logo.png'
import { formatDate } from '../training/classText'
import type { Certificate } from './useCertificate'

/** Turn this off only when NYSC approves the system. */
const IS_DEMO = true

// Sizes use "cqw" (a percent of the sheet's width), so the screen and the paper look the same.
export function CertificateSheet({ certificate }: { certificate: Certificate }) {
  const checkUrl = `${window.location.origin}/certificate/${certificate.number}`

  return (
    <article
      aria-label={`Certificate for ${certificate.name}`}
      className="@container relative w-full overflow-hidden border border-ink/20 bg-white text-ink [print-color-adjust:exact] print:h-[209mm] print:w-[297mm] print:border-0"
    >
      {/* Outer rule frame */}
      <div className="pointer-events-none absolute inset-[1.8cqw] border-[0.25cqw] border-primary/20" />
      <div className="pointer-events-none absolute inset-[2.4cqw] border-[0.12cqw] border-primary/10" />

      <div className="relative grid aspect-297/209 grid-cols-[1fr_23%]">
        {/* Main panel */}
        <div className="flex flex-col p-[5cqw] pl-[6.5cqw]">
          {/* Brand header */}
          <div className="flex items-center gap-[1.6cqw]">
            <img src={nyscLogo} alt="NYSC logo" className="h-[7.5cqw] w-auto" />
            <div className="border-l-[0.2cqw] border-ink/15 pl-[1.4cqw]">
              <p className="text-[1.6cqw] leading-snug font-semibold tracking-wide">
                National Youth Service Corps
              </p>
              <p className="text-[1.5cqw] leading-snug text-ink/70">
                Skill Acquisition and Entrepreneurship Development
              </p>
            </div>
          </div>

          {/* Title block */}
          <div className="my-auto">
            <div className="flex items-center gap-[1.2cqw]">
              <span aria-hidden className="h-[0.3cqw] w-[3.5cqw] rounded-full bg-sun" />
              <p className="text-[1.5cqw] font-semibold tracking-[0.3cqw] text-primary/80 uppercase">
                Certificate of training
              </p>
            </div>

            <p className="mt-[1.6cqw] font-display text-[5.8cqw] leading-[1.05] font-semibold tracking-tight text-balance">
              {certificate.name}
            </p>

            <p className="mt-[1.8cqw] max-w-[56cqw] text-[1.75cqw] leading-relaxed text-ink/80">
              completed <strong className="text-ink">{certificate.skill}</strong> from{' '}
              {formatDate(certificate.startDate)} to {formatDate(certificate.endDate)}, with{' '}
              <strong className="text-ink">{certificate.attendancePercent}%</strong> attendance.
            </p>
          </div>

          {/* Signatures */}
          <dl className="grid grid-cols-[1.4fr_1fr] gap-[2cqw] border-t-[0.35cqw] border-sun pt-[1.8cqw] text-[1.35cqw] leading-snug">
            <div>
              <dt className="uppercase tracking-wide text-ink/50">Trainer</dt>
              <dd className="mt-[0.4cqw] text-[1.7cqw] font-semibold">{certificate.trainer}</dd>
              <dd className="text-ink/60">{certificate.trainerNumber}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wide text-ink/50">Issued</dt>
              <dd className="mt-[0.4cqw] text-[1.7cqw] font-semibold">
                {formatDate(certificate.issuedAt.slice(0, 10))}
              </dd>
            </div>
          </dl>
        </div>

        {/* Verification rail */}
        <div className="relative flex flex-col justify-end bg-primary p-[2.4cqw] text-white">
          {/* Subtle inner border on the rail */}
          <div className="pointer-events-none absolute inset-[1.2cqw] border-[0.1cqw] border-white/15" />

          <div className="relative">
            <div className="rounded-[0.6cqw] bg-white p-[1.1cqw]">
              <QRCodeSVG
                value={checkUrl}
                title="Link to check this certificate"
                className="h-auto w-full"
              />
            </div>

            <p className="mt-[1.5cqw] text-[1.45cqw] leading-snug text-white/85">
              Scan to check that this certificate is real.
            </p>

            <div className="mt-[1.6cqw] border-t-[0.1cqw] border-white/25 pt-[1.2cqw]">
              <p className="text-[1.2cqw] tracking-wide text-white/60 uppercase">Certificate no.</p>
              <p className="mt-[0.3cqw] text-[1.5cqw] font-semibold tracking-wide whitespace-nowrap">
                {certificate.number}
              </p>
            </div>

            {IS_DEMO && (
              <p className="mt-[1.6cqw] rounded-[0.4cqw] bg-sun px-[0.9cqw] py-[0.7cqw] text-[1.25cqw] leading-snug font-semibold text-ink">
                Demo sample. Not issued by NYSC.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}