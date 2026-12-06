import { createClient } from '@/lib/supabase/server'
import ListingsManager from '@/components/admin/ListingsManager'
import type { ListingRow } from '@/lib/listings'

export const metadata = { title: 'Colleges | Admin' }

export default async function CollegesAdminPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('colleges')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Could not load colleges. Check that the SQL from Step 1 was run in Supabase.
        </p>
      )}
      <ListingsManager kind="colleges" initialRows={(data ?? []) as ListingRow[]} />
    </>
  )
}