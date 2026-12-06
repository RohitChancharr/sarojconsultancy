'use client'
import { useState } from 'react'
import Icon from '@/components/Icon'
import QuickBooking from '@/components/QuickBooking'
import { heroModes, type HeroMode } from '@/lib/home-content'
import { HOURS_TEXT } from '@/lib/booking'
import { btnGold, btnGhostDark } from '@/components/ui'
import { site } from '@/lib/site'
import { telLink, waLink } from '@/lib/contact'

const rise = (i: number) => ({ '--i': i }) as React.CSSProperties

export default function HomeHero() {
  const [mode, setMode] = useState<HeroMode>('student')
  const m = heroModes[mode]

  return (
    <>
      {/* Hero: message on the left, booking form on the right */}
      <section className="dots relative overflow-hidden bg-[#0e2347] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/2 hidden h-[40rem] w-[40rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div
              role="group"
              aria-label="What are you looking for?"
              className="hero-rise inline-flex rounded-full border border-white/20 bg-white/10 p-1 text-sm font-medium"
              style={rise(0)}
            >
              {(['student', 'job'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMode(k)}
                  aria-pressed={mode === k}
                  className={`rounded-full px-5 py-2 transition-colors duration-200 ${
                    mode === k ? 'bg-[#f2a900] text-[#0e2347]' : 'text-blue-100 hover:text-white'
                  }`}
                >
                  {heroModes[k].tab}
                </button>
              ))}
            </div>

            <h1
              key={`h-${mode}`}
              className="display hero-rise mt-7 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.5rem]"
              style={rise(1)}
            >
              {m.headline}
            </h1>
            <p
              key={`p-${mode}`}
              className="hero-rise mt-5 max-w-xl text-lg text-blue-100"
              style={rise(2)}
            >
              {m.text}
            </p>

            <div className="hero-rise mt-8 flex flex-wrap gap-3" style={rise(3)}>
              {/* On phones the form is below, so this button scrolls to it */}
              <a href="#quick-book" className={`${btnGold} lg:hidden`}>
                {m.cta}
              </a>
              <a href={telLink} className={btnGhostDark}>
                Call {site.phone}
              </a>
              <a
                href={waLink(m.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={btnGhostDark}
              >
                WhatsApp us
              </a>
            </div>
            <p className="hero-rise mt-4 text-sm text-blue-200" style={rise(4)}>
              Open {HOURS_TEXT}. {site.address}.
            </p>
          </div>

          <div id="quick-book" className="hero-rise scroll-mt-24" style={rise(2)}>
            <QuickBooking type={mode} />
          </div>
        </div>
      </section>

      {/* The path (follows the Student / Job switch above) */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">
            {m.pathTitle}
          </h2>
          <p className="mt-3 max-w-xl text-[#3d4f72]">
            Five steps, in order. You always know what comes next.
          </p>

          <ol key={mode} className="mt-12 grid gap-8 md:grid-cols-5 md:gap-4">
            {m.steps.map((s, i) => (
              <li
                key={s.title}
                className="hero-rise relative flex gap-4 md:block"
                style={rise(i)}
              >
                {i < m.steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1.75rem] left-5 top-11 w-px bg-[#d6e0f2] md:bottom-auto md:left-12 md:right-[-1rem] md:top-5 md:h-px md:w-auto"
                  />
                )}
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    i === 0 ? 'bg-[#f2a900] text-[#0e2347]' : 'bg-[#0e2347] text-white'
                  }`}
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <div className="md:mt-4">
                  <div className="font-semibold text-[#0e2347]">
                    {s.title}
                    {i === 0 && (
                      <span className="ml-2 rounded-full bg-[#fdf0c8] px-2 py-0.5 text-xs font-semibold">
                        {m.startTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#3d4f72]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div
            key={`goal-${mode}`}
            className="hero-rise mt-12 flex items-center gap-4 rounded-2xl bg-[#fdf0c8] p-5 text-[#0e2347]"
            style={rise(6)}
          >
            <Icon name={m.goalIcon} className="h-9 w-9 shrink-0" />
            <div>
              <div className="font-semibold">{m.goalTitle}</div>
              <div className="text-sm text-[#3d4f72]">{m.goalText}</div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}