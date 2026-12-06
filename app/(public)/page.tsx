import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { site } from '@/lib/site'
import { HOURS_TEXT, parseDate } from '@/lib/booking'
import { telLink, waLink } from '@/lib/contact'
import Reveal from '@/components/Reveal'
import Counter from '@/components/Counter'
import Icon from '@/components/Icon'
import HomeHero from '@/components/home/HomeHero'
import { btnGold, btnGhostDark } from '@/components/ui'
import {
  services,
  promises,
  faqs,
  intro,
  checklist,
  whatsappChannel,
  type Service,
} from '@/lib/home-content'

type Highlight = {
  id: string
  title: string
  description: string | null
  category: string | null
  image_url: string | null
  stat_value: number | null
}

type Vacancy = {
  id: string
  title: string
  company: string
  image_url: string | null
  location: string | null
  job_type: string | null
  last_date: string | null
}

type College = {
  id: string
  name: string
  image_url: string | null
  location: string | null
  college_type: string | null
  courses: string | null
}

const categoryLabel: Record<string, string> = {
  student: 'Student success',
  job: 'Career success',
  general: 'Highlight',
}

const initials = (s: string) =>
  s
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

// Never let a database hiccup break the homepage
async function getData() {
  const empty = {
    items: [] as Highlight[],
    vacancies: [] as Vacancy[],
    colleges: [] as College[],
  }
  try {
    const supabase = await createClient()
    const [a, v, c] = await Promise.all([
      supabase
        .from('achievements')
        .select('id, title, description, category, image_url, stat_value')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(24),
      supabase
        .from('vacancies')
        .select('id, title, company, image_url, location, job_type, last_date')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(12),
      supabase
        .from('colleges')
        .select('id, name, image_url, location, college_type, courses')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(3),
    ])
    return {
      items: (a.data ?? []) as Highlight[],
      vacancies: (v.data ?? []) as Vacancy[],
      colleges: (c.data ?? []) as College[],
    }
  } catch {
    return empty
  }
}

function ServicePanel({ s, dark }: { s: Service; dark: boolean }) {
  const soft = dark ? 'text-blue-100' : 'text-[#3d4f72]'
  return (
    <div
      className={`h-full rounded-3xl p-8 md:p-10 ${
        dark
          ? 'dots bg-[#0e2347] text-white'
          : 'border border-[#d6e0f2] bg-white text-[#0e2347]'
      }`}
    >
      <h3 className="display text-2xl font-bold md:text-3xl">{s.title}</h3>
      <p className={`mt-3 max-w-md ${soft}`}>{s.intro}</p>

      <ul className={`mt-6 divide-y ${dark ? 'divide-white/15' : 'divide-[#d6e0f2]'}`}>
        {s.points.map((p) => (
          <li key={p.title} className="flex gap-4 py-4">
            <Icon
              name={p.icon}
              className={`mt-0.5 h-6 w-6 shrink-0 ${dark ? 'text-[#f2a900]' : 'text-blue-700'}`}
            />
            <div>
              <div className="font-semibold">{p.title}</div>
              <div className={`text-sm ${soft}`}>{p.text}</div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-2">
        {s.chips.map((c) => (
          <span
            key={c}
            className={`rounded-full px-3 py-1 text-sm ${
              dark ? 'border border-white/25' : 'border border-[#d6e0f2] bg-[#f3f6fc]'
            }`}
          >
            {c}
          </span>
        ))}
      </div>

      <Link
        href={s.href}
        className={`btn mt-8 inline-block rounded-lg px-6 py-3 font-semibold ${
          dark ? 'bg-[#f2a900] text-[#0e2347]' : 'bg-blue-700 text-white'
        }`}
      >
        {s.cta}
      </Link>
    </div>
  )
}

export default async function HomePage() {
  const { items, vacancies: allVacancies, colleges } = await getData()
  const stats = items.filter((i) => i.stat_value !== null).slice(0, 4)
  const stories = items.filter((i) => i.stat_value === null).slice(0, 3)

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const vacancies = allVacancies
    .filter((v) => !v.last_date || v.last_date >= today)
    .slice(0, 4)

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }}
      />

      <HomeHero />

      {/* Numbers (managed in Admin > Achievements) */}
      {stats.length > 0 && (
        <section className="border-t border-[#d6e0f2] bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-16 gap-y-8 px-4 py-12">
            {stats.map((s) => (
              <div key={s.id}>
                <div className="display text-5xl font-bold text-[#0e2347]">
                  <Counter to={s.stat_value ?? 0} suffix="+" />
                </div>
                <div className="mt-1 max-w-[14rem] text-sm text-[#3d4f72]">{s.title}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Who we are, with the logo */}
      <section className="bg-[#f3f6fc]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="mx-auto w-full max-w-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt={`${site.name} logo`}
              width={640}
              height={640}
              loading="lazy"
              className="h-auto w-full drop-shadow-[0_20px_30px_rgba(14,35,71,0.25)]"
            />
          </div>
          <div>
            <h2 className="display max-w-xl text-3xl font-bold text-[#0e2347] md:text-4xl">
              {intro.title}
            </h2>
            {intro.text.map((p) => (
              <p key={p} className="mt-4 max-w-xl text-lg text-[#3d4f72]">
                {p}
              </p>
            ))}
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="border-l-2 border-[#f2a900] pl-4">
                <h3 className="display text-lg font-semibold text-[#0e2347]">For students</h3>
                <p className="mt-1 text-sm text-[#3d4f72]">
                  Choose a course and college that fit your marks and your budget.
                </p>
                <Link href="/students" className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline">
                  Explore student services
                </Link>
              </div>
              <div className="border-l-2 border-[#f2a900] pl-4">
                <h3 className="display text-lg font-semibold text-[#0e2347]">For job seekers</h3>
                <p className="mt-1 text-sm text-[#3d4f72]">
                  Search, apply and get hired, with a resume and interview skills that stand out.
                </p>
                <Link href="/jobs" className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline">
                  Explore job services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">
            Whether you are studying or job hunting, we start by listening.
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal>
              <ServicePanel s={services.student} dark />
            </Reveal>
            <Reveal delay={120}>
              <ServicePanel s={services.job} dark={false} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Latest vacancies (managed in Admin > Job vacancies) */}
      {vacancies.length > 0 && (
        <section className="bg-[#f3f6fc]">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
                Latest job vacancies
              </h2>
              <Link href="/vacancies" className="font-medium text-blue-700 hover:underline">
                See all vacancies
              </Link>
            </div>
            <ul className="mt-10 space-y-4">
              {vacancies.map((v) => (
                <li
                  key={v.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#d6e0f2] bg-white p-4 sm:flex-nowrap sm:p-5"
                >
                  {v.image_url ? (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#d6e0f2] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={v.image_url}
                        alt={`${v.company} logo`}
                        loading="lazy"
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>
                  ) : (
                    <div className="display flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#0e2347] text-lg font-bold text-[#f2a900]">
                      {initials(v.company)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="display break-words text-lg font-semibold text-[#0e2347]">
                      {v.title}
                    </h3>
                    <p className="text-sm text-[#3d4f72]">
                      {v.company}
                      {v.location ? ` | ${v.location}` : ''}
                      {v.job_type ? ` | ${v.job_type}` : ''}
                    </p>
                    {v.last_date && (
                      <p className="mt-0.5 text-xs text-[#3d4f72]">
                        Last date:{' '}
                        {parseDate(v.last_date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                  <a
                    href={waLink(`Hello, I want to apply for ${v.title} at ${v.company}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn shrink-0 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Apply through us
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Colleges (managed in Admin > Colleges) */}
      {colleges.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
                Colleges we guide students into
              </h2>
              <Link href="/colleges" className="font-medium text-blue-700 hover:underline">
                See all colleges
              </Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {colleges.map((c, i) => (
                <Reveal key={c.id} delay={i * 100}>
                  <Link
                    href="/colleges"
                    className="card block h-full overflow-hidden rounded-2xl border border-[#d6e0f2] bg-white"
                  >
                    {c.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.image_url}
                        alt={c.name}
                        loading="lazy"
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="dots flex h-44 items-center justify-center bg-[#0e2347] text-[#f2a900]">
                        <Icon name="graduation" className="h-12 w-12" strokeWidth={1.25} />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="display text-lg font-semibold text-[#0e2347]">{c.name}</h3>
                      <p className="mt-1 text-sm text-[#3d4f72]">
                        {[c.location, c.college_type].filter(Boolean).join(' | ')}
                      </p>
                      {c.courses && (
                        <p className="mt-2 line-clamp-2 text-sm text-[#3d4f72]">{c.courses}</p>
                      )}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Statement */}
      <section className="bg-[#f2a900]">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="display max-w-4xl text-3xl font-bold leading-[1.1] text-[#0e2347] md:text-5xl">
            Nobody can promise you a seat or a job. We can make sure you choose with full
            information.
          </p>
        </div>
      </section>

      {/* Promises */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
              What you can expect from us
            </h2>
            <p className="mt-4 max-w-md text-[#3d4f72]">
              Choosing a college or a job is a big decision. These are the rules we work by.
            </p>
          </div>
          <ul className="divide-y divide-[#d6e0f2] border-y border-[#d6e0f2]">
            {promises.map((p) => (
              <li key={p.title} className="flex gap-5 py-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fdf0c8] text-[#0e2347]">
                  <Icon name={p.icon} className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="display text-xl font-semibold text-[#0e2347]">{p.title}</h3>
                  <p className="mt-1 max-w-xl text-[#3d4f72]">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What to bring */}
      <section className="bg-[#f3f6fc]">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">
            What to bring to your first session
          </h2>
          <p className="mt-4 max-w-xl text-[#3d4f72]">
            Do not worry if you do not have everything. Come anyway, and we will tell you what
            is missing.
          </p>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {(
              [
                ['student', 'If you are a student', 'graduation'],
                ['job', 'If you are a job seeker', 'briefcase'],
              ] as const
            ).map(([key, label, icon]) => (
              <div key={key}>
                <h3 className="display flex items-center gap-3 text-xl font-semibold text-[#0e2347]">
                  <Icon name={icon} className="h-6 w-6 text-blue-700" />
                  {label}
                </h3>
                <ul className="mt-4 divide-y divide-[#d6e0f2] border-y border-[#d6e0f2]">
                  {checklist[key].map((item) => (
                    <li key={item} className="flex gap-3 py-3 text-[#3d4f72]">
                      <Icon name="badge" className="mt-0.5 h-5 w-5 shrink-0 text-[#138a49]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Success stories (managed in Admin > Achievements) */}
      {stories.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
                Recent success stories
              </h2>
              <Link href="/achievements" className="font-medium text-blue-700 hover:underline">
                See all achievements
              </Link>
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {stories.map((a, i) => (
                <Reveal key={a.id} delay={i * 100}>
                  <article className="h-full rounded-2xl bg-[#f3f6fc] p-5">
                    {a.image_url && (
                      <div className="mb-4 overflow-hidden rounded-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={a.image_url}
                          alt={a.title}
                          loading="lazy"
                          className="h-52 w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-sm text-[#3d4f72]">
                      {categoryLabel[a.category ?? 'general'] ?? 'Highlight'}
                    </p>
                    <h3 className="display mt-1 text-xl font-semibold text-[#0e2347]">
                      {a.title}
                    </h3>
                    {a.description && <p className="mt-2 text-[#3d4f72]">{a.description}</p>}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WhatsApp channel */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#d6e0f2] bg-[#f3f6fc] p-8 md:p-10">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#138a49] text-white">
                <Icon name="chat" className="h-6 w-6" />
              </span>
              <div>
                <h2 className="display text-2xl font-bold text-[#0e2347]">
                  Get new vacancies and college updates on WhatsApp
                </h2>
                <p className="mt-1 max-w-xl text-[#3d4f72]">
                  Follow our channel to see new job openings and admission updates as soon as we
                  post them.
                </p>
              </div>
            </div>
            <a
              href={whatsappChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="btn rounded-lg bg-[#138a49] px-6 py-3 font-semibold text-white"
            >
              Join our WhatsApp channel
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#d6e0f2] bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-24">
          <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
            Questions families ask us
          </h2>
          <div className="mt-8 border-t border-[#d6e0f2]">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-[#d6e0f2] py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#0e2347] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="text-2xl font-normal leading-none transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-[#3d4f72]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-[#f3f6fc]">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div className="dots grid gap-10 rounded-3xl bg-[#0e2347] p-8 text-white md:p-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="display text-3xl font-bold md:text-4xl">
                Talk to a counsellor before you decide anything.
              </h2>
              <p className="mt-4 max-w-md text-blue-100">
                Pick a time that suits you. Bring your marks, your questions, and your family if
                you like.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className={btnGold}>
                  Book free counselling
                </Link>
                <a href={telLink} className={btnGhostDark}>
                  Call {site.phone}
                </a>
              </div>
            </div>

            <dl className="space-y-5">
              {[
                { icon: 'pin', label: 'Visit us', value: site.address },
                { icon: 'clock', label: 'Opening hours', value: HOURS_TEXT },
                { icon: 'mail', label: 'Email', value: site.email },
              ].map((r) => (
                <div key={r.label} className="flex gap-4">
                  <Icon
                    name={r.icon as 'pin' | 'clock' | 'mail'}
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#f2a900]"
                  />
                  <div>
                    <dt className="text-sm text-blue-200">{r.label}</dt>
                    <dd className="mt-0.5 text-base">{r.value}</dd>
                  </div>
                </div>
              ))}
              <div className="flex gap-4">
                <Icon name="chat" className="mt-0.5 h-6 w-6 shrink-0 text-[#f2a900]" />
                <div>
                  <dt className="text-sm text-blue-200">WhatsApp</dt>
                  <dd className="mt-0.5 text-base">
                    <a
                      href={waLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[#f2a900]"
                    >
                      Message us on WhatsApp
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  )
}