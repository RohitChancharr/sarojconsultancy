'use client'
import { useEffect, useId, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/Icon'
import {
  COURSE_GROUPS,
  CLOSED_DAYS_LABEL,
  CLOSING_HOUR,
  MAX_DAYS_AHEAD,
  toDateString,
  parseDate,
  isClosedDay,
} from '@/lib/booking'
import { newId, notifyNew } from '@/lib/notify'
import { telLink } from '@/lib/contact'
import { site } from '@/lib/site'

type ApptType = 'student' | 'job'

const field =
  'w-full rounded-lg border border-[#c5d3ea] bg-white px-3 py-2.5 text-sm text-[#0e2347] placeholder:text-[#7a89a6] transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 [color-scheme:light]'

const dayLabel = (d: string) =>
  parseDate(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

const longDate = (d: string) =>
  parseDate(d).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

export default function QuickBooking({
  type: typeProp,
  onBooked,
  bare = false,
}: {
  type?: ApptType
  onBooked?: () => void
  bare?: boolean
}) {
  const uid = useId()
  const [type, setType] = useState<ApptType>(typeProp ?? 'student')
  const [course, setCourse] = useState('')
  const [date, setDate] = useState('')
  const [days, setDays] = useState<string[]>([])
  const [dateError, setDateError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState<{ name: string; date: string; type: ApptType } | null>(null)

  // Follow the hero's Student / Job switch
  useEffect(() => {
    if (typeProp) setType(typeProp)
  }, [typeProp])

  // The next few open days, shown as quick buttons
  useEffect(() => {
    const n = new Date()
    const nowH = n.getHours() + n.getMinutes() / 60
    const out: string[] = []
    for (let i = 0; out.length < 6 && i < MAX_DAYS_AHEAD; i++) {
      const ds = toDateString(new Date(n.getFullYear(), n.getMonth(), n.getDate() + i))
      if (isClosedDay(ds)) continue
      if (i === 0 && nowH >= CLOSING_HOUR) continue
      out.push(ds)
    }
    setDays(out)
  }, [])

  const now = new Date()
  const today = toDateString(now)
  const maxDate = toDateString(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + MAX_DAYS_AHEAD)
  )
  const nowHours = now.getHours() + now.getMinutes() / 60

  function pickDate(value: string) {
    setDate(value)
    setDateError('')
    setError('')
    if (!value) return
    if (value < today) return setDateError('Please choose today or a future date.')
    if (isClosedDay(value))
      return setDateError(`We are closed on ${CLOSED_DAYS_LABEL}. Please choose another day.`)
    if (value === today && nowHours >= CLOSING_HOUR)
      return setDateError('Counselling hours are over for today. Please choose another day.')
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const form = new FormData(e.currentTarget)
    if (form.get('company')?.toString()) return // hidden spam trap: real people never fill it

    const name = form.get('name')?.toString().trim() ?? ''
    const phone = form.get('phone')?.toString().trim() ?? ''
    const email = form.get('email')?.toString().trim() ?? ''

    if (!date || dateError) return setError('Please choose a day.')
    if (name.length < 2) return setError('Please enter your full name.')
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) return setError('Please enter a valid phone number.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError('Please enter a valid email. We send your confirmation there.')

    setSubmitting(true)
    const supabase = createClient()
    const id = newId()
    const { error: insertError } = await supabase.from('appointments').insert({
      id,
      type,
      course: type === 'student' && course ? course : null,
      name,
      phone,
      email,
      appointment_date: date,
      message: null,
      status: 'pending',
    })
    setSubmitting(false)

    if (insertError) {
      setError('Something went wrong. Please try again or call us.')
      return
    }

    notifyNew('appointment', id)
    setDone({ name, date, type })
    onBooked?.()
  }

  function reset() {
    setDone(null)
    setCourse('')
    setDate('')
    setError('')
    setDateError('')
  }

  const shell = bare
    ? 'p-5 sm:p-6 text-[#0e2347]'
    : 'rounded-2xl bg-white p-5 text-[#0e2347] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-6'

  if (done) {
    return (
      <div className={`${shell} pop-in text-center`}>
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f2a900] text-[#0e2347]">
          <Icon name="badge" className="h-6 w-6" />
        </span>
        <h2 className="display mt-4 text-xl font-bold">Appointment requested</h2>
        <p className="mt-2 text-sm text-[#3d4f72]">
          Thank you, {done.name}. We will call or message you to confirm and tell you the time.
          If you do not see our email, please check your spam folder.
        </p>
        <dl className="mt-5 space-y-2 rounded-xl bg-[#f3f6fc] p-4 text-left text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-[#3d4f72]">Service</dt>
            <dd className="font-medium">
              {done.type === 'student' ? 'Student consultancy' : 'Job consultancy'}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#3d4f72]">Date</dt>
            <dd className="text-right font-medium">{longDate(done.date)}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={reset}
          className="btn mt-5 rounded-lg border border-[#0e2347]/25 px-5 py-2.5 text-sm font-semibold"
        >
          Book another appointment
        </button>
      </div>
    )
  }

  return (
    <div className={shell}>
      <h2 className="display text-xl font-bold">Book free counselling</h2>
      <p className="mt-1 text-sm text-[#3d4f72]">
        Takes about a minute. We confirm the day and tell you the time by phone or message.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Service */}
        <div
          role="group"
          aria-label="Service"
          className="grid grid-cols-2 gap-1 rounded-xl bg-[#f3f6fc] p-1 text-sm font-medium"
        >
          {(['student', 'job'] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={type === k}
              onClick={() => setType(k)}
              className={`rounded-lg py-2 transition-colors duration-200 ${
                type === k ? 'bg-[#0e2347] text-white' : 'text-[#3d4f72] hover:text-[#0e2347]'
              }`}
            >
              {k === 'student' ? 'Student' : 'Job seeker'}
            </button>
          ))}
        </div>

        {type === 'student' && (
          <div>
            <label htmlFor={`${uid}-course`} className="sr-only">
              Course you are interested in
            </label>
            <select
              id={`${uid}-course`}
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className={field}
            >
              <option value="">Course (not sure yet)</option>
              {COURSE_GROUPS.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.courses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        )}

        {/* Day */}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Pick a day</legend>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {days.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={date === d}
                onClick={() => pickDate(d)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-sm font-medium transition-all duration-200 active:scale-95 ${
                  date === d
                    ? 'border-[#f2a900] bg-[#f2a900] text-[#0e2347]'
                    : 'border-[#c5d3ea] bg-white text-[#0e2347] hover:border-blue-500'
                }`}
              >
                {dayLabel(d)}
              </button>
            ))}
          </div>
          <label htmlFor={`${uid}-date`} className="mt-2 block text-xs text-[#3d4f72]">
            Or choose another date
          </label>
          <input
            id={`${uid}-date`}
            type="date"
            value={date}
            min={today}
            max={maxDate}
            onChange={(e) => pickDate(e.target.value)}
            className={`${field} mt-1`}
          />
          {dateError && <p className="mt-2 text-sm text-red-700">{dateError}</p>}
        </fieldset>

        {/* Details */}
        <div className="space-y-3">
          <input
            name="name"
            required
            autoComplete="name"
            aria-label="Full name"
            placeholder="Full name *"
            className={field}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              aria-label="Phone number"
              placeholder="Phone number *"
              className={field}
            />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-label="Email"
              placeholder="Email *"
              className={field}
            />
          </div>
          {/* Hidden spam trap */}
          <input
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn w-full rounded-lg bg-blue-700 py-3 font-semibold text-white disabled:opacity-60"
        >
          {submitting ? 'Booking...' : 'Request appointment'}
        </button>

        <p className="text-center text-xs text-[#3d4f72]">
          Prefer to talk?{' '}
          <a href={telLink} className="font-semibold text-blue-700 underline underline-offset-2">
            Call {site.phone}
          </a>
        </p>
      </form>
    </div>
  )
}