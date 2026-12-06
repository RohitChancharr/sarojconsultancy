'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/students', label: 'Students' },
  { href: '/admin/job-seekers', label: 'Job seekers' },
  { href: '/admin/appointments', label: 'Appointments' },
  { href: '/admin/achievements', label: 'Achievements' },
  { href: '/admin/vacancies', label: 'Job vacancies' },
  { href: '/admin/colleges', label: 'Colleges' },
]

export default function AdminNav() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:pb-0">
      {links.map((l) => {
        const active = l.href === '/admin' ? pathname === '/admin' : pathname.startsWith(l.href)
        return (
          <Link
            key={l.href}
            href={l.href}
            
            aria-current={active ? 'page' : undefined}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? 'bg-blue-700 text-white'
                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
            }`}
          >
            {l.label}
          </Link>
        )
      })}
    </nav>
  )
}