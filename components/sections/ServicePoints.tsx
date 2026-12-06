import Icon, { type IconName } from '@/components/Icon'

type Point = { title: string; text: string; icon: IconName }

export default function ServicePoints({
  title,
  intro,
  points,
}: {
  title: string
  intro: string
  points: Point[]
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">{title}</h2>
      <p className="mt-4 max-w-2xl text-[#3d4f72]">{intro}</p>
      <ul className="mt-10 grid border-t border-[#d6e0f2] md:grid-cols-2 md:gap-x-12">
        {points.map((p) => (
          <li key={p.title} className="flex gap-4 border-b border-[#d6e0f2] py-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8effb] text-blue-700">
              <Icon name={p.icon} className="h-6 w-6" />
            </span>
            <div>
              <h3 className="display text-xl font-semibold text-[#0e2347]">{p.title}</h3>
              <p className="mt-1 text-[#3d4f72]">{p.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}