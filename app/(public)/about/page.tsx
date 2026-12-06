import PageHeader from '@/components/PageHeader'
import Icon from '@/components/Icon'
import { site } from '@/lib/site'
import { HOURS_TEXT } from '@/lib/booking'
import { about, team } from '@/lib/home-content'
import { images } from '@/lib/images'
import { telLink, waLink } from '@/lib/contact'
import { btnGold } from '@/components/ui'

export const metadata = {
  title: 'About Us',
  description: `Meet the team at ${site.name} and learn how we work.`,
}

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

export default function AboutPage() {
  const mapQuery = encodeURIComponent(site.address)

  return (
    <>
      <PageHeader
        title="About us"
        subtitle={`${site.name} helps students and job seekers make big decisions with clear, honest advice.`}
        icon="users"
      />

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">Who we are</h2>
        <div>
          <div className="space-y-4 text-lg text-[#3d4f72]">
            {about.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {images.about && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={images.about}
              alt={`The ${site.name} team`}
              loading="lazy"
              className="mt-10 h-72 w-full rounded-2xl object-cover md:h-96"
            />
          )}
        </div>
      </section>

      <section className="bg-[#f3f6fc]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="dots rounded-3xl bg-[#0e2347] p-8 text-white md:p-10">
            <Icon name="compass" className="h-8 w-8 text-[#f2a900]" />
            <h3 className="display mt-4 text-2xl font-bold">Our mission</h3>
            <p className="mt-3 text-blue-100">{about.mission}</p>
          </div>
          <div className="rounded-3xl border border-[#d6e0f2] bg-white p-8 md:p-10">
            <Icon name="search" className="h-8 w-8 text-blue-700" />
            <h3 className="display mt-4 text-2xl font-bold text-[#0e2347]">Our vision</h3>
            <p className="mt-3 text-[#3d4f72]">{about.vision}</p>
          </div>
        </div>
      </section>

      {team.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">
            The people you will talk to
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m, i) => (
              <div key={`${m.name}-${i}`} className="flex items-center gap-4">
                {images.team[i] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images.team[i]}
                    alt={m.name}
                    loading="lazy"
                    className="h-20 w-20 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="display flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#0e2347] text-2xl font-bold text-[#f2a900]">
                    {initials(m.name)}
                  </div>
                )}
                <div>
                  <div className="font-semibold text-[#0e2347]">{m.name}</div>
                  <div className="text-sm text-[#3d4f72]">{m.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-[#f3f6fc]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">Visit us</h2>
            <dl className="mt-8 space-y-5">
              {[
                { icon: 'pin', label: 'Address', value: site.address },
                { icon: 'clock', label: 'Opening hours', value: HOURS_TEXT },
                { icon: 'mail', label: 'Email', value: site.email },
              ].map((r) => (
                <div key={r.label} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700">
                    <Icon name={r.icon as 'pin' | 'clock' | 'mail'} className="h-5 w-5" />
                  </span>
                  <div>
                    <dt className="text-sm text-[#3d4f72]">{r.label}</dt>
                    <dd className="text-lg text-[#0e2347]">{r.value}</dd>
                  </div>
                </div>
              ))}
              <div className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700">
                  <Icon name="phone" className="h-5 w-5" />
                </span>
                <div>
                  <dt className="text-sm text-[#3d4f72]">Phone</dt>
                  <dd className="text-lg text-[#0e2347]">
                    <a href={telLink} className="hover:underline">
                      {site.phone}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white"
              >
                Get directions
              </a>
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn rounded-lg border border-[#0e2347]/25 bg-white px-6 py-3 font-semibold text-[#0e2347]"
              >
                WhatsApp us
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#d6e0f2] bg-white">
            <iframe
              title={`Map showing ${site.address}`}
              src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full md:h-[26rem]"
            />
          </div>
        </div>
      </section>
    </>
  )
}