import { site } from '@/lib/site'

export const telLink = `tel:${site.phone.replace(/[^\d+]/g, '')}`

export function waLink(message?: string) {
  const base = `https://wa.me/${site.phone.replace(/\D/g, '')}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}