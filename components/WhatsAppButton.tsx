import { MessageCircle } from 'lucide-react'
import { waLink } from '@/lib/contact'

export default function WhatsAppButton() {
  return (
    <a
      href={waLink('Hello, I would like to know more about your services.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e2347]"
    >
      <MessageCircle aria-hidden="true" className="h-7 w-7" />
    </a>
  )
}
