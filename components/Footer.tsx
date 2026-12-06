import Link from 'next/link'
import Logo from '@/components/Logo'
import Icon from '@/components/Icon'
import { site } from '@/lib/site'
import { HOURS_TEXT } from '@/lib/booking'
import { telLink } from '@/lib/contact'
import { btnGold } from '@/components/ui'

const services = [
  { href: '/students', label: 'Student consultancy' },
  { href: '/jobs', label: 'Job consultancy' },
  { href: '/book', label: 'Book an appointment' },
  { href: '/colleges', label: 'Colleges' },
  { href: '/vacancies', label: 'Job vacancies' },
]

const company = [
  { href: '/about', label: 'About us' },
  { href: '/achievements', label: 'Achievements' },
]

export default function Footer() {
  return (
    <footer className="dots bg-[#0e2347] text-blue-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.7fr_1.2fr]">
        {/* Brand */}
        <div>
          <Link href="/" aria-label={site.name}>
            <Logo light />
          </Link>
          <p className="mt-4 max-w-xs text-sm">{site.tagline}</p>
          <Link href="/book" className={`${btnGold} mt-6 inline-block`}>
            Book free counselling
          </Link>
        </div>

        {/* Services */}
        <div>
          <h3 className="display font-semibold text-white">Services</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {services.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-[#f2a900]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="display font-semibold text-white">Company</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {company.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-[#f2a900]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="display font-semibold text-white">Contact us</h3>
          <ul className="mt-4 space-y-4 text-sm">
            <li className="flex gap-3">
              <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
              <span>{site.address}</span>
            </li>
            <li className="flex gap-3">
              <Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
              <span>{HOURS_TEXT}</span>
            </li>
            <li className="flex gap-3">
              <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
              <a href={telLink} className="transition-colors hover:text-[#f2a900]">
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="mail" className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
              <a
                href={`mailto:${site.email}`}
                className="break-all transition-colors hover:text-[#f2a900]"
              >
                {site.email}
              </a>
            </li>
                        {site.whatsappChannel && (
              <li className="flex gap-3">
                <Icon name="megaphone" className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a900]" />
                <a
                  href={site.whatsappChannel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#f2a900]"
                >
                  Follow our WhatsApp channel
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Bottom bar: extra space on phones so the WhatsApp button never covers it */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-24 pt-5 text-xs text-blue-200 sm:pb-5">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>Counselling by appointment.</p>
        </div>
      </div>
    </footer>
  )
}