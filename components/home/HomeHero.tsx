'use client'
import Link from 'next/link'
import { useState } from 'react'
import Icon from '@/components/Icon'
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
    <section className="dots relative overflow-hidden bg-[#0e2347] text-white">
      {/* Decorative rings behind the path card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/2 hidden h-[40rem] w-[40rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-1/2 hidden h-[28rem] w-[28rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        {/* Left */}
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
                  mode === k
                    ? 'bg-[#f2a900] text-[#0e2347]'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                {heroModes[k].tab}
              </button>
            ))}
          </div>

          <h1
            key={`h-${mode}`}
            className="display hero-rise mt-7 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.75rem]"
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
            <Link href={`/book?type=${mode}`} className={btnGold}>
              {m.cta}
            </Link>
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

        {/* Right: the path */}
        <div
          className="hero-rise rounded-2xl bg-white p-6 text-[#0e2347] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-8"
          style={rise(2)}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="display text-xl font-semibold">{m.pathTitle}</h2>
            <span className="flex items-center gap-1.5 rounded-full bg-[#e8effb] px-3 py-1 text-xs font-medium text-[#3d4f72]">
              <Icon name="pin" className="h-3.5 w-3.5" />
              You are here
            </span>
          </div>

          <ol key={mode} className="mt-6">
            {m.steps.map((s, i) => (
              <li
                key={s.title}
                className="hero-rise relative flex gap-4 pb-5"
                style={rise(i + 2)}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-[#d6e0f2]"
                />
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    i === 0 ? 'bg-[#f2a900] text-[#0e2347]' : 'bg-[#0e2347] text-white'
                  }`}
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <div className="pt-0.5">
                  <div className="font-semibold">
                    {s.title}
                    {i === 0 && (
                      <span className="ml-2 rounded-full bg-[#fdf0c8] px-2 py-0.5 text-xs font-semibold">
                        {m.startTag}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#3d4f72]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div
            key={`goal-${mode}`}
            className="hero-rise flex items-center gap-4 rounded-xl bg-[#fdf0c8] p-4"
            style={rise(m.steps.length + 2)}
          >
            <Icon name={m.goalIcon} className="h-8 w-8 shrink-0" />
            <div>
              <div className="font-semibold">{m.goalTitle}</div>
              <div className="text-sm text-[#3d4f72]">{m.goalText}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}