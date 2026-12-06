import { site } from '@/lib/site'

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-sm.webp"
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 shrink-0 rounded-full"
      />
      <span className={`display text-xl font-bold ${light ? 'text-white' : 'text-[#0e2347]'}`}>
        {site.name}
      </span>
    </span>
  )
}