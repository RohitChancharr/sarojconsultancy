import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import Icon from '@/components/Icon'
import { createClient } from '@/lib/supabase/server'
import { waLink } from '@/lib/contact'
import { COLLEGE_TYPES, safeUrl } from '@/lib/listings'
import { btnGold } from '@/components/ui'

export const metadata = {
  title: 'Colleges',
  description: 'Colleges and courses we guide students into, with fees and website links.',
}

type College = {
  id: string
  name: string
  image_url: string | null
  location: string | null
  college_type: string | null
  courses: string | null
  fees: string | null
  description: string | null
  website_url: string | null
}

const field =
  'rounded-lg border border-[#c5d3ea] bg-white px-3 py-2.5 text-[#0e2347] placeholder:text-[#7a89a6] focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 [color-scheme:light]'

export default async function CollegesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>
}) {
  const { q = '', type = '' } = await searchParams
  const query = q.trim().toLowerCase().slice(0, 80)

  let all: College[] = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('colleges')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(200)
    all = (data ?? []) as College[]
  } catch {
    all = []
  }

  let items = all
  if (type && COLLEGE_TYPES.includes(type)) items = items.filter((c) => c.college_type === type)
  if (query) {
    items = items.filter((c) =>
      [c.name, c.location, c.courses]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }

  return (
    <>
      <PageHeader
        title="Colleges"
        subtitle="Colleges and courses we guide students into. Ask us which one suits your marks, your budget and your plans."
        icon="graduation"
      />

      <section className="bg-[#f3f6fc]">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <form method="get" className="flex flex-wrap gap-3">
            <label htmlFor="q" className="sr-only">
              Search colleges
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Search by college, course or city"
              className={`${field} w-full sm:w-96`}
            />
            <label htmlFor="type" className="sr-only">
              College type
            </label>
            <select id="type" name="type" defaultValue={type} className={field}>
              <option value="">All types</option>
              {COLLEGE_TYPES.map((t) => (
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
                href="/colleges"
                className="self-center text-sm font-medium text-blue-700 hover:underline"
              >
                Clear
              </Link>
            )}
          </form>

          {items.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#d6e0f2] bg-white p-10 text-center">
              <h2 className="display text-2xl font-bold text-[#0e2347]">
                {all.length === 0 ? 'Colleges will be listed here soon' : 'No colleges match your search'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[#3d4f72]">
                Not finding what you need? Tell us your marks and course, and we will suggest
                options.
              </p>
              <Link href="/book?type=student" className={`${btnGold} mt-6 inline-block`}>
                Book free counselling
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-8 text-sm text-[#3d4f72]">
                {items.length} {items.length === 1 ? 'college' : 'colleges'}
              </p>
              <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((c) => {
                  const website = safeUrl(c.website_url)
                  const courses = (c.courses ?? '')
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 8)
                  return (
                    <article
                      key={c.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#d6e0f2] bg-white"
                    >
                      {c.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.image_url}
                          alt={c.name}
                          loading="lazy"
                          className="h-48 w-full object-cover"
                        />
                      ) : (
                        <div className="dots flex h-48 items-center justify-center bg-[#0e2347] text-[#f2a900]">
                          <Icon name="graduation" className="h-14 w-14" strokeWidth={1.25} />
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-6">
                        <h2 className="display text-xl font-semibold text-[#0e2347]">{c.name}</h2>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#3d4f72]">
                          {c.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <Icon name="pin" className="h-4 w-4 text-blue-700" />
                              {c.location}
                            </span>
                          )}
                          {c.college_type && (
                            <span className="rounded-full bg-[#fdf0c8] px-2.5 py-0.5 text-xs font-semibold text-[#0e2347]">
                              {c.college_type}
                            </span>
                          )}
                        </div>

                        {courses.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {courses.map((course) => (
                              <span
                                key={course}
                                className="rounded-full border border-[#d6e0f2] bg-[#f3f6fc] px-3 py-1 text-sm text-[#0e2347]"
                              >
                                {course}
                              </span>
                            ))}
                          </div>
                        )}

                        {c.fees && (
                          <p className="mt-4 flex items-center gap-2 text-sm text-[#3d4f72]">
                            <Icon name="wallet" className="h-4 w-4 text-blue-700" />
                            Fees: <span className="font-medium text-[#0e2347]">{c.fees}</span>
                          </p>
                        )}

                        {c.description && (
                          <details className="mt-4">
                            <summary className="cursor-pointer list-none text-sm font-semibold text-blue-700 [&::-webkit-details-marker]:hidden">
                              View details
                            </summary>
                            <p className="mt-3 whitespace-pre-line text-[#3d4f72]">{c.description}</p>
                          </details>
                        )}

                        <div className="mt-auto flex flex-wrap gap-3 pt-6">
                          <a
                            href={waLink(`Hello, I would like to know about admission at ${c.name}.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
                          >
                            Ask us about this college
                          </a>
                          {website && (
                            <a
                              href={website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn rounded-lg border border-[#0e2347]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#0e2347]"
                            >
                              Visit website
                            </a>
                          )}
                        </div>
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