import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { site } from '@/lib/site'
import AdminNav from '@/components/admin/AdminNav'
import LogoutButton from '@/components/admin/LogoutButton'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Second lock: even if the proxy is bypassed, no user = no panel
  if (!user) redirect('/admin/login')

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="border-b bg-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <div className="font-bold text-blue-700">{site.name}</div>
            <div className="text-xs text-gray-500">Admin panel</div>
          </div>
          <div className="md:hidden">
            <LogoutButton />
          </div>
        </div>

        <AdminNav />

        <div className="mt-auto hidden border-t p-4 md:block">
          <p className="mb-2 truncate text-xs text-gray-500">{user.email}</p>
          <LogoutButton className="w-full" />
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  )
}