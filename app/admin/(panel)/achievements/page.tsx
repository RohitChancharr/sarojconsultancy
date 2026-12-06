import { createClient } from '@/lib/supabase/server'
import AchievementsManager from '@/components/admin/AchievementsManager'
import type { Achievement } from '@/components/admin/AchievementsManager'

export const metadata = { title: 'Achievements | Admin' }

export default async function AchievementsAdminPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Could not load achievements. Check that the security rules from Phase 2 were run in
          the Supabase SQL Editor.
        </p>
      )}
      <AchievementsManager initialRows={(data ?? []) as Achievement[]} />
    </>
  )
}