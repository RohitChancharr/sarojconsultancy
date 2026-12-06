import { createClient } from '@/lib/supabase/server'
import PeopleManager from '@/components/admin/PeopleManager'
import type { PersonRow } from '@/lib/people'

export const metadata = { title: 'Students | Admin' }

export default async function StudentsAdminPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(2000)

  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Could not load students. Check that the security rules from Phase 2 were run in the
          Supabase SQL Editor.
        </p>
      )}
      <PeopleManager kind="students" initialRows={(data ?? []) as PersonRow[]} />
    </>
  )
}