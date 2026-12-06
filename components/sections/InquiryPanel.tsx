import Link from 'next/link'
import InquiryForm from '@/components/InquiryForm'
import { site } from '@/lib/site'
import { HOURS_TEXT } from '@/lib/booking'

export default function InquiryPanel({
  type,
  title,
  text,
}: {
  type: 'student' | 'job'
  title: string
  text: string
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <div className="dots grid gap-10 rounded-3xl bg-[#0e2347] p-6 text-white sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
        <div>
          <h2 className="display text-3xl font-bold md:text-4xl">{title}</h2>
          <p className="mt-4 max-w-md text-blue-100">{text}</p>
          <p className="mt-6 text-blue-100">
            Prefer to pick a time yourself?{' '}
            <Link
              href={`/book?type=${type}`}
              className="font-semibold text-[#f2a900] underline underline-offset-4"
            >
              Book an appointment
            </Link>
            .
          </p>
          <dl className="mt-8 space-y-3 text-sm">
            <div>
              <dt className="text-blue-200">Call us</dt>
              <dd className="text-base">{site.phone}</dd>
            </div>
            <div>
              <dt className="text-blue-200">Opening hours</dt>
              <dd className="text-base">{HOURS_TEXT}</dd>
            </div>
          </dl>
        </div>
        {/* Inputs inherit text color, so keep the form on dark text */}
        <div className="text-gray-900">
          <InquiryForm type={type} />
        </div>
      </div>
    </section>
  )
}