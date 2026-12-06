import PageHeader from '@/components/PageHeader'
import BookingForm from '@/components/BookingForm'
import { HOURS_TEXT } from '@/lib/booking'

export const metadata = { title: 'Book Appointment' }

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const { type } = await searchParams
  const defaultType = type === 'job' ? 'job' : type === 'student' ? 'student' : undefined

  return (
    <>
      <PageHeader
        icon="calendar"
        title="Book an Appointment"
        subtitle="Pick a day and time that suits you. Counselling is by appointment."
      />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <p className="mb-6 text-center text-sm text-gray-600">
          Open {HOURS_TEXT}. We confirm every booking by phone or message.
        </p>
        <BookingForm defaultType={defaultType} />
      </section>
    </>
  )
}