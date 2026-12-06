import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import Icon from '@/components/Icon'
import { createClient } from '@/lib/supabase/server'
import { waLink } from '@/lib/contact'
import { JOB_TYPES, indiaToday, safeUrl } from '@/lib/listings'
import { parseDate } from '@/lib/booking'
import { btnGold } from '@/components/ui'

export const metadata = {
  title: 'Job Vacancies',
  description: 'Current job openings. Apply through us or directly with the company.',
}

type Vacancy = {
  id: string
  title: string
  company: string
  image_url: string | null
  location: string | null
  job_type: string | null
  salary: string | null
  experience: string | null
  description: string | null
  apply_url: string | null
  last_date: string | null
}

const field =
  'rounded-lg border border-[#c5d3ea] bg-white px-3 py-2.5 text-[#0e2347] placeholder:text-[#7a89a6] focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 [color-scheme:light]'

const initials = (s: string) =>
  s
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

function Chip({ icon, children }: { icon: 'pin' | 'briefcase' | 'wallet' | 'award'; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f6fc] px-3 py-1 text-sm text-[#0e2347]">
      <Icon name={icon} className="h-4 w-4 text-blue-700" />
      {children}
    </span>
  )
}

export default async function VacanciesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>
}) {
  const { q = '', type = '' } = await searchParams
  const today = indiaToday()
  const query = q.trim().toLowerCase().slice(0, 80)

  let all: Vacancy[] = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('vacancies')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(200)
    all = (data ?? []) as Vacancy[]
  } catch {
    all = []
  }

  let items = all.filter((v) => !v.last_date || v.last_date >= today)
  if (type && JOB_TYPES.includes(type)) items = items.filter((v) => v.job_type === type)
  if (query) {
    items = items.filter((v) =>
      [v.title, v.company, v.location, v.experience]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }

  return (
    <>
      <PageHeader
        title="Job vacancies"
        subtitle="Current openings we know about. Apply through us and we will help with your resume and interview, or apply directly with the company."
        icon="briefcase"
      />

      <section className="bg-[#f3f6fc]">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <form method="get" className="flex flex-wrap gap-3">
            <label htmlFor="q" className="sr-only">
              Search vacancies
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Search by job title, company or place"
              className={`${field} w-full sm:w-96`}
            />
            <label htmlFor="type" className="sr-only">
              Job type
            </label>
            <select id="type" name="type" defaultValue={type} className={field}>
              <option value="">All job types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="btn rounded-lg bg-blue-700 px-6 py-2.5 font-semibold text-white"
            >
              Search
            </button>
            {(q || type) && (
              <Link
                href="/vacancies"
                className="self-center text-sm font-medium text-blue-700 hover:underline"
              >
                Clear
              </Link>
            )}
          </form>

          {items.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#d6e0f2] bg-white p-10 text-center">
              <h2 className="display text-2xl font-bold text-[#0e2347]">
                {all.length === 0 ? 'No vacancies right now' : 'No vacancies match your search'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[#3d4f72]">
                New openings are added often. Tell us what you are looking for and we will
                look out for you.
              </p>
              <Link href="/book?type=job" className={`${btnGold} mt-6 inline-block`}>
                Book free career talk
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-8 text-sm text-[#3d4f72]">
                {items.length} {items.length === 1 ? 'vacancy' : 'vacancies'}
              </p>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {items.map((v) => {
                  const applyUrl = safeUrl(v.apply_url)
                  return (
                    <article
                      key={v.id}
                      className="flex flex-col rounded-2xl border border-[#d6e0f2] bg-white p-6"
                    >
                      <div className="flex gap-4">
                        {v.image_url ? (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#d6e0f2] bg-white">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={v.image_url}
                              alt={`${v.company} logo`}
                              loading="lazy"
                              className="h-full w-full object-contain p-1.5"
                            />
                          </div>
                        ) : (
                          <div className="display flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#0e2347] text-xl font-bold text-[#f2a900]">
                            {initials(v.company)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="display text-xl font-semibold text-[#0e2347]">{v.title}</h2>
                          <p className="text-[#3d4f72]">{v.company}</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {v.location && <Chip icon="pin">{v.location}</Chip>}
                        {v.job_type && <Chip icon="briefcase">{v.job_type}</Chip>}
                        {v.salary && <Chip icon="wallet">{v.salary}</Chip>}
                        {v.experience && <Chip icon="award">{v.experience}</Chip>}
                      </div>

                      {v.last_date && (
                        <p className="mt-3 text-sm text-[#3d4f72]">
                          Last date to apply:{' '}
                          <span className="font-medium text-[#0e2347]">
                            {parseDate(v.last_date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </p>
                      )}

                      {v.description && (
                        <details className="mt-4">
                          <summary className="cursor-pointer list-none text-sm font-semibold text-blue-700 [&::-webkit-details-marker]:hidden">
                            View details
                          </summary>
                          <p className="mt-3 whitespace-pre-line text-[#3d4f72]">{v.description}</p>
                        </details>
                      )}

                      <div className="mt-auto flex flex-wrap gap-3 pt-6">
                        <a
                          href={waLink(`Hello, I want to apply for ${v.title} at ${v.company}.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
                        >
                          Apply through us
                        </a>
                        {applyUrl && (
                          <a
                            href={applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn rounded-lg border border-[#0e2347]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#0e2347]"
                          >
                            Apply on company site
                          </a>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}