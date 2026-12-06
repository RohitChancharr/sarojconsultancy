import { site } from '@/lib/site'

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#f2a900' : '#0e2347'} />
        <circle cx="9" cy="23" r="3" fill={light ? '#0e2347' : '#f2a900'} />
        <path
          d="M9 20 C9 11 22 17 22 9"
          stroke={light ? '#0e2347' : '#f2a900'}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M18.5 10.5 L22 7 L25.5 10.5"
          stroke={light ? '#0e2347' : '#f2a900'}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`display text-xl font-bold ${light ? 'text-white' : 'text-[#0e2347]'}`}>
        {site.name}
      </span>
    </span>
  )
}