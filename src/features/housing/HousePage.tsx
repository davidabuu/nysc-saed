import { ArrowLeft, AlertTriangle, Phone, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { LoadError, LoadingRows } from '../../components/Feedback'
import { useHouse } from './housesApi'
import { formatNaira, HOUSE_TYPES, pictureUrl } from './houseText'

/** WhatsApp needs 2348031234567, without the first 0 or the + sign. */
const toWhatsApp = (phone: string) => phone.replace(/^\+/, '').replace(/^0/, '234')

export function HousePage() {
  const { houseId = '' } = useParams()
  const house = useHouse(houseId)
  const item = house.data

  return (
    <>
      <Link
        to="/app/houses"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-primary transition-colors hover:bg-primary/5 hover:px-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ArrowLeft size={16} aria-hidden /> All houses
      </Link>

      {house.isPending && (
        <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
          <LoadingRows count={3} />
        </div>
      )}
      {house.isError && (
        <LoadError message={house.error.message} onRetry={() => void house.refetch()} />
      )}

      {item && (
        <div className="mt-3 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          {/* Main column */}
          <div>
            <div className="overflow-hidden rounded-xl border border-ink/10 bg-ink/10 shadow-sm shadow-ink/5">
              <img
                src={pictureUrl(item.id)}
                alt={`${HOUSE_TYPES[item.type]} in ${item.area}`}
                className="aspect-4/3 max-h-128 w-full object-cover"
              />
            </div>

            <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
              {HOUSE_TYPES[item.type]} in {item.area}
            </h1>
            <p className="mt-1 text-sm text-ink/60">{item.lga}</p>

            <p className="mt-5 max-w-prose text-sm leading-relaxed whitespace-pre-line text-ink/80">
              {item.description}
            </p>
          </div>

          {/* Aside */}
          <aside className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm shadow-ink/5">
            {/* Price */}
            <div className="border-b border-ink/10 px-5 py-5 sm:px-6">
              <p className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-semibold tracking-tight">
                  {formatNaira(item.pricePerYear)}
                </span>
                <span className="text-sm text-ink/55">a year</span>
              </p>
              <p className="mt-1 text-xs text-ink/55">
                Ask the agent about any other fee.
              </p>
            </div>

            {/* Agent */}
            <div className="border-b border-ink/10 px-5 py-5 sm:px-6">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck size={16} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-wide text-ink/55 uppercase">
                    Agent approved by NYSC
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-ink">
                    {item.agentName}
                  </p>
                  {item.businessName && (
                    <p className="truncate text-sm text-ink/60">
                      {item.businessName}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact actions */}
            {item.agentPhone && (
              <div className="border-b border-ink/10 px-5 py-5 sm:px-6">
                <div className="grid gap-2">
                  <a
                    href={`tel:${item.agentPhone}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    <Phone size={16} aria-hidden /> Call {item.agentPhone}
                  </a>
                  <a
                    href={`https://wa.me/${toWhatsApp(item.agentPhone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-primary/4 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    Message on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {/* Safety notice */}
            <div className="bg-amber-50 px-5 py-5 sm:px-6">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  size={16}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-amber-700"
                />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Before you pay
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm text-amber-900/85">
                    <li className="flex items-start gap-1.5">
                      <span
                        aria-hidden
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-700/60"
                      />
                      Visit the house in the daytime, with a friend.
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span
                        aria-hidden
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-700/60"
                      />
                      See the owner’s documents.
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span
                        aria-hidden
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-700/60"
                      />
                      Never send money to “hold” a house.
                    </li>
                  </ul>
                  <p className="mt-3 text-sm text-amber-900/85">
                    If something is wrong, tell your LGI.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}