'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Logo from '@/components/Logo'
import { site } from '@/lib/site'

const links = [
  { href: '/', label: 'Home' },
  { href: '/students', label: 'Students' },
  { href: '/colleges', label: 'Colleges' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/vacancies', label: 'Vacancies' },
  { href: '/achievements', label: 'Achievements' },
  { href: '/about', label: 'About' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur transition-all duration-300 ${
        scrolled ? 'bg-white/95 shadow-md' : 'bg-white/80'
      }`}
    >
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between px-4 transition-all duration-300 ${
          scrolled ? 'py-2' : 'py-4'
        }`}
      >
        <Link href="/" aria-label={site.name}>
          <Logo />
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pathname === l.href ? 'page' : undefined}
                className="nav-link text-[#3d4f72] transition-colors hover:text-[#0e2347]"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/book"
          className="btn hidden rounded-lg bg-blue-700 px-4 py-2 font-medium text-white lg:inline-block"
        >
          Book Appointment
        </Link>

        <button
          className="relative h-10 w-10 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span className={`absolute left-2 top-3 h-0.5 w-6 bg-gray-800 transition-all duration-300 ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`absolute left-2 top-5 h-0.5 w-6 bg-gray-800 transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
          <span className={`absolute left-2 top-7 h-0.5 w-6 bg-gray-800 transition-all duration-300 ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
      </nav>

      {/* Mobile menu: slides open */}
      <div
        className={`grid transition-all duration-300 lg:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t bg-white px-4 py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block py-2 transition-colors ${
                  pathname === l.href ? 'font-semibold text-[#0e2347]' : 'text-[#3d4f72]'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/book"
              onClick={() => setOpen(false)}
              className="btn mt-2 block rounded-lg bg-blue-700 px-4 py-2 text-center font-medium text-white"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}