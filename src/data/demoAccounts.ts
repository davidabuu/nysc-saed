export type LoginTab = 'corps' | 'other'

export interface DemoAccount {
  tab: LoginTab
  role: string
  name: string
  id: string
  secret: string
}

/** Made-up people for the demo only. Never put real NINs or passwords here. */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    tab: 'corps',
    role: 'Corps member',
    name: 'Chiamaka Obi',
    id: '00000000001',
    secret: 'NYSC/DEMO/2026/000001',
  },
  {
    tab: 'other',
    role: 'Trainer',
    name: 'Tunde Bakare',
    id: 'trainer@demo.test',
    secret: 'demo1234',
  },
  {
    tab: 'other',
    role: 'Partner',
    name: 'Ngozi Eze',
    id: 'partner@demo.test',
    secret: 'demo1234',
  },
  {
    tab: 'other',
    role: 'NYSC staff',
    name: 'Hauwa Sani',
    id: 'staff@demo.test',
    secret: 'demo1234',
  },
]