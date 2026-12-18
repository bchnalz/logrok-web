export type Role = "belum" | "pelayanan" | "biasa"
export type Flag = "matikan" | "konfirmasi" | "ok-pelayanan" | "pernah-24j" | ""
export type Severity = 1 | 2 | 3

export interface Problem {
  sev: Severity
  /** Short category, used for grouping ("Disk C: hampir penuh") */
  kind: string
  text: string
}

export interface Antivirus {
  name: string
  enabled: boolean
  uptodate: boolean
}

export interface Inventory {
  manufacturer: string
  model: string
  serial: string
  cpu: string
  ramGb: number
  diskModel: string
  diskType: "SSD" | "HDD"
  diskGb: number
  diskHealth: "Healthy" | "Warning"
  osName: string
  osVersion: string
  winActivated: boolean
  office: { name: string; activated: boolean }
  antivirus: Antivirus
  lastUpdateDays: number
  rebootPending: boolean
  bsod7d: number
  unexpectedShutdown7d: number
  printer: string
  monitor: string
  monitors: number
  purchaseYear: number
  warrantyYear: number
  cpuTempC: number
  ramSlots: string
}

export interface NetInfo {
  type: "LAN" | "Wi-Fi"
  linkMbps: number
  gatewayMs: number
  serverMs: number
  internetMs: number | null
  loss: number
  rxGb7d: number
  txGb7d: number
}

export interface Pc {
  mac: string
  hostname: string
  unit: string
  building: string
  floor: number
  room: string
  userName: string
  ip: string
  expectedIp: string
  user: string
  role: Role
  note: string
  agentVersion: string
  online: boolean
  /** epoch ms the current session started (online only) */
  onSince: number | null
  lastSeen: number
  hours7d: number
  longestH: number
  longCount: number
  cpu: number
  ram: number
  diskFreeGb: number
  inv: Inventory
  net: NetInfo
  usbBlocked: boolean
  /** 7 days × 24 hours on/off, oldest first */
  uptime: boolean[]
  /** last 60 CPU samples, 1 min apart */
  cpuTrace: number[]
}

export type EventType = "nyala" | "mati" | "ip" | "masalah" | "tiket" | "flashdisk" | "login" | "update" | "perintah"

export interface LogEvent {
  id: number
  ts: number
  mac: string
  type: EventType
  detail: string
}

export type TicketStatus = "baru" | "proses" | "selesai"

export interface Ticket {
  id: number
  mac: string
  ts: number
  user: string
  contact: string
  text: string
  status: TicketStatus
  officer: string
  note: string
  priority: "tinggi" | "sedang" | "rendah"
  category: string
}

export interface FleetPoint {
  ts: number
  online: number
}
