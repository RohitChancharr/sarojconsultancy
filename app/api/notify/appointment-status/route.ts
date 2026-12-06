import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { customerAppointment, customerEmailEnabled, isEmail, sendEmail } from '@/lib/email'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EVENTS = ['confirmed', 'cancelled', 'rescheduled'] as const
type EventName = (typeof EVENTS)[number]

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false }, { status: 401 })

  let body: { id?: string; event?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const event = body.event as EventName
  const id = body.id ?? ''
  if (!EVENTS.includes(event) || !UUID.test(id)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  if (!customerEmailEnabled) return NextResponse.json({ ok: true, emailed: false })

  const { data } = await supabase.from('appointments').select('*').eq('id', id).maybeSingle()
  if (!data) return NextResponse.json({ ok: false }, { status: 404 })
  const row = data as Record<string, string | number | null>

  // Only email when the booking really is in the state we are announcing
  const stateOk =
    event === 'rescheduled'
      ? row.status === 'pending' || row.status === 'confirmed'
      : row.status === event
  if (!stateOk || !isEmail(row.email)) return NextResponse.json({ ok: true, emailed: false })

  const emailed = await sendEmail({ to: row.email, ...customerAppointment(row, event) })
  return NextResponse.json({ ok: true, emailed })
}