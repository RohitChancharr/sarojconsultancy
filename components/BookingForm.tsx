'use client'
import { useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon, { type IconName } from '@/components/Icon'
import {
  SLOTS,
  CLOSED_DAYS_LABEL,
  MAX_DAYS_AHEAD,
  COURSE_GROUPS,
  OTHER_COURSE,
  HOURS_TEXT,
  toDateString,
  parseDate,
  isClosedDay,
} from '@/lib/booking'
import { newId, notifyNew } from '@/lib/notify'
import { site } from '@/lib/site'
import { telLink } from '@/lib/contact'
import { btnGold } from '@/components/ui'

type ApptType = 'student' | 'job'
type Confirmation = {
  type: ApptType
  name: string
  date: string
  slot: string
  course: string | null
}

const field =
  'w-full rounded-lg border border-[#c5d3ea] bg-white px-3 py-2.5 text-[#0e2347] placeholder:text-[#7a89a6] transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 [color-scheme:light]'

const types: { value: ApptType; title: string; text: string; icon: IconName }[] = [
  { value: 'student', title: 'Student consultancy', text: 'Courses, admissions, visa', icon: 'graduation' },
  { value: 'job', title: 'Job consultancy', text: 'Resume, interviews, placement', icon: 'briefcase' },
]

const prettyShort = (d: string) =>
  parseDate(d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const prettyLong = (d: string) =>
  parseDate(d).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

function Step({
  n,
  title,
  children,
}: {
  n: number
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-[#d6e0f2] bg-white p-5 text-[#0e2347] sm:p-6">
      <h3 className="flex items-center gap-3 font-semibold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0e2347] text-sm font-bold text-white">
          {n}
        </span>
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function BookingForm({ defaultType }: { defaultType?: ApptType }) {
  const [type, setType] = useState<ApptType>(defaultType ?? 'student')
  const [course, setCourse] = useState('')
  const [otherCourse, setOtherCourse] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [booked, setBooked] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [dateError, setDateError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState<Confirmation | null>(null)
  const latestDate = useRef('')

  const now = new Date()
  const today = toDateString(now)
  const maxDate = toDateString(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + MAX_DAYS_AHEAD)
  )
  const nowHours = now.getHours() + now.getMinutes() / 60

  async function loadBooked(d: string) {
    latestDate.current = d
    setLoadingSlots(true)
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_booked_slots', { d })
    if (latestDate.current !== d) return // the user picked another date meanwhile
    if (error) {
      setDateError('Could not load available times. Please try again.')
      setBooked([])
    } else {
      setBooked((data ?? []).map((r: { time_slot: string }) => r.time_slot))
    }
    setLoadingSlots(false)
  }

  function handleDateChange(value: string) {
    setDate(value)
    setSlot('')
    setDateError('')
    setError('')
    if (!value) {
      setBooked([])
      return
    }
    if (value < today) {
      setDateError('Please choose today or a future date.')
      setBooked([])
      return
    }
    if (isClosedDay(value)) {
      setDateError(`We are closed on ${CLOSED_DAYS_LABEL}. Please choose another day.`)
      setBooked([])
      return
    }
    loadBooked(value)
  }

  const isUnavailable = (s: { label: string; hour: number }) =>
    booked.includes(s.label) || (date === today && nowHours >= s.hour)

  const allTaken = SLOTS.every(isUnavailable)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const form = new FormData(e.currentTarget)
    const name = form.get('name')?.toString().trim() ?? ''
    const phone = form.get('phone')?.toString().trim() ?? ''
    const email = form.get('email')?.toString().trim() ?? ''
    const message = form.get('message')?.toString().trim() || null

    let courseValue: string | null = null
    if (type === 'student') {
      if (!course) return setError('Please select a course.')
      courseValue = course === OTHER_COURSE ? otherCourse.trim() : course
      if (courseValue.length < 2) return setError('Please type the course name.')
    }

    if (!date || dateError) return setError('Please choose a valid date.')
    if (!slot) return setError('Please select a time slot.')
    if (name.length < 2) return setError('Please enter your full name.')
    if (!/^[0-9+\-\s]{10,15}$/.test(phone))
      return setError('Please enter a valid phone number.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError('Please enter a valid email. We send your confirmation there.')

    setSubmitting(true)
    const supabase = createClient()
    const id = newId()
    const { error: insertError } = await supabase.from('appointments').insert({
      id,
      type,
      course: courseValue,
      name,
      phone,
      email,
      appointment_date: date,
      time_slot: slot,
      message,
      status: 'pending',
    })
    setSubmitting(false)

    if (insertError) {
      if (insertError.code === '23505') {
        setError('Sorry, that time was just booked by someone else. Please pick another.')
        setSlot('')
        loadBooked(date)
        return
      }
      setError('Something went wrong. Please try again or call us.')
      return
    }

    notifyNew('appointment', id)
    setConfirmed({ type, name, date, slot, course: courseValue })
  }

  function reset() {
    setConfirmed(null)
    setCourse('')
    setOtherCourse('')
    setDate('')
    setSlot('')
    setBooked([])
    setError('')
    setDateError('')
  }

  /* ---------- Confirmation screen ---------- */
  if (confirmed) {
    const rows: [string, string | null][] = [
      ['Service', confirmed.type === 'student' ? 'Student consultancy' : 'Job consultancy'],
      ['Course', confirmed.course],
      ['Date', prettyLong(confirmed.date)],
      ['Time', confirmed.slot],
    ]
    return (
      <div className="pop-in dots mx-auto max-w-2xl rounded-3xl bg-[#0e2347] p-8 text-center text-white md:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f2a900] text-[#0e2347]">
          <Icon name="badge" className="h-7 w-7" />
        </span>
        <h2 className="display mt-5 text-3xl font-bold">Appointment requested</h2>
        <p className="mt-2 text-blue-100">
          Thank you, {confirmed.name}. We will call or message you to confirm.
        </p>
        <dl className="mx-auto mt-8 max-w-sm space-y-3 text-left">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-white/15 pb-3">
                <dt className="text-blue-200">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
        </dl>
        <button onClick={reset} className={`${btnGold} mt-8`}>
          Book another appointment
        </button>
      </div>
    )
  }

  /* ---------- Live summary ---------- */
  const chosenCourse =
    type === 'student' ? (course === OTHER_COURSE ? otherCourse.trim() : course) : ''

  const summary: { icon: IconName; label: string; value: string }[] = [
    {
      icon: type === 'student' ? 'graduation' : 'briefcase',
      label: 'Service',
      value: type === 'student' ? 'Student consultancy' : 'Job consultancy',
    },
    ...(type === 'student'
      ? [{ icon: 'list' as IconName, label: 'Course', value: chosenCourse }]
      : []),
    { icon: 'calendar', label: 'Date', value: date && !dateError ? prettyShort(date) : '' },
    { icon: 'clock', label: 'Time', value: slot },
  ]

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Service + course */}
        <Step n={1} title="What do you need help with?">
          <div className="grid gap-3 sm:grid-cols-2">
            {types.map((t) => {
              const on = type === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setType(t.value)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200 active:scale-[0.98] ${
                    on
                      ? 'border-[#0e2347] bg-[#0e2347] text-white'
                      : 'border-[#c5d3ea] bg-white text-[#0e2347] hover:border-blue-500'
                  }`}
                >
                  <Icon
                    name={t.icon}
                    className={`mt-0.5 h-6 w-6 shrink-0 ${on ? 'text-[#f2a900]' : 'text-blue-700'}`}
                  />
                  <span>
                    <span className="block font-semibold">{t.title}</span>
                    <span className={`block text-sm ${on ? 'text-blue-100' : 'text-[#3d4f72]'}`}>
                      {t.text}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {type === 'student' && (
            <div className="pop-in mt-5">
              <label htmlFor="course" className="mb-1 block text-sm font-medium">
                Course you are interested in *
              </label>
              <select
                id="course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className={field}
              >
                <option value="">Select a course</option>
                {COURSE_GROUPS.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.courses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value={OTHER_COURSE}>Other</option>
              </select>
              {course === OTHER_COURSE && (
                <input
                  value={otherCourse}
                  onChange={(e) => setOtherCourse(e.target.value)}
                  placeholder="Type the course name"
                  maxLength={80}
                  className={`${field} pop-in mt-3`}
                />
              )}
            </div>
          )}
        </Step>

        {/* 2. Date */}
        <Step n={2} title="Choose a date">
          <label htmlFor="appt-date" className="sr-only">
            Appointment date
          </label>
          <input
            id="appt-date"
            type="date"
            value={date}
            min={today}
            max={maxDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className={`${field} sm:max-w-xs`}
          />
          {dateError && <p className="mt-2 text-sm text-red-700">{dateError}</p>}
        </Step>

        {/* 3. Time */}
        {date && !dateError && (
          <div className="pop-in">
            <Step n={3} title="Pick a time">
              {loadingSlots ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {SLOTS.map((s) => (
                    <div key={s.label} className="h-11 animate-pulse rounded-lg bg-[#e8effb]" />
                  ))}
                </div>
              ) : allTaken ? (
                <p className="rounded-lg bg-[#fdf0c8] p-3 text-sm text-[#0e2347]">
                  All times are taken on this day. Please choose another date.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {SLOTS.map((s) => {
                      const off = isUnavailable(s)
                      const on = slot === s.label
                      return (
                        <button
                          key={s.label}
                          type="button"
                          disabled={off}
                          aria-pressed={on}
                          onClick={() => setSlot(s.label)}
                          className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                            off
                              ? 'cursor-not-allowed border-[#e3e9f4] bg-[#f3f6fc] text-[#9aa7c0] line-through'
                              : on
                              ? 'scale-[1.03] border-[#f2a900] bg-[#f2a900] text-[#0e2347] shadow-md'
                              : 'border-[#c5d3ea] bg-white text-[#0e2347] hover:-translate-y-0.5 hover:border-blue-500 hover:bg-[#e8effb] active:scale-95'
                          }`}
                        >
                          {s.label}
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-3 text-xs text-[#3d4f72]">
                    Crossed-out times are already booked.
                  </p>
                </>
              )}
            </Step>
          </div>
        )}

        {/* 4. Details */}
        <Step n={date && !dateError ? 4 : 3} title="Your details">
          <div className="space-y-4">
            <div>
              <label htmlFor="b-name" className="mb-1 block text-sm font-medium">
                Full name *
              </label>
              <input id="b-name" name="name" required autoComplete="name" className={field} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="b-phone" className="mb-1 block text-sm font-medium">
                  Phone number *
                </label>
                <input
                  id="b-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="b-email" className="mb-1 block text-sm font-medium">
                  Email * (your confirmation is sent here)
                </label>
                <input
                  id="b-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={field}
                />
              </div>
            </div>
            <div>
              <label htmlFor="b-message" className="mb-1 block text-sm font-medium">
                What would you like to discuss? (optional)
              </label>
              <textarea id="b-message" name="message" rows={3} className={field} />
            </div>
          </div>
        </Step>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn w-full rounded-lg bg-blue-700 py-3.5 font-semibold text-white disabled:opacity-60"
        >
          {submitting ? 'Booking...' : 'Request appointment'}
        </button>
      </form>

      {/* Live summary */}
      <aside className="dots rounded-3xl bg-[#0e2347] p-6 text-white lg:sticky lg:top-28">
        <h2 className="display text-xl font-bold">Your booking</h2>
        <dl className="mt-5 space-y-4">
          {summary.map((r) => (
            <div key={r.label} className="flex gap-3">
              <Icon name={r.icon} className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
              <div>
                <dt className="text-sm text-blue-200">{r.label}</dt>
                <dd className={r.value ? 'font-medium' : 'text-blue-300'}>
                  {r.value || 'Not chosen yet'}
                </dd>
              </div>
            </div>
          ))}
        </dl>
        <div className="mt-6 space-y-2 border-t border-white/15 pt-5 text-sm text-blue-100">
          <p>Open {HOURS_TEXT}.</p>
          <p>We confirm every booking by phone or message.</p>
          <p>
            Need help? Call{' '}
            <a href={telLink} className="font-semibold text-[#f2a900] underline underline-offset-4">
              {site.phone}
            </a>
            .
          </p>
        </div>
      </aside>
    </div>
  )
}