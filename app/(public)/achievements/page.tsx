import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import Reveal from '@/components/Reveal'
import Counter from '@/components/Counter'
import { createClient } from '@/lib/supabase/server'

export const metadata = {
  title: 'Achievements',
  description: 'Students admitted, job seekers placed, and the success stories behind the numbers.',
}

type Highlight = {
  id: string
  title: string
  description: string | null
  category: string | null
  image_url: string | null
  stat_value: number | null
}

const categoryLabel: Record<string, string> = {
  student: 'Student success',
  job: 'Career success',
  general: 'Highlight',
}

async function getItems(): Promise<Highlight[]> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('achievements')
      .select('id, title, description, category, image_url, stat_value')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
    return (data ?? []) as Highlight[]
  } catch {
    return []
  }
}

export default async function AchievementsPage() {
  const items = await getItems()
  const stats = items.filter((i) => i.stat_value !== null)
  const stories = items.filter((i) => i.stat_value === null)

  return (
    <>
      <PageHeader
        icon="trophy"
        title="Our achievements"
        subtitle="The numbers matter, but the stories behind them matter more."
      />

      {stats.length > 0 && (
        <section className="border-b border-[#d6e0f2] bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-14 gap-y-8 px-4 py-12">
            {stats.map((s) => (
              <div key={s.id} className="max-w-[16rem]">
                <div className="display text-5xl font-bold text-[#0e2347]">
                  <Counter to={s.stat_value ?? 0} suffix="+" />
                </div>
                <div className="mt-1 font-medium text-[#0e2347]">{s.title}</div>
                {s.description && (
                  <p className="mt-1 text-sm text-[#3d4f72]">{s.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
            Success stories
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 100}>
                <article>
                  {a.image_url && (
                    <div className="mb-4 overflow-hidden rounded-2xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={a.image_url}
                        alt={a.title}
                        loading="lazy"
                        className="h-56 w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="text-sm text-[#3d4f72]">
                    {categoryLabel[a.category ?? 'general'] ?? 'Highlight'}
                  </p>
                  <h3 className="display mt-1 text-xl font-semibold text-[#0e2347]">{a.title}</h3>
                  {a.description && <p className="mt-2 text-[#3d4f72]">{a.description}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {items.length === 0 && (
        <p className="px-4 py-24 text-center text-[#3d4f72]">
          Achievements will appear here soon.
        </p>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-16 md:pb-24">
        <div className="dots flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#0e2347] p-8 text-white md:p-12">
          <div>
            <h2 className="display text-3xl font-bold md:text-4xl">Be our next success story.</h2>
            <p className="mt-3 max-w-md text-blue-100">
              Book a free counselling session and tell us where you want to get to.
            </p>
          </div>
          <Link
            href="/book"
            className="btn rounded-lg bg-[#f2a900] px-6 py-3 font-semibold text-[#0e2347]"
          >
            Book free counselling
          </Link>
        </div>
      </section>
    </>
  )
}