import { HardDrive, LayoutDashboard, Network, Power, ShieldCheck, Ticket, TriangleAlert, type LucideIcon } from "lucide-react"

export interface NavItem {
  to: string
  label: string
  short: string
  icon: LucideIcon
  /** shown in the phone tab bar; the rest live under "Lainnya" */
  primary: boolean
}

export const NAV: NavItem[] = [
  { to: "/", label: "Ringkasan", short: "Ringkasan", icon: LayoutDashboard, primary: true },
  { to: "/daya", label: "Online / Offline", short: "Daya", icon: Power, primary: true },
  { to: "/masalah", label: "PC Bermasalah", short: "Masalah", icon: TriangleAlert, primary: true },
  { to: "/tiket", label: "Tiket", short: "Tiket", icon: Ticket, primary: true },
  { to: "/inventaris", label: "Inventaris", short: "Inventaris", icon: HardDrive, primary: false },
  { to: "/jaringan", label: "Jaringan", short: "Jaringan", icon: Network, primary: false },
  { to: "/keamanan", label: "Keamanan", short: "Keamanan", icon: ShieldCheck, primary: false },
]
