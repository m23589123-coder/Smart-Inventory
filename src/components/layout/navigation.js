import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Undo2,
} from 'lucide-react'

export const navigation = [
  { label: 'nav.main', items: [{ to: '/', key: 'nav.dashboard', icon: LayoutDashboard }] },
  {
    label: 'nav.inventory',
    items: [
      { to: '/products', key: 'nav.products', icon: Package },
      { to: '/movements', key: 'nav.movements', icon: ArrowLeftRight },
      { to: '/expiry', key: 'nav.expiry', icon: CalendarClock },
      { to: '/audit', key: 'nav.audit', icon: ClipboardCheck },
    ],
  },
  {
    label: 'nav.records',
    items: [
      { to: '/sales', key: 'nav.sales', icon: ShoppingCart },
      { to: '/purchases', key: 'nav.purchases', icon: Truck },
      { to: '/returns', key: 'nav.returns', icon: Undo2 },
    ],
  },
  {
    label: 'nav.insights',
    items: [
      { to: '/alerts', key: 'nav.alerts', icon: Bell, badge: true },
      { to: '/reports', key: 'nav.reports', icon: BarChart3 },
      { to: '/settings', key: 'nav.settings', icon: Settings },
    ],
  },
]
