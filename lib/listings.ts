export type ListingKind = 'vacancies' | 'colleges'

export type FieldDef = {
  key: string
  label: string
  type: 'text' | 'textarea' | 'date' | 'url' | 'select'
  required?: boolean
  options?: string[]
  placeholder?: string
  wide?: boolean
  max?: number
}

export type ListingRow = {
  id: string
  image_url: string | null
  is_published: boolean
  created_at: string
  [key: string]: string | boolean | null
}

export type ListingConfig = {
  table: ListingKind
  title: string
  singular: string
  intro: string
  titleKey: string
  subtitleKey: string
  metaKeys: string[]
  imageLabel: string
  imageFit: 'contain' | 'cover'
  publicPath: string
  fields: FieldDef[]
}

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Work from home']
export const COLLEGE_TYPES = ['Government', 'Private', 'Deemed university', 'Autonomous']

export const listingConfigs: Record<ListingKind, ListingConfig> = {
  vacancies: {
    table: 'vacancies',
    title: 'Job vacancies',
    singular: 'vacancy',
    intro: 'Vacancies you post here appear on the public Job Vacancies page.',
    titleKey: 'title',
    subtitleKey: 'company',
    metaKeys: ['location', 'job_type', 'salary'],
    imageLabel: 'Company logo or photo',
    imageFit: 'contain',
    publicPath: '/vacancies',
    fields: [
      { key: 'title', label: 'Job title', type: 'text', required: true, max: 120 },
      { key: 'company', label: 'Company', type: 'text', required: true, max: 120 },
      { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Patna, Bihar', max: 120 },
      { key: 'job_type', label: 'Job type', type: 'select', options: JOB_TYPES },
      { key: 'salary', label: 'Salary', type: 'text', placeholder: 'e.g. 15,000 to 20,000 per month', max: 100 },
      { key: 'experience', label: 'Experience needed', type: 'text', placeholder: 'e.g. Fresher, or 1 to 3 years', max: 100 },
      { key: 'last_date', label: 'Last date to apply', type: 'date' },
      { key: 'apply_url', label: 'Apply link (optional)', type: 'url', placeholder: 'https://', max: 300 },
      { key: 'description', label: 'Description', type: 'textarea', wide: true, max: 2000 },
    ],
  },
  colleges: {
    table: 'colleges',
    title: 'Colleges',
    singular: 'college',
    intro: 'Colleges you add here appear on the public Colleges page.',
    titleKey: 'name',
    subtitleKey: 'location',
    metaKeys: ['college_type', 'fees'],
    imageLabel: 'College photo or logo',
    imageFit: 'cover',
    publicPath: '/colleges',
    fields: [
      { key: 'name', label: 'College name', type: 'text', required: true, max: 160 },
      { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Pune, Maharashtra', max: 120 },
      { key: 'college_type', label: 'Type', type: 'select', options: COLLEGE_TYPES },
      { key: 'courses', label: 'Courses offered', type: 'text', placeholder: 'e.g. B.Tech, BCA, MBA', max: 300 },
      { key: 'fees', label: 'Fees', type: 'text', placeholder: 'e.g. 80,000 per year', max: 100 },
      { key: 'website_url', label: 'Website link', type: 'url', placeholder: 'https://', max: 300 },
      { key: 'description', label: 'Description', type: 'textarea', wide: true, max: 2000 },
    ],
  },
}

// Only allow normal web links
export function safeUrl(u: string | null | undefined) {
  return u && /^https?:\/\/\S+$/i.test(u) ? u : null
}

export function indiaToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}