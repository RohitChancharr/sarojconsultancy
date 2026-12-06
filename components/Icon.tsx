import {
  GraduationCap, Briefcase, Users, Trophy, CalendarCheck, MessagesSquare, ListChecks,
  FileText, Plane, BadgeCheck, Mic, Search, Compass, Award, Wallet, UserCheck,
  HeartHandshake, Scale, MapPin, Clock, Phone, Mail,
  Megaphone,
} from 'lucide-react'

const icons = {
  graduation: GraduationCap,
  briefcase: Briefcase,
  users: Users,
  trophy: Trophy,
  calendar: CalendarCheck,
  chat: MessagesSquare,
  list: ListChecks,
  file: FileText,
  plane: Plane,
  badge: BadgeCheck,
  mic: Mic,
  search: Search,
  compass: Compass,
  award: Award,
  wallet: Wallet,
  'user-check': UserCheck,
  heart: HeartHandshake,
  scale: Scale,
  pin: MapPin,
  clock: Clock,
  phone: Phone,
  mail: Mail,
  megaphone: Megaphone,
}

export type IconName = keyof typeof icons

export default function Icon({
  name,
  className,
  strokeWidth = 1.75,
}: {
  name: IconName
  className?: string
  strokeWidth?: number
}) {
  const Cmp = icons[name]
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}