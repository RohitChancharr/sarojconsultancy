type Props = {
  title: string
  subtitle: string
  children?: React.ReactNode
}

export default function PageHeader({ title, subtitle, children }: Props) {
  return (
    <section className="border-b border-[#d6e0f2] bg-[#f3f6fc]">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <h1 className="display hero-rise max-w-3xl text-4xl font-bold leading-[1.05] text-[#0e2347] md:text-5xl">
          {title}
        </h1>
        <p
          className="hero-rise mt-4 max-w-2xl text-lg text-[#3d4f72]"
          style={{ '--i': 1 } as React.CSSProperties}
        >
          {subtitle}
        </p>
        {children && (
          <div
            className="hero-rise mt-7 flex flex-wrap gap-3"
            style={{ '--i': 2 } as React.CSSProperties}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  )
}