import {
  BookOpen,
  ClipboardCheck,
  DoorOpen,
  FileClock,
  GraduationCap,
  Handshake,
  House,
  Inbox,
  KeyRound,
  Search,
  Siren,
  Tent,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '../auth/authApi'

export interface MenuItem {
  to: string
  label: string
  icon: LucideIcon
}

const trainers: MenuItem = { to: '/app/trainers', label: 'Trainers', icon: Users }
const classes: MenuItem = { to: '/app/training', label: 'Classes', icon: BookOpen }
const camps: MenuItem = { to: '/app/camps', label: 'Camps', icon: Tent }
const leaveRequests: MenuItem = { to: '/app/leave-requests', label: 'Leave requests', icon: FileClock }
const staff: MenuItem = { to: '/app/staff', label: 'Staff', icon: UserCog }

const sosAlerts: MenuItem = { to: '/app/sos', label: 'SOS alerts', icon: Siren }
const agents: MenuItem = { to: '/app/agents', label: 'Housing agents', icon: KeyRound }
const houses: MenuItem = { to: '/app/housing', label: 'Houses', icon: House }

/** The menu is also the access list: a page that is not here cannot be opened by that role. */
export const MENU: Record<Role, [MenuItem, ...MenuItem[]]> = {
  NyscNationalHQ: [
  { to: '/app/batches', label: 'Trainer batches', icon: Inbox },
  { to: '/app/partners', label: 'Partners', icon: Handshake },
  trainers,
  classes,
  camps,
  leaveRequests,
  staff,sosAlerts,agents,houses
],
NyscState: [
  { to: '/app/review', label: 'Review trainers', icon: ClipboardCheck },
  trainers,
  classes,
  camps,
  leaveRequests,
  staff,sosAlerts,agents, houses
],
 
  NyscLgi: [trainers, classes, sosAlerts, agents, houses],
  Trainer: [{ to: '/app/classes', label: 'My classes', icon: GraduationCap }],
  CorpsMember: [
    { to: '/app/my-class', label: 'My class', icon: GraduationCap },
    { to: '/app/find-class', label: 'Find a class', icon: Search },
     { to: '/app/my-camp', label: 'My camp', icon: Tent },
     { to: '/app/houses', label: 'Find a house', icon: House },
     { to: '/app/emergency', label: 'Emergency', icon: Siren },
  ],
  Security: [{ to: '/app/gate', label: 'Camp gate', icon: DoorOpen }],
Partner: [{ to: '/app/trained', label: 'Corps members', icon: GraduationCap }],
Agent: [{ to: '/app/my-houses', label: 'My houses', icon: House }],
}