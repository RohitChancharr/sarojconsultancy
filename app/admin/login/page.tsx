import type { Metadata } from 'next'
import LoginForm from '@/components/admin/LoginForm'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Admin login',
  robots: { index: false, follow: false },
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="page-enter w-full max-w-sm rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">{site.name}</h1>
        <p className="mb-6 mt-1 text-sm text-gray-600">Log in to the admin panel</p>
        <LoginForm />
      </div>
    </main>
  )
}