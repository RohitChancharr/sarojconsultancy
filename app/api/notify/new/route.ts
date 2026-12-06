import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  adminEmail,
  customerEmailEnabled,
  emailEnabled,
  isEmail,
  sendEmail,
  adminNewAppointment,
  adminNewInquiry,
  customerAppointment,
  customerInquiry,
} from '@/lib/email'

const TABLES = {
  appointment: 'appointments',
  student: 'students',
  job_seeker: 'job_seekers',
} as const
type Kind = keyof typeof TABLES

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const WINDOW_MS = 10 * 60 * 1000

export async function POST(request: Request) {
  let body: { kind?: string; id?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const kind = body.kind as Kind
  const id = body.id ?? ''
  if (!Object.keys(TABLES).includes(kind) || !UUID.test(id)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const admin = createAdminClient()
  if (!admin || !emailEnabled) return NextResponse.json({ ok: true, skipped: true })

  // Claim the row: only a brand-new, not-yet-notified record can trigger emails, once.
  const since = new Date(Date.now() - WINDOW_MS).toISOString()
  const { data } = await admin
    .from(TABLES[kind])
    .update({ notified_at: new Date().toISOString() })
    .eq('id', id)
    .is('notified_at', null)
    .gte('created_at', since)
    .select('*')
    .maybeSingle()

  if (!data) return NextResponse.json({ ok: true, skipped: true })
  const row = data as Record<string, string | number | null>

  const jobs: Promise<boolean>[] = []
  if (adminEmail) {
    const m = kind === 'appointment' ? adminNewAppointment(row) : adminNewInquiry(kind, row)
    jobs.push(sendEmail({ to: adminEmail, ...m, replyTo: isEmail(row.email) ? row.email : undefined }))
  }
  if (customerEmailEnabled && isEmail(row.email)) {
    const m = kind === 'appointment' ? customerAppointment(row, 'received') : customerInquiry(kind, row)
    jobs.push(sendEmail({ to: row.email, ...m }))
  }
  await Promise.allSettled(jobs)

  return NextResponse.json({ ok: true })
}