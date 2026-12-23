// Time slots shown to visitors. `hour` is the 24h start time (10.5 = 10:30).
export const SLOTS = [
  { label: '10:00 AM', hour: 10 },
  { label: '11:00 AM', hour: 11 },
  { label: '12:00 PM', hour: 12 },
  { label: '01:00 PM', hour: 13 },
  { label: '02:00 PM', hour: 14 },
  { label: '03:00 PM', hour: 15 },
  { label: '04:00 PM', hour: 16 },
]

// 0 = Sunday, 1 = Monday ... 6 = Saturday
export const CLOSED_DAYS = [0]
export const CLOSED_DAYS_LABEL = 'Sundays'
export const HOURS_TEXT = 'Monday to Saturday, 10:00 AM to 5:00 PM'

// How far ahead people can book
export const MAX_DAYS_AHEAD = 60

// Local date as YYYY-MM-DD (avoids timezone bugs)
export function toDateString(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isClosedDay(s: string) {
  return CLOSED_DAYS.includes(parseDate(s).getDay())
}
// Courses shown in the booking form (edit freely)
export const COURSE_GROUPS = [
  {
    group: 'Engineering & Technology',
    courses: ['B.Tech', 'BCA', 'M.Tech', 'MCA', 'Diploma (Polytechnic)'],
  },
  {
    group: 'Management & Commerce',
    courses: ['BBA', 'MBA', 'B.Com', 'M.Com'],
  },
  {
    group: 'Science',
    courses: ['B.Sc', 'M.Sc'],
  },
  {
    group: 'Medical & Health',
    courses: ['MBBS', 'BDS', 'B.Pharm', 'Nursing'],
  },
  {
    group: 'Arts & Law',
    courses: ['BA', 'MA', 'LLB'],
  },
]

export const OTHER_COURSE = 'Other'
// Closing time (24-hour clock). Same-day bookings stop after this hour.
export const CLOSING_HOUR = 17