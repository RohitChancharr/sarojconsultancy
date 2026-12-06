import { Resend } from 'resend'
import nodemailer from 'nodemailer'
import { site } from '@/lib/site'
import { parseDate } from '@/lib/booking'

const brevoKey = process.env.BREVO_API_KEY
const brevoSender = process.env.BREVO_SENDER_EMAIL
const resendKey = process.env.RESEND_API_KEY
const resendFrom = process.env.RESEND_FROM
const gmailUser = process.env.GMAIL_USER
const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '')
export const adminEmail = process.env.ADMIN_NOTIFY_EMAIL

const brevoReady = Boolean(brevoKey && brevoSender)
const gmailReady = Boolean(gmailUser && gmailPass)
const resendReady = Boolean(resendKey && resendKey !== 'add-later')

export const emailEnabled = brevoReady || gmailReady || resendReady
// Brevo and Gmail can email anyone. Resend can email customers only after a domain is verified.
export const customerEmailEnabled =
  brevoReady || gmailReady || (resendReady && Boolean(resendFrom))

type Row = Record<string, string | number | null>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (v: unknown): v is string =>
  typeof v === 'string' && EMAIL_RE.test(v)

export function esc(v: unknown) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function sendEmail(opts: {
  to: string
  subject: string
  html: string
  replyTo?: string
}) {
  if (!emailEnabled) return false
  const subject = opts.subject.replace(/[\r\n]+/g, ' ').slice(0, 200)

  try {
    // 1. Brevo over HTTPS (works on Render's free plan)
    if (brevoReady) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey as string,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: site.name, email: brevoSender },
          to: [{ email: opts.to }],
          subject,
          htmlContent: opts.html,
          ...(opts.replyTo ? { replyTo: { email: opts.replyTo } } : {}),
        }),
      })
      if (!res.ok) {
        console.error('Brevo error:', res.status, await res.text())
        return false
      }
      return true
    }

    // 2. Gmail over SMTP (works on your computer, blocked on Render's free plan)
    if (gmailReady) {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: gmailUser, pass: gmailPass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      })
      await transporter.sendMail({
        from: `"${site.name.replace(/"/g, '')}" <${gmailUser}>`,
        to: opts.to,
        subject,
        html: opts.html,
        replyTo: opts.replyTo,
      })
      return true
    }

    // 3. Resend
    const resend = new Resend(resendKey)
    const { error } = await resend.emails.send({
      from: resendFrom ?? `${site.name} <onboarding@resend.dev>`,
      to: opts.to,
      subject,
      html: opts.html,
      replyTo: opts.replyTo,
    })
    if (error) {
      console.error('Email error:', error.message)
      return false
    }
    return true
  } catch (e) {
    console.error('Email failed:', e)
    return false
  }
}

/* ---------- Layout helpers ---------- */
function layout(title: string, body: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827">
  <div style="background:#1d4ed8;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0;font-size:18px;font-weight:bold">${esc(site.name)}</div>
  <div style="border:1px solid #e5e7eb;border-top:0;padding:20px;border-radius:0 0 8px 8px">
    <h2 style="margin:0 0 12px;font-size:18px">${esc(title)}</h2>
    ${body}
  </div>
  <p style="font-size:12px;color:#6b7280;text-align:center">${esc(site.phone)} | ${esc(site.email)}</p>
</div>`
}

function table(items: [string, unknown][]) {
  const filled = items.filter(([, v]) => v !== null && v !== undefined && v !== '')
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${filled
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 8px;color:#6b7280;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:6px 8px">${esc(v)}</td></tr>`
    )
    .join('')}</table>`
}

const prettyDate = (d: unknown) =>
  parseDate(String(d)).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

const service = (a: Row) =>
  a.type === 'student' ? 'Student consultancy' : 'Job consultancy'

function button(href: string, label: string) {
  return `<p style="margin:16px 0 0"><a href="${esc(href)}" style="background:#1d4ed8;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:bold">${esc(label)}</a></p>`
}

/* ---------- Owner emails ---------- */
export function adminNewAppointment(a: Row) {
  return {
    subject: `New appointment: ${a.name}, ${a.time_slot}`,
    html: layout(
      'New appointment request',
      table([
        ['Name', a.name],
        ['Phone', a.phone],
        ['Email', a.email],
        ['Service', service(a)],
        ['Course', a.course],
        ['Date', prettyDate(a.appointment_date)],
        ['Time', a.time_slot],
        ['Note', a.message],
      ]) + button(`${site.url}/admin/appointments?status=pending`, 'Open in admin panel')
    ),
  }
}

export function adminNewInquiry(kind: 'student' | 'job_seeker', r: Row) {
  const isStudent = kind === 'student'
  return {
    subject: `New ${isStudent ? 'student' : 'job seeker'} inquiry: ${r.name}`,
    html: layout(
      `New ${isStudent ? 'student' : 'job seeker'} inquiry`,
      table(
        isStudent
          ? [
              ['Name', r.name],
              ['Phone', r.phone],
              ['Email', r.email],
              ['Education', r.education],
              ['Target course', r.target_course],
              ['Preferred state or city', r.target_country],
              ['Note', r.notes],
            ]
          : [
              ['Name', r.name],
              ['Phone', r.phone],
              ['Email', r.email],
              ['Skills', r.skills],
              ['Experience (years)', r.experience_years],
              ['Preferred role', r.preferred_role],
              ['Note', r.notes],
            ]
      ) + button(`${site.url}/admin/${isStudent ? 'students' : 'job-seekers'}`, 'Open in admin panel')
    ),
  }
}

/* ---------- Customer emails ---------- */
const appointmentCopy = {
  received: {
    subject: 'We received your appointment request',
    title: 'Request received',
    text: 'Thank you. We will call or message you soon to confirm this time.',
  },
  confirmed: {
    subject: 'Your appointment is confirmed',
    title: 'Appointment confirmed',
    text: 'Your appointment is confirmed. If you need to change it, please call us.',
  },
  rescheduled: {
    subject: 'Your appointment time has changed',
    title: 'Appointment rescheduled',
    text: 'Your appointment has been moved. The new time is below.',
  },
  cancelled: {
    subject: 'Your appointment was cancelled',
    title: 'Appointment cancelled',
    text: `Your appointment has been cancelled. You are welcome to book another time on our website or call us on ${site.phone}.`,
  },
}

export function customerAppointment(
  a: Row,
  event: 'received' | 'confirmed' | 'rescheduled' | 'cancelled'
) {
  const c = appointmentCopy[event]
  return {
    subject: `${c.subject} | ${site.name}`,
    html: layout(
      c.title,
      `<p style="font-size:14px;margin:0 0 12px">Hello ${esc(a.name)},</p>
       <p style="font-size:14px;margin:0 0 12px">${esc(c.text)}</p>` +
        table([
          ['Service', service(a)],
          ['Course', a.course],
          ['Date', prettyDate(a.appointment_date)],
          ['Time', a.time_slot],
        ])
    ),
  }
}

export function customerInquiry(kind: 'student' | 'job_seeker', r: Row) {
  return {
    subject: `We received your inquiry | ${site.name}`,
    html: layout(
      'Thank you for contacting us',
      `<p style="font-size:14px;margin:0 0 12px">Hello ${esc(r.name)},</p>
       <p style="font-size:14px;margin:0">We received your ${
         kind === 'student' ? 'student' : 'job'
       } inquiry and our team will contact you soon. You can also reach us on ${esc(site.phone)}.</p>`
    ),
  }
}