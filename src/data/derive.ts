import type { Flag, Pc, Problem, Severity } from "./types"

export const WATT = 150
export const TARIF = 1444.7
export const LONG_HOURS = 24

export const FLAG_TEXT: Record<Exclude<Flag, "">, { label: string; tone: Tone; why: string }> = {
  matikan: { label: "≥24 jam: matikan", tone: "danger", why: "PC biasa yang nyala 24 jam atau lebih, harus dimatikan" },
  konfirmasi: { label: "≥24 jam: pelayanan?", tone: "warn", why: "Nyala 24 jam atau lebih, tentukan apakah ini PC pelayanan" },
  "ok-pelayanan": { label: "Pelayanan", tone: "online", why: "PC pelayanan, boleh nyala terus" },
  "pernah-24j": { label: "Pernah ≥24 jam", tone: "idle", why: "Pernah nyala 24 jam atau lebih dalam 7 hari terakhir" },
}
export const ROLE_TEXT = { belum: "Belum ditentukan", pelayanan: "Pelayanan", biasa: "PC biasa" } as const
export const SEV_TEXT: Record<Severity, string> = { 1: "Tinggi", 2: "Sedang", 3: "Rendah" }

export type Tone = "online" | "warn" | "danger" | "idle" | "cyan"
export const SEV_TONE: Record<Severity, Tone> = { 1: "danger", 2: "warn", 3: "idle" }

export function onHours(pc: Pc, now: number) {
  return pc.online && pc.onSince ? (now - pc.onSince) / 3_600_000 : 0
}

export function flagOf(pc: Pc, now: number): Flag {
  const longNow = onHours(pc, now) >= LONG_HOURS
  if (pc.role === "pelayanan") return "ok-pelayanan"
  if (longNow && pc.role === "biasa") return "matikan"
  if ((longNow || pc.longCount) && pc.role === "belum") return "konfirmasi"
  if (pc.longCount && pc.role === "biasa") return "pernah-24j"
  return ""
}

export function problemsOf(pc: Pc, conflicts: Map<string, string[]>): Problem[] {
  const out: Problem[] = []
  const inv = pc.inv
  const add = (sev: Severity, kind: string, text: string) => out.push({ sev, kind, text })
  if (pc.expectedIp && pc.ip !== pc.expectedIp) add(1, "IP tidak sesuai", `IP ${pc.ip}, seharusnya ${pc.expectedIp}`)
  const others = conflicts.get(pc.ip)?.filter((h) => h !== pc.hostname)
  if (pc.online && others?.length) add(1, "IP bentrok", `${pc.ip} juga dipakai ${others.join(", ")}`)
  if ((pc.diskFreeGb / inv.diskGb) * 100 < 10)
    add(1, "Disk C: hampir penuh", `Sisa ${pc.diskFreeGb.toFixed(1)} GB dari ${inv.diskGb} GB`)
  if (inv.diskHealth !== "Healthy") add(1, "Disk bermasalah", `${inv.diskModel} melaporkan ${inv.diskHealth}`)
  if (!inv.antivirus.enabled) add(1, "Antivirus mati", inv.antivirus.name)
  else if (!inv.antivirus.uptodate) add(2, "Antivirus belum update", inv.antivirus.name)
  if (inv.lastUpdateDays > 30) add(2, "Windows Update lama", `Terakhir ${inv.lastUpdateDays} hari lalu`)
  if (inv.rebootPending) add(3, "Perlu restart", "Restart untuk menyelesaikan update")
  if (!inv.winActivated) add(2, "Windows belum aktif", `${inv.osName} tidak berlisensi`)
  if (!inv.office.activated) add(2, "Office belum aktif", inv.office.name)
  if (inv.bsod7d) add(inv.bsod7d >= 3 ? 1 : 2, "Blue screen", `${inv.bsod7d}× dalam 7 hari`)
  if (inv.unexpectedShutdown7d >= 3) add(3, "Mati mendadak", `${inv.unexpectedShutdown7d}× dalam 7 hari`)
  if (pc.online && pc.ram >= 90) add(3, "RAM hampir penuh", `Terpakai ${pc.ram}%`)
  if (pc.online && pc.cpu >= 85) add(2, "CPU tinggi terus", `Rata-rata ${pc.cpu}% beberapa menit terakhir`)
  if (pc.online && pc.net.loss >= 5) add(2, "Paket hilang", `${pc.net.loss}% ke gateway`)
  if (pc.online && inv.cpuTempC >= 85) add(2, "Suhu CPU tinggi", `${inv.cpuTempC}°C, cek kipas dan debu`)
  if (inv.osName.includes("Windows 7")) add(1, "Windows 7 tidak didukung", "Sudah tidak mendapat update keamanan")
  if (pc.online && pc.net.linkMbps <= 10) add(3, "Link lambat", `Kartu jaringan tersambung ${pc.net.linkMbps} Mbps`)
  return out.sort((a, b) => a.sev - b.sev)
}

export function ipConflicts(pcs: Pc[]) {
  const m = new Map<string, string[]>()
  for (const p of pcs) if (p.online) m.set(p.ip, [...(m.get(p.ip) ?? []), p.hostname])
  for (const [k, v] of m) if (v.length < 2) m.delete(k)
  return m
}
