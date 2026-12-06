type Step = { title: string; text: string }

export default function ProcessSteps({
  title,
  intro,
  steps,
}: {
  title: string
  intro: string
  steps: Step[]
}) {
  return (
    <section className="bg-[#f3f6fc]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">{title}</h2>
          <p className="mt-4 max-w-md text-[#3d4f72]">{intro}</p>
        </div>
        <ol>
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-5 pb-8 last:pb-0">
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-[#d6e0f2]"
                />
              )}
              <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0e2347] font-bold text-white">
                {i + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="display text-xl font-semibold text-[#0e2347]">{s.title}</h3>
                <p className="mt-1 max-w-xl text-[#3d4f72]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}