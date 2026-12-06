import { createClient } from '@/lib/supabase/server'
import ListingsManager from '@/components/admin/ListingsManager'
import type { ListingRow } from '@/lib/listings'

export const metadata = { title: 'Job vacancies | Admin' }

export default async function VacanciesAdminPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('vacancies')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Could not load vacancies. Check that the SQL from Step 1 was run in Supabase.
        </p>
      )}
      <ListingsManager kind="vacancies" initialRows={(data ?? []) as ListingRow[]} />
    </>
  )
}