
import {
  ClipboardCheck,
  GraduationCap,
  House,
  Inbox,
  Search,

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
const welcome: MenuItem = { to: '/app/welcome', label: 'Welcome', icon: House }

/** The menu is also the access list: a page that is not here cannot be opened by that role. */
export const MENU: Record<Role, [MenuItem, ...MenuItem[]]> = {
  NyscNationalHQ: [
    { to: '/app/batches', label: 'Trainer batches', icon: Inbox },
    trainers,
    { to: '/app/staff', label: 'Staff', icon: UserCog },
  ],
  NyscState: [
    { to: '/app/review', label: 'Review trainers', icon: ClipboardCheck },
  
    trainers,
    { to: '/app/staff', label: 'LGIs', icon: UserCog },
  ],
  NyscLgi: [trainers],
  Trainer: [{ to: '/app/classes', label: 'My classes', icon: GraduationCap }],
  CorpsMember: [{ to: '/app/find-trainer', label: 'Find a trainer', icon: Search }],
  Partner: [welcome],
  Agent: [welcome],
}