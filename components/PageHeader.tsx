import Icon, { type IconName } from '@/components/Icon'

type Props = {
  title: string
  subtitle: string
  icon?: IconName
  children?: React.ReactNode
}

export default function PageHeader({ title, subtitle, icon, children }: Props) {
  return (
    <section className="dots relative overflow-hidden bg-[#0e2347] text-white">
      {icon && (
        <Icon
          name={icon}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-12 right-6 hidden h-80 w-80 text-white/10 md:block"
        />
      )}
      <div className="relative mx-auto max-w-6xl px-4 py-14 md:py-20">
        <h1 className="display hero-rise max-w-3xl text-4xl font-bold leading-[1.05] md:text-6xl">
          {title}
        </h1>
        <p
          className="hero-rise mt-4 max-w-2xl text-lg text-blue-100"
          style={{ '--i': 1 } as React.CSSProperties}
        >
          {subtitle}
        </p>
        {children && (
          <div
            className="hero-rise mt-8 flex flex-wrap gap-3"
            style={{ '--i': 2 } as React.CSSProperties}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  )
}