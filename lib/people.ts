import { COURSE_GROUPS } from '@/lib/booking'

export type PeopleKind = 'students' | 'job_seekers'

export type Field = {
  key: string
  label: string
  type: 'text' | 'email' | 'number' | 'textarea'
  placeholder?: string
  suggestions?: string[]
}

export type PersonRow = {
  id: string
  name: string
  phone: string
  email: string | null
  status: string
  notes: string | null
  created_at: string
  [key: string]: string | number | null
}

const BASE_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'counselling_done', label: 'Counselling done' },
  { value: 'in_process', label: 'In process' },
  { value: 'completed', label: 'Completed' },
]

const allCourses = COURSE_GROUPS.flatMap((g) => g.courses)

export const PEOPLE = {
  students: {
    table: 'students',
    title: 'Students',
    singular: 'student',
    completedLabel: 'Admitted',
    fields: [
      { key: 'name', label: 'Full name *', type: 'text' },
      { key: 'phone', label: 'Phone *', type: 'text' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'education', label: 'Education', type: 'text', placeholder: 'e.g. 12th, B.Sc' },
      {
        key: 'target_course',
        label: 'Target course',
        type: 'text',
        suggestions: allCourses,
      },
      { key: 'target_country', label: 'Preferred state or city', type: 'text' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ] as Field[],
  },
  job_seekers: {
    table: 'job_seekers',
    title: 'Job seekers',
    singular: 'job seeker',
    completedLabel: 'Placed',
    fields: [
      { key: 'name', label: 'Full name *', type: 'text' },
      { key: 'phone', label: 'Phone *', type: 'text' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'skills', label: 'Skills', type: 'text' },
      { key: 'experience_years', label: 'Experience (years)', type: 'number' },
      { key: 'preferred_role', label: 'Preferred role', type: 'text' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ] as Field[],
  },
}

// The final status reads "Admitted" for students and "Placed" for job seekers
export function getStatuses(kind: PeopleKind) {
  return BASE_STATUSES.map((s) =>
    s.value === 'completed' ? { ...s, label: PEOPLE[kind].completedLabel } : s
  )
}