import { createClient } from '@/lib/supabase/server'
import AppointmentsManager from '@/components/admin/AppointmentsManager'
import type { Appointment } from '@/components/admin/AppointmentsManager'

export const metadata = { title: 'Appointments | Admin' }

function todayInIndia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

export default async function AppointmentsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; when?: string }>
}) {
  const { status, when } = await searchParams
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: false })
    .limit(2000)

  const initialStatus = ['pending', 'confirmed', 'completed', 'cancelled'].includes(status ?? '')
    ? (status as string)
    : 'all'
  const initialWhen = ['upcoming', 'today', 'past'].includes(when ?? '')
    ? (when as string)
    : 'all'

  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Could not load appointments. Check that the security rules from Phase 2 were run in
          the Supabase SQL Editor.
        </p>
      )}
      <AppointmentsManager
        initialRows={(data ?? []) as Appointment[]}
        today={todayInIndia()}
        initialStatus={initialStatus}
        initialWhen={initialWhen}
      />
    </>
  )
}