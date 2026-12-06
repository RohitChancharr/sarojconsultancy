import type { IconName } from '@/components/Icon'

export type HeroMode = 'student' | 'job'

type Step = { title: string; text: string; icon: IconName }

export const heroModes: Record<
  HeroMode,
  {
    tab: string
    headline: string
    text: string
    cta: string
    whatsapp: string
    pathTitle: string
    startTag: string
    goalIcon: IconName
    goalTitle: string
    goalText: string
    steps: Step[]
  }
> = {
  student: {
    tab: 'I want to study',
    headline: 'The right college, chosen with you and your family.',
    text: 'Tell us your marks, your interests and your budget. We help you pick a course and a college, then handle applications, scholarships and paperwork with you.',
    cta: 'Book free counselling',
    whatsapp: 'Hello, I would like to know about student counselling.',
    pathTitle: 'From first call to your seat',
    startTag: 'Free',
    goalIcon: 'graduation',
    goalTitle: 'Your seat at college',
    goalText: 'This is what we work towards with you.',
    steps: [
      { icon: 'chat', title: 'Counselling session', text: 'We listen to your marks, interests, budget and your family’s wishes.' },
      { icon: 'list', title: 'Shortlist', text: 'A short list of courses and colleges, with the fees stated plainly.' },
      { icon: 'file', title: 'Applications', text: 'Forms, documents and deadlines handled together with you.' },
      { icon: 'plane', title: 'Offer and visa', text: 'Offer letter, scholarship forms, and visa paperwork where needed.' },
      { icon: 'badge', title: 'Ready to go', text: 'Fee payment guidance and help before you leave for campus.' },
    ],
  },
  job: {
    tab: 'I want a job',
    headline: 'A job that fits your skills, not just the first one on offer.',
    text: 'Get your resume, your interview and your job search in order. We look at your skills and goals, then help you go after roles you actually want.',
    cta: 'Book free career talk',
    whatsapp: 'Hello, I would like to know about job counselling.',
    pathTitle: 'From first call to your offer',
    startTag: 'Free',
    goalIcon: 'briefcase',
    goalTitle: 'Your first day at work',
    goalText: 'This is what we work towards with you.',
    steps: [
      { icon: 'chat', title: 'Career talk', text: 'Your skills, your experience, and the roles you want.' },
      { icon: 'file', title: 'Resume and profile', text: 'A resume and online profile that match the jobs you are aiming for.' },
      { icon: 'mic', title: 'Interview practice', text: 'Mock interviews with honest feedback you can act on.' },
      { icon: 'search', title: 'Job matching', text: 'Openings that fit your profile, shared as we find them.' },
      { icon: 'badge', title: 'Offer and joining', text: 'Help comparing offers and getting ready to join.' },
    ],
  },
}

export type Service = {
  title: string
  intro: string
  points: { title: string; text: string; icon: IconName }[]
  chips: string[]
  href: string
  cta: string
}

export const services: { student: Service; job: Service } = {
  student: {
    title: 'For students',
    intro: 'From choosing a course to reaching your campus, one team stays with you.',
    points: [
      { icon: 'list', title: 'Course and college shortlist', text: 'Options matched to your marks, interests and budget.' },
      { icon: 'file', title: 'Admissions and documents', text: 'Application forms, statements of purpose, and deadlines tracked for you.' },
      { icon: 'award', title: 'Scholarships', text: 'We look for scholarships and financial aid you can apply for.' },
      { icon: 'plane', title: 'Visa guidance', text: 'Paperwork and interview preparation for study abroad.' },
    ],
    chips: ['B.Tech', 'BCA', 'BBA', 'MBA', 'B.Sc', 'B.Com', 'MBBS', 'B.Pharm', 'Nursing', 'LLB'],
    href: '/students',
    cta: 'See student services',
  },
  job: {
    title: 'For job seekers',
    intro: 'Get your profile, your interview and your search in order, then go after the right role.',
    points: [
      { icon: 'file', title: 'Resume and profile', text: 'Clear, professional, and written for the role you want.' },
      { icon: 'mic', title: 'Interview practice', text: 'Mock interviews and the questions you are most likely to face.' },
      { icon: 'search', title: 'Job matching', text: 'Openings that fit your skills, shared as we find them.' },
      { icon: 'compass', title: 'Career counselling', text: 'Clear direction on roles, skills and growth.' },
    ],
    chips: ['IT and software', 'Banking and finance', 'Healthcare', 'Sales and marketing', 'Manufacturing', 'Education'],
    href: '/jobs',
    cta: 'See job services',
  },
}

// Promises: keep only the ones you can truly stand behind.
export const promises: { title: string; text: string; icon: IconName }[] = [
  {
    icon: 'wallet',
    title: 'Plain talk about fees',
    text: 'We tell you the full cost of a course or a service before you decide, including what is not covered.',
  },
  {
    icon: 'user-check',
    title: 'One counsellor from start to finish',
    text: 'You do not have to repeat your story to a new person at every step.',
  },
  {
    icon: 'heart',
    title: 'Parents are part of the conversation',
    text: 'We explain your options in Hindi or English so the whole family can decide together.',
  },
  {
    icon: 'scale',
    title: 'No promises we cannot keep',
    text: 'Nobody can guarantee an admission or a job. We guide you honestly, and tell you early if a course or a role is not a good fit.',
  },
]

// FAQs: edit the answers so they match how your consultancy really works.
export const faqs = [
  {
    q: 'Is the first counselling session free?',
    a: 'Yes. Book a time, then bring your marks, your questions, and your family if you like.',
  },
  {
    q: 'Which courses do you help with?',
    a: 'Engineering, management, science, medical, commerce, arts and law courses. Tell us what interests you when you book, and we will say honestly whether we can help.',
  },
  {
    q: 'Can you guarantee admission or a job?',
    a: 'No, and nobody honestly can. We improve your chances by choosing well with you and preparing your application or profile properly.',
  },
  {
    q: 'What do your services cost?',
    a: 'We explain every fee at your counselling session, before you commit to anything.',
  },
  {
    q: 'How long does the process take?',
    a: 'It depends on the course, the college and the time of year. At your first session we give you a timeline with dates, so you know what to expect.',
  },
  {
    q: 'Can my parents come with me?',
    a: 'Please do. We are happy to explain things to the whole family.',
  },
]
// Student page FAQs: edit to match how you really work.
export const studentFaqs = [
  {
    q: 'What should I bring to the first session?',
    a: 'Your latest marksheets, a rough idea of your budget, and any courses or colleges you already have in mind. Parents are welcome too.',
  },
  {
    q: 'Do you help with scholarships?',
    a: 'Yes. We look for scholarships and financial aid you may qualify for and help you prepare the applications. We cannot promise that one will be awarded.',
  },
  {
    q: 'Can I use only part of your service?',
    a: 'Yes. Some students want only a shortlist, others only help with paperwork. Tell us which part you need.',
  },
  {
    q: 'Do you help with study abroad?',
    a: 'We guide you through visa paperwork and interview preparation. Ask us at the counselling session which countries and courses we can support right now.',
  },
]

// Job page FAQs: edit to match how you really work.
export const jobFaqs = [
  {
    q: 'Do I need experience to get started?',
    a: 'No. Freshers are welcome. We help you present your education, projects and skills clearly.',
  },
  {
    q: 'Do you guarantee a job?',
    a: 'No, and nobody honestly can. We prepare you properly and match you to openings that fit, so your chances are better.',
  },
  {
    q: 'What does it cost?',
    a: 'We explain every fee at your career talk, before you commit to anything.',
  },
  {
    q: 'How long does it take to find a job?',
    a: 'It depends on your field, your skills and the market. At the first session we set a realistic plan, and we review it with you as we go.',
  },
  {
    q: 'Can you help me change careers?',
    a: 'We can help you work out which of your skills carry over and what to learn next. Book a career talk and we will look at your options.',
  },
]

// About page. Add your own founding story as another paragraph.
export const about = {
  story: [
    'We are a counselling team that helps students choose the right course and college, and helps job seekers find roles that suit them.',
    'Families come to us because a decision about a college or a first job shapes years of a young person’s life. Our work is to give clear, honest advice, explain the costs and the risks, and stay with you until the process is done.',
  ],
  mission:
    'To give every student and job seeker honest, practical guidance, so that big decisions are made with full information.',
  vision:
    'A place where choosing a college or a career does not depend on knowing the right person.',
}

// Replace with your real team. Set to [] to hide the team section.
export const team = [
  { name: 'Amarjeet Kumar', role: 'Founder and lead counsellor' },
  { name: 'Amarjeet Kumar', role: 'Student counsellor' },
  { name: 'Amarjeet Kumar', role: 'Career advisor' },
]