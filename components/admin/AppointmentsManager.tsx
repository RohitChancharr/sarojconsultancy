'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SLOTS, CLOSED_DAYS_LABEL, toDateString, parseDate, isClosedDay } from '@/lib/booking'
import StatusBadge from '@/components/admin/StatusBadge'
import Dialog from '@/components/admin/Dialog'

export type Appointment = {
  id: string
  type: 'student' | 'job'
  course: string | null
  name: string
  phone: string
  email: string | null
  appointment_date: string
  time_slot: string
  message: string | null
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  created_at: string
}

type When = 'all' | 'upcoming' | 'today' | 'past'

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200'

const slotIndex = (label: string) => {
  const i = SLOTS.findIndex((s) => s.label === label)
  return i === -1 ? 99 : i
}

const prettyDate = (d: string) =>
  parseDate(d).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

/* ---------- Reschedule popup ---------- */
function RescheduleDialog({
  row,
  rows,
  today,
  onClose,
  onSave,
}: {
  row: Appointment
  rows: Appointment[]
  today: string
  onClose: () => void
  onSave: (date: string, slot: string) => Promise<string | null>
}) {
  const startsValid = row.appointment_date >= today
  const [date, setDate] = useState(startsValid ? row.appointment_date : '')
  const [slot, setSlot] = useState(startsValid ? row.time_slot : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const n = new Date()
  const nowHours = n.getHours() + n.getMinutes() / 60

  const dateProblem = !date
    ? ''
    : date < today
    ? 'Please choose today or a future date.'
    : isClosedDay(date)
    ? `Closed on ${CLOSED_DAYS_LABEL}. Please choose another day.`
    : ''

  const taken = useMemo(
    () =>
      new Set(
        rows
          .filter(
            (r) => r.id !== row.id && r.appointment_date === date && r.status !== 'cancelled'
          )
          .map((r) => r.time_slot)
      ),
    [rows, row.id, date]
  )

  const unavailable = (s: { label: string; hour: number }) =>
    taken.has(s.label) || (date === today && nowHours >= s.hour)

  async function submit() {
    if (!date) return setError('Please choose a date.')
    if (dateProblem) return setError(dateProblem)
    if (!slot) return setError('Please select a time.')
    if (date === row.appointment_date && slot === row.time_slot)
      return setError('Choose a different date or time.')
    setBusy(true)
    setError('')
    const err = await onSave(date, slot)
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <Dialog title={`Reschedule ${row.name}`} onClose={onClose}>
      <p className="mt-1 text-sm text-gray-600">
        Currently {prettyDate(row.appointment_date)}, {row.time_slot}
      </p>

      <label htmlFor="resched-date" className="mb-1 mt-4 block text-sm font-medium">
        New date
      </label>
      <input
        id="resched-date"
        type="date"
        value={date}
        min={today}
        onChange={(e) => {
          setDate(e.target.value)
          setSlot('')
          setError('')
        }}
        className={`${inputClass} sm:max-w-xs`}
      />
      {dateProblem && <p className="mt-2 text-sm text-red-600">{dateProblem}</p>}

      {date && !dateProblem && (
        <div className="mt-4">
          <div className="mb-1 text-sm font-medium">New time</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SLOTS.map((s) => {
              const off = unavailable(s)
              const selected = slot === s.label
              return (
                <button
                  key={s.label}
                  type="button"
                  disabled={off}
                  aria-pressed={selected}
                  onClick={() => setSlot(s.label)}
                  className={`rounded-lg border px-2 py-2 text-sm font-medium transition-all duration-200 ${
                    off
                      ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through'
                      : selected
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-gray-300 hover:border-blue-600 hover:bg-blue-50 active:scale-95'
                  }`}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-gray-500">Crossed-out times are already booked.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={submit}
          disabled={busy}
          className="btn rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Saving...' : 'Save new time'}
        </button>
      </div>
    </Dialog>
  )
}

/* ---------- Month calendar ---------- */
function MonthCalendar({
  year,
  month,
  counts,
  today,
  selected,
  onPick,
  onMonth,
}: {
  year: number
  month: number
  counts: Record<string, { total: number; pending: number }>
  today: string
  selected: string | null
  onPick: (d: string) => void
  onMonth: (delta: number) => void
}) {
  const first = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <div className="mt-5 rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => onMonth(-1)}
          aria-label="Previous month"
          className="rounded-lg border px-3 py-1 text-sm font-medium transition hover:bg-gray-50"
        >
          Prev
        </button>
        <h2 className="font-semibold">
          {first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        </h2>
        <button
          onClick={() => onMonth(1)}
          aria-label="Next month"
          className="rounded-lg border px-3 py-1 text-sm font-medium transition hover:bg-gray-50"
        >
          Next
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} />
          const ds = toDateString(new Date(year, month, day))
          const c = counts[ds]
          const isSel = selected === ds
          return (
            <button
              key={ds}
              onClick={() => onPick(ds)}
              aria-pressed={isSel}
              aria-label={`${ds}${c ? `, ${c.total} appointments` : ''}`}
              className={`flex h-14 flex-col items-center justify-start rounded-lg border p-1 text-sm transition-all duration-200 active:scale-95 ${
                isSel
                  ? 'border-blue-700 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-transparent hover:border-blue-300 hover:bg-blue-50/50'
              } ${ds === today ? 'font-bold text-blue-700' : ''} ${
                ds < today ? 'text-gray-400' : ''
              }`}
            >
              <span>{day}</span>
              {c && (
                <span
                  className={`mt-0.5 rounded-full px-1.5 text-[10px] font-semibold ${
                    c.pending > 0 ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {c.total}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-gray-500">
        Amber numbers include pending bookings. Click a day to see its appointments below.
      </p>
    </div>
  )
}
async function emailCustomer(id: string, event: 'confirmed' | 'cancelled' | 'rescheduled') {
  try {
    const res = await fetch('/api/notify/appointment-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, event }),
    })
    const json = await res.json()
    return json.emailed === true
  } catch {
    return false
  }
}
/* ---------- Main ---------- */
export default function AppointmentsManager({
  initialRows,
  today,
  initialStatus,
  initialWhen,
}: {
  initialRows: Appointment[]
  today: string
  initialStatus: string
  initialWhen: string
}) {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Appointment[]>(initialRows)
  const [status, setStatus] = useState(initialStatus)
  const [when, setWhen] = useState<When>(initialWhen as When)
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [cal, setCal] = useState(() => {
    const t = parseDate(today)
    return { y: t.getFullYear(), m: t.getMonth() }
  })
  const [dayFilter, setDayFilter] = useState<string | null>(null)
  const [limit, setLimit] = useState(30)
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null)
  const [deleting, setDeleting] = useState<Appointment | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const notify = (ok: boolean, text: string) => setToast({ ok, text })

  const statusCounts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length }
    rows.forEach((r) => {
      c[r.status] = (c[r.status] ?? 0) + 1
    })
    return c
  }, [rows])

  const calCounts = useMemo(() => {
    const c: Record<string, { total: number; pending: number }> = {}
    rows.forEach((r) => {
      if (r.status === 'cancelled') return
      const e = (c[r.appointment_date] ??= { total: 0, pending: 0 })
      e.total += 1
      if (r.status === 'pending') e.pending += 1
    })
    return c
  }, [rows])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows
      .filter((r) => {
        if (status !== 'all' && r.status !== status) return false
        if (dayFilter) {
          if (r.appointment_date !== dayFilter) return false
        } else {
          if (when === 'upcoming' && r.appointment_date < today) return false
          if (when === 'today' && r.appointment_date !== today) return false
          if (when === 'past' && r.appointment_date >= today) return false
        }
        if (!q) return true
        return [r.name, r.phone, r.email, r.course, r.message]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      })
      .sort((a, b) => {
        const aUp = a.appointment_date >= today
        const bUp = b.appointment_date >= today
        if (aUp !== bUp) return aUp ? -1 : 1
        const byDate = a.appointment_date.localeCompare(b.appointment_date)
        if (byDate !== 0) return aUp ? byDate : -byDate
        return slotIndex(a.time_slot) - slotIndex(b.time_slot)
      })
  }, [rows, status, when, dayFilter, query, today])

    async function updateStatus(row: Appointment, next: Appointment['status']) {
    setBusyId(row.id)
    const { data, error } = await supabase
      .from('appointments')
      .update({ status: next })
      .eq('id', row.id)
      .select()
      .single()
    setBusyId(null)
    if (error || !data) {
      notify(
        false,
        error?.code === '23505'
          ? 'That time is now taken by another booking. Reschedule this one first.'
          : 'Could not update. Please try again.'
      )
      return
    }
    setRows((rs) => rs.map((r) => (r.id === row.id ? (data as Appointment) : r)))
    const msg = {
      confirmed: 'Appointment confirmed.',
      completed: 'Marked as completed.',
      cancelled: 'Appointment cancelled. The time is free again.',
      pending: 'Appointment restored to pending.',
    }[next]
    const emailed =
      next === 'confirmed' || next === 'cancelled' ? await emailCustomer(row.id, next) : false
    notify(true, emailed ? `${msg} Customer emailed.` : msg)
  }
  
   async function reschedule(row: Appointment, date: string, slot: string) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ appointment_date: date, time_slot: slot })
      .eq('id', row.id)
      .select()
      .single()
    if (error || !data) {
      return error?.code === '23505'
        ? 'That time is already booked. Please pick another.'
        : 'Could not reschedule. Please try again.'
    }
    setRows((rs) => rs.map((r) => (r.id === row.id ? (data as Appointment) : r)))
    setRescheduling(null)
    const emailed = await emailCustomer(row.id, 'rescheduled')
    notify(
      true,
      emailed ? 'Appointment rescheduled. Customer emailed.' : 'Appointment rescheduled.'
    )
    return null
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusyId(deleting.id)
    const { data, error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', deleting.id)
      .select('id')
    setBusyId(null)
    if (error || !data?.length) {
      notify(false, 'Could not delete. Please try again.')
      return
    }
    setRows((rs) => rs.filter((r) => r.id !== deleting.id))
    notify(true, 'Appointment deleted.')
    setDeleting(null)
  }

  function moveMonth(delta: number) {
    setCal((c) => {
      const d = new Date(c.y, c.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  const shown = filtered.slice(0, limit)

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Appointments</h1>
          <p className="mt-1 text-sm text-gray-600">
            {statusCounts.pending ?? 0} waiting for confirmation
          </p>
        </div>
        <div className="inline-flex rounded-lg border bg-white p-1 text-sm">
          {(['list', 'calendar'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`rounded-md px-4 py-1.5 font-medium transition-colors ${
                view === v ? 'bg-blue-700 text-white' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {v === 'list' ? 'List' : 'Calendar'}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap gap-3">
          <label htmlFor="appt-search" className="sr-only">
            Search appointments
          </label>
          <input
            id="appt-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setLimit(30)
            }}
            placeholder="Search by name, phone, course, or note"
            className={`${inputClass} sm:max-w-sm`}
          />
          <label htmlFor="appt-when" className="sr-only">
            Show dates
          </label>
          <select
            id="appt-when"
            value={when}
            onChange={(e) => {
              setWhen(e.target.value as When)
              setDayFilter(null)
              setLimit(30)
            }}
            className={`${inputClass} sm:w-44`}
          >
            <option value="all">All dates</option>
            <option value="upcoming">Upcoming</option>
            <option value="today">Today</option>
            <option value="past">Past</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((s) => {
            const active = status === s.value
            return (
              <button
                key={s.value}
                onClick={() => {
                  setStatus(s.value)
                  setLimit(30)
                }}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400'
                }`}
              >
                {s.label} ({statusCounts[s.value] ?? 0})
              </button>
            )
          })}
        </div>
      </div>

      {/* Calendar */}
      {view === 'calendar' && (
        <MonthCalendar
          year={cal.y}
          month={cal.m}
          counts={calCounts}
          today={today}
          selected={dayFilter}
          onPick={(d) => {
            setDayFilter(dayFilter === d ? null : d)
            setLimit(30)
          }}
          onMonth={moveMonth}
        />
      )}

      {dayFilter && (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-900">
          <span>Showing {prettyDate(dayFilter)}</span>
          <button onClick={() => setDayFilter(null)} className="font-medium text-blue-700">
            Clear day
          </button>
        </div>
      )}

      {/* List */}
      <div className="mt-5">
        {rows.length === 0 ? (
          <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
            No appointments yet. Bookings made on the website appear here.
          </p>
        ) : filtered.length === 0 ? (
          <p className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
            No appointments match these filters.
          </p>
        ) : (
          <ul className="space-y-3">
            {shown.map((r) => {
              const d = parseDate(r.appointment_date)
              const isToday = r.appointment_date === today
              const overdue =
                r.appointment_date < today &&
                (r.status === 'pending' || r.status === 'confirmed')
              const busy = busyId === r.id
              const active = r.status === 'pending' || r.status === 'confirmed'

              return (
                <li
                  key={r.id}
                  className="flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md lg:flex-row lg:items-start lg:justify-between"
                >
                  <div className="flex gap-4">
                    <div
                      className={`w-20 shrink-0 rounded-lg p-2 text-center ${
                        isToday ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      <div className="text-xs font-medium">
                        {d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short' })}
                      </div>
                      <div className="text-2xl font-bold leading-tight">{d.getDate()}</div>
                      <div className="text-xs">{r.time_slot}</div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{r.name}</span>
                        <StatusBadge status={r.status} />
                      </div>
                      <div className="mt-0.5 text-sm text-gray-600">
                        {r.type === 'student' ? 'Student consultancy' : 'Job consultancy'}
                        {r.course ? `: ${r.course}` : ''}
                      </div>
                      <div className="mt-1 text-sm">
                        <a href={`tel:${r.phone}`} className="font-medium text-blue-700">
                          {r.phone}
                        </a>
                        {r.email && <span className="text-gray-500"> | {r.email}</span>}
                      </div>
                      {r.message && (
                        <p className="mt-1 text-sm italic text-gray-600">&ldquo;{r.message}&rdquo;</p>
                      )}
                      {overdue && (
                        <p className="mt-1 text-xs font-medium text-amber-700">
                          This date has passed. Mark it completed or cancel it.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {r.status === 'pending' && (
                      <button
                        disabled={busy}
                        onClick={() => updateStatus(r, 'confirmed')}
                        className="btn rounded-lg bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                      >
                        Confirm
                      </button>
                    )}
                    {r.status === 'confirmed' && (
                      <button
                        disabled={busy}
                        onClick={() => updateStatus(r, 'completed')}
                        className="btn rounded-lg bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                      >
                        Mark completed
                      </button>
                    )}
                    {r.status === 'cancelled' && (
                      <button
                        disabled={busy}
                        onClick={() => updateStatus(r, 'pending')}
                        className="rounded-lg border px-3 py-1.5 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-60"
                      >
                        Restore
                      </button>
                    )}
                    {active && (
                      <>
                        <button
                          disabled={busy}
                          onClick={() => setRescheduling(r)}
                          className="rounded-lg border px-3 py-1.5 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-60"
                        >
                          Reschedule
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => updateStatus(r, 'cancelled')}
                          className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      disabled={busy}
                      onClick={() => setDeleting(r)}
                      className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {filtered.length > limit && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setLimit(limit + 30)}
              className="rounded-lg border bg-white px-4 py-2 text-sm font-medium transition hover:border-blue-400"
            >
              Show more ({filtered.length - limit} left)
            </button>
          </div>
        )}
      </div>

      {rescheduling && (
        <RescheduleDialog
          row={rescheduling}
          rows={rows}
          today={today}
          onClose={() => setRescheduling(null)}
          onSave={(date, slot) => reschedule(rescheduling, date, slot)}
        />
      )}

      {deleting && (
        <Dialog title="Delete appointment?" onClose={() => setDeleting(null)}>
          <p className="mt-2 text-sm text-gray-600">
            This permanently deletes the booking for <strong>{deleting.name}</strong> on{' '}
            {prettyDate(deleting.appointment_date)}, {deleting.time_slot}. To keep a record,
            use Cancel instead.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Keep it
            </button>
            <button
              onClick={confirmDelete}
              disabled={busyId === deleting.id}
              className="btn rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {busyId === deleting.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </Dialog>
      )}

      {toast && (
        <div
          role="status"
          className={`pop-in fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            toast.ok ? 'bg-green-700' : 'bg-red-700'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}