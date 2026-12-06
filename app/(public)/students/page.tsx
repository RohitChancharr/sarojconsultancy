import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import ServicePoints from '@/components/sections/ServicePoints'
import ProcessSteps from '@/components/sections/ProcessSteps'
import FaqList from '@/components/sections/FaqList'
import InquiryPanel from '@/components/sections/InquiryPanel'
import { COURSE_GROUPS } from '@/lib/booking'
import { heroModes, services, studentFaqs } from '@/lib/home-content'
import { waLink } from '@/lib/contact'

export const metadata = {
  title: 'Student Consultancy',
  description:
    'Course and college selection, admissions, scholarships and visa guidance. Book a free counselling session.',
}

export default function StudentsPage() {
  return (
    <>
      <PageHeader
        title="Student consultancy"
        subtitle="From choosing a course to reaching your campus, one team stays with you. Bring your marks, your questions, and your family."
      >
        <Link
          href="/book?type=student"
          className="btn rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white"
        >
          Book free counselling
        </Link>
        <a
          href={waLink('Hello, I would like to know about student counselling.')}
          target="_blank"
          rel="noopener noreferrer"
          className="btn rounded-lg border border-[#0e2347]/25 bg-white px-6 py-3 font-semibold text-[#0e2347]"
        >
          WhatsApp us
        </a>
      </PageHeader>

      <ServicePoints
        title="What we help with"
        intro="Most students need a hand in these four areas. We cover each of them."
        points={services.student.points}
      />

      <ProcessSteps
        title="How it works"
        intro="Five steps, in order. You always know what comes next."
        steps={heroModes.student.steps}
      />

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">
          Courses we guide students into
        </h2>
        <p className="mt-4 max-w-2xl text-[#3d4f72]">
          Not on the list? Tell us when you book, and we will say honestly whether we can help.
        </p>
        <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {COURSE_GROUPS.map((g) => (
            <div key={g.group}>
              <h3 className="font-semibold text-[#0e2347]">{g.group}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.courses.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-[#d6e0f2] bg-[#f3f6fc] px-3 py-1 text-sm text-[#3d4f72]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <FaqList title="Questions students ask" faqs={studentFaqs} />

      <InquiryPanel
        type="student"
        title="Tell us about your plans"
        text="Send your details and a counsellor will call you. You do not need to know exactly what you want yet."
      />
    </>
  )
}