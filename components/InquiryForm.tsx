'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { newId, notifyNew } from '@/lib/notify'

type Props = { type: 'student' | 'job' }

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 transition focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200'

export default function InquiryForm({ type }: Props) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = new FormData(e.currentTarget)
    const get = (k: string) => form.get(k)?.toString().trim() || null

    const phone = get('phone') || ''
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
      setError('Please enter a valid phone number.')
      setLoading(false)
      return
    }

    const supabase = createClient()
    const id = newId()
    let result

    if (type === 'student') {
      result = await supabase.from('students').insert({
        id,
        name: get('name'),
        phone,
        email: get('email'),
        education: get('education'),
        target_course: get('target_course'),
        target_country: get('target_country'),
        notes: get('notes'),
      })
    } else {
      const exp = get('experience_years')
      result = await supabase.from('job_seekers').insert({
        id,
        name: get('name'),
        phone,
        email: get('email'),
        skills: get('skills'),
        experience_years: exp ? parseInt(exp, 10) : null,
        preferred_role: get('preferred_role'),
        notes: get('notes'),
      })
    }

    setLoading(false)
    if (result.error) {
      setError('Something went wrong. Please try again or call us.')
      return
    }
    notifyNew(type === 'student' ? 'student' : 'job_seeker', id)
    setDone(true)
  }

  if (done) {
    return (
      <div className="pop-in rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <h3 className="text-xl font-semibold text-green-800">Thank you!</h3>
        <p className="mt-2 text-green-700">
          We received your inquiry and will contact you soon.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-white p-6 shadow-sm">
      <input name="name" required placeholder="Full name *" className={inputClass} />
      <div className="grid gap-4 md:grid-cols-2">
        <input name="phone" required placeholder="Phone number *" className={inputClass} />
        <input name="email" type="email" placeholder="Email" className={inputClass} />
      </div>

      {type === 'student' ? (
        <>
          <input name="education" placeholder="Current education (e.g. 12th, B.Sc)" className={inputClass} />
          <div className="grid gap-4 md:grid-cols-2">
            <input name="target_course" placeholder="Course you want" className={inputClass} />
            <input name="target_country" placeholder="Preferred state or city" className={inputClass} />
          </div>
        </>
      ) : (
        <>
          <input name="skills" placeholder="Your skills" className={inputClass} />
          <div className="grid gap-4 md:grid-cols-2">
            <input name="experience_years" type="number" min={0} max={50} placeholder="Years of experience" className={inputClass} />
            <input name="preferred_role" placeholder="Preferred job role" className={inputClass} />
          </div>
        </>
      )}

      <textarea name="notes" rows={3} placeholder="Anything else you'd like to tell us?" className={inputClass} />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="btn w-full rounded-lg bg-blue-700 py-3 font-semibold text-white disabled:opacity-60"
      >
        {loading ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  )
}