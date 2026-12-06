import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { SLOTS, parseDate } from '@/lib/booking'
import StatusBadge from '@/components/admin/StatusBadge'

type Appointment = {
  id: string
  type: 'student' | 'job'
  name: string
  phone: string
  course: string | null
  appointment_date: string
  time_slot: string
  status: string
}

type Person = {
  id: string
  name: string
  phone: string
  status: string
  created_at: string
}

// "Today" in Indian time, whatever timezone the server runs in
function todayInIndia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

function slotIndex(label: string) {
  const i = SLOTS.findIndex((s) => s.label === label)
  return i === -1 ? 99 : i
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const today = todayInIndia()

  const [
    students,
    jobSeekers,
    newStudents,
    newJobSeekers,
    todayAppts,
    pendingAppts,
    upcomingRes,
    recentStudentsRes,
    recentJobsRes,
  ] = await Promise.all([
    supabase.from('students').select('*', { count: 'exact', head: true }),
    supabase.from('job_seekers').select('*', { count: 'exact', head: true }),
    supabase.from('students').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('job_seekers').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .eq('appointment_date', today)
      .neq('status', 'cancelled'),
    supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('appointments')
      .select('id, type, name, phone, course, appointment_date, time_slot, status')
      .gte('appointment_date', today)
      .in('status', ['pending', 'confirmed'])
      .order('appointment_date', { ascending: true })
      .limit(30),
    supabase
      .from('students')
      .select('id, name, phone, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('job_seekers')
      .select('id, name, phone, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const failed = [
    students, jobSeekers, newStudents, newJobSeekers, todayAppts,
    pendingAppts, upcomingRes, recentStudentsRes, recentJobsRes,
  ].some((r) => r.error)

  const upcoming = ((upcomingRes.data ?? []) as Appointment[])
    .sort(
      (a, b) =>
        a.appointment_date.localeCompare(b.appointment_date) ||
        slotIndex(a.time_slot) - slotIndex(b.time_slot)
    )
    .slice(0, 6)

  const recent = [
    ...((recentStudentsRes.data ?? []) as Person[]).map((p) => ({ ...p, kind: 'Student' })),
    ...((recentJobsRes.data ?? []) as Person[]).map((p) => ({ ...p, kind: 'Job seeker' })),
  ]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6)

  const stats = [
    {
      label: 'Students',
      value: students.count ?? 0,
      note: `${newStudents.count ?? 0} new`,
      href: '/admin/students',
    },
    {
      label: 'Job seekers',
      value: jobSeekers.count ?? 0,
      note: `${newJobSeekers.count ?? 0} new`,
      href: '/admin/job-seekers',
    },
    {
      label: "Today's appointments",
      value: todayAppts.count ?? 0,
      note: 'Excluding cancelled',
      href: '/admin/appointments',
    },
    {
      label: 'Pending appointments',
      value: pendingAppts.count ?? 0,
      note: 'Waiting for confirmation',
      href: '/admin/appointments',
    },
  ]

  const dateLabel = (d: string) =>
    d === today
      ? 'Today'
      : parseDate(d).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })

  const submittedLabel = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Kolkata',
    })

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-600">
        A quick look at inquiries and appointments.
      </p>

      {failed && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Some data could not load. Check that you are logged in and that the security rules
          from Phase 2 were run in the Supabase SQL Editor.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="card block rounded-xl border bg-white p-5 shadow-sm"
          >
            <div className="text-sm text-gray-600">{s.label}</div>
            <div className="mt-1 text-3xl font-bold text-blue-700">{s.value}</div>
            <div className="mt-1 text-xs text-gray-500">{s.note}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Upcoming appointments */}
        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Upcoming appointments</h2>
            <Link href="/admin/appointments" className="text-sm font-medium text-blue-700">
              View all
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">
              No upcoming appointments. Bookings made on the website appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y">
              {upcoming.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{a.name}</div>
                    <div className="text-sm text-gray-600">
                      {dateLabel(a.appointment_date)}, {a.time_slot}
                    </div>
                    <div className="text-xs text-gray-500">
                      {a.type === 'student' ? 'Student' : 'Job'}
                      {a.course ? `: ${a.course}` : ''} | {a.phone}
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent inquiries */}
        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Recent inquiries</h2>

          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">
              No inquiries yet. Forms submitted on the Students and Jobs pages appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y">
              {recent.map((p) => (
                <li key={`${p.kind}-${p.id}`} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{p.name}</div>
                    <div className="text-sm text-gray-600">
                      {p.kind} | {p.phone}
                    </div>
                    <div className="text-xs text-gray-500">{submittedLabel(p.created_at)}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}