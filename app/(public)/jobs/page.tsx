import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import ServicePoints from '@/components/sections/ServicePoints'
import ProcessSteps from '@/components/sections/ProcessSteps'
import FaqList from '@/components/sections/FaqList'
import InquiryPanel from '@/components/sections/InquiryPanel'
import { heroModes, services, jobFaqs } from '@/lib/home-content'
import { waLink } from '@/lib/contact'

export const metadata = {
  title: 'Job Consultancy',
  description:
    'Resume review, interview preparation, job matching and career counselling. Book a free career talk.',
}

export default function JobsPage() {
  return (
    <>
      <PageHeader
        title="Job consultancy"
        subtitle="Get your resume, your interview and your job search in order, then go after the roles you actually want."
      >
        <Link
          href="/book?type=job"
          className="btn rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white"
        >
          Book free career talk
        </Link>
        <a
          href={waLink('Hello, I would like to know about job counselling.')}
          target="_blank"
          rel="noopener noreferrer"
          className="btn rounded-lg border border-[#0e2347]/25 bg-white px-6 py-3 font-semibold text-[#0e2347]"
        >
          WhatsApp us
        </a>
      </PageHeader>

      <ServicePoints
        title="How we help"
        intro="Whether you are a fresher or have years of experience, we start with where you are now."
        points={services.job.points}
      />

      <ProcessSteps
        title="How it works"
        intro="Five steps, in order. You always know what comes next."
        steps={heroModes.job.steps}
      />

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="display max-w-2xl text-3xl font-bold text-[#0e2347] md:text-4xl">
          Industries we cover
        </h2>
        <p className="mt-4 max-w-2xl text-[#3d4f72]">
          Do not see yours? Tell us when you book, and we will say honestly whether we can help.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {services.job.chips.map((c) => (
            <span
              key={c}
              className="rounded-full border border-[#d6e0f2] bg-[#f3f6fc] px-4 py-2 text-[#0e2347]"
            >
              {c}
            </span>
          ))}
        </div>
      </section>

      <FaqList title="Questions job seekers ask" faqs={jobFaqs} />

      <InquiryPanel
        type="job"
        title="Tell us about yourself"
        text="Share your skills and the kind of role you want. A counsellor will call you to plan the next step."
      />
    </>
  )
}