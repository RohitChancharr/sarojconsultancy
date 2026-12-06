'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import QuickBooking from '@/components/QuickBooking'

// ---- Settings you can change ----
const DELAY_MS = 1500 // wait this long after the page loads (1000 = 1 second)
const ONCE_PER_VISIT = false // true = show only once per visit instead of on every load
const HIDE_DAYS_AFTER_BOOKING = 1 // after someone books, stay hidden this many days (0 = never hide)
const SHOW_ON_PHONES = true // set to false to hide the popup on phones

const BOOKED_KEY = 'saroj_booked_until'
const VISIT_KEY = 'saroj_popup_seen_this_visit'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function BookingPopup() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const shownOnce = useRef(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => setOpen(false), [])

  const onBooked = useCallback(() => {
    if (HIDE_DAYS_AFTER_BOOKING <= 0) return
    try {
      localStorage.setItem(BOOKED_KEY, String(Date.now() + HIDE_DAYS_AFTER_BOOKING * 86400000))
    } catch {}
  }, [])

  // Show on every fresh page load (client-side page changes do not re-open it)
  useEffect(() => {
    if (shownOnce.current || pathname.startsWith('/book')) return
    if (!SHOW_ON_PHONES && window.matchMedia('(max-width: 767px)').matches) return

    try {
      if (Date.now() < Number(localStorage.getItem(BOOKED_KEY) ?? 0)) return
      if (ONCE_PER_VISIT && sessionStorage.getItem(VISIT_KEY)) return
    } catch {}

    const t = setTimeout(() => {
      shownOnce.current = true
      try {
        sessionStorage.setItem(VISIT_KEY, '1')
      } catch {}
      lastFocus.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }, DELAY_MS)
    return () => clearTimeout(t)
  }, [pathname])

  // Close it if the visitor goes to the full booking page
  useEffect(() => {
    if (open && pathname.startsWith('/book')) setOpen(false)
  }, [open, pathname])

  // Keyboard, scroll lock and focus while open
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = dialogRef.current
    el?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
        return
      }
      if (e.key !== 'Tab' || !el) return
      const items = el.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      lastFocus.current?.focus?.()
    }
  }, [open, close])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0e2347]/70 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Book free counselling"
        tabIndex={-1}
        className="pop-in max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl focus:outline-none sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex justify-end px-3 pt-3">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#3d4f72] transition hover:bg-[#f3f6fc] hover:text-[#0e2347]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="-mt-3">
          <QuickBooking bare onBooked={onBooked} />
        </div>
      </div>
    </div>
  )
}