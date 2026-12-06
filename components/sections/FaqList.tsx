type Faq = { q: string; a: string }

export default function FaqList({ title, faqs }: { title: string; faqs: Faq[] }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <section className="bg-[#f3f6fc]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 md:py-24">
        <h2 className="display text-3xl font-bold text-[#0e2347] md:text-4xl">{title}</h2>
        <div className="mt-8 border-t border-[#d6e0f2]">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-[#d6e0f2] py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#0e2347] [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="text-2xl font-normal leading-none transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[#3d4f72]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}