import type { FleetPoint, LogEvent, Pc, Role, Ticket } from "./types"

/** Small deterministic PRNG so the demo fleet looks the same on every load. */
export function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: <T,>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)],
    chance: (p: number) => next() < p,
  }
}

export const UNITS = ["LOKET", "ADM", "KEU", "IGD", "RM", "FARMASI", "POLI", "GUDANG", "HRD", "IT", "LAB", "RAD", "ICU", "RANAP"] as const
export const UNIT_NAME: Record<string, string> = {
  LOKET: "Loket Pendaftaran",
  ADM: "Administrasi",
  KEU: "Keuangan",
  IGD: "IGD",
  RM: "Rekam Medis",
  FARMASI: "Farmasi",
  POLI: "Poliklinik",
  GUDANG: "Gudang",
  HRD: "Kepegawaian",
  IT: "Instalasi IT",
  LAB: "Laboratorium",
  RAD: "Radiologi",
  ICU: "ICU",
  RANAP: "Rawat Inap",
}
/** where each unit sits: building and floor */
export const UNIT_PLACE: Record<string, [string, number]> = {
  LOKET: ["Gedung A", 1], IGD: ["Gedung A", 1], RM: ["Gedung A", 2], FARMASI: ["Gedung A", 1], POLI: ["Gedung B", 1],
  ADM: ["Gedung C", 2], KEU: ["Gedung C", 2], HRD: ["Gedung C", 3], IT: ["Gedung C", 3], GUDANG: ["Gedung C", 1],
  LAB: ["Gedung B", 2], RAD: ["Gedung B", 1], ICU: ["Gedung A", 3], RANAP: ["Gedung B", 3],
}
const UNIT_WEIGHT: [string, number][] = [["LOKET", 16], ["POLI", 18], ["RANAP", 14], ["ADM", 12], ["KEU", 10], ["FARMASI", 10], ["RM", 9], ["IGD", 10], ["LAB", 9], ["RAD", 7], ["ICU", 7], ["HRD", 8], ["IT", 12], ["GUDANG", 8]]
const FIRST = ["Andi", "Budi", "Citra", "Dewi", "Eka", "Fajar", "Gita", "Hadi", "Indah", "Joko", "Kartika", "Lukman", "Maya", "Nanda", "Oki", "Putri", "Rudi", "Sinta", "Tono", "Wulan", "Yusuf", "Zahra"]
const LAST = ["Pratama", "Santoso", "Wijaya", "Lestari", "Saputra", "Hidayat", "Kusuma", "Rahman", "Nugroho", "Permata"]

const MODELS = [
  ["Dell", "OptiPlex 3080"],
  ["HP", "ProDesk 400 G7"],
  ["Lenovo", "ThinkCentre M70s"],
  ["Acer", "Veriton M200"],
  ["ASUS", "ExpertCenter D5"],
] as const
const CPUS = [
  "Intel Core i3-10100 @ 3.60GHz",
  "Intel Core i5-10500 @ 3.10GHz",
  "Intel Core i3-7100 @ 3.90GHz",
  "AMD Ryzen 5 5600G",
  "Intel Pentium G4560 @ 3.50GHz",
]
export const OFFICERS = ["Rizky", "Nadia", "Bayu", "Sari"]

type Kind = "pelayanan" | "lupa" | "nyala-terus" | "kantor"

const HOUR = 3_600_000
const WIB = 7 * HOUR

function hourOfDay(ts: number) {
  return new Date(ts + WIB).getUTCHours()
}
function weekday(ts: number) {
  const d = new Date(ts + WIB).getUTCDay()
  return d >= 1 && d <= 5
}

const TICKET_TEXT: [string, string][] = [
  ["Printer", "Printer tidak mau mencetak, kertas macet terus"],
  ["Kinerja", "Komputer lambat sekali sejak pagi"],
  ["Aplikasi", "Tidak bisa login SIMRS, muncul error koneksi"],
  ["Perangkat keras", "Monitor berkedip dan kadang mati sendiri"],
  ["Aplikasi", "Minta dipasangkan aplikasi BPJS terbaru"],
  ["Jaringan", "Internet putus-putus di ruangan"],
  ["Perangkat keras", "Keyboard beberapa tombol tidak berfungsi"],
  ["Kinerja", "Muncul layar biru waktu buka Excel"],
  ["Perangkat keras", "Scanner tidak terdeteksi"],
  ["Perangkat keras", "Mouse tidak bergerak, sudah ganti port"],
  ["Akun", "Minta reset password email kantor"],
  ["Perangkat keras", "Suara speaker tidak keluar"],
  ["Printer", "Hasil cetak bergaris dan pudar"],
  ["Aplikasi", "Aplikasi antrean tertutup sendiri"],
  ["Jaringan", "Tidak bisa buka folder bersama di server"],
  ["Akun", "Akun Windows terkunci setelah salah password"],
  ["Kinerja", "Disk C penuh, tidak bisa simpan file"],
  ["Aplikasi", "PACS radiologi lambat saat buka gambar"],
]

function weightedUnit(r: ReturnType<typeof rng>) {
  const total = UNIT_WEIGHT.reduce((s, [, w]) => s + w, 0)
  let x = r.next() * total
  for (const [u, w] of UNIT_WEIGHT) if ((x -= w) < 0) return u as (typeof UNITS)[number]
  return "IT"
}

export interface Dataset {
  now: number
  pcs: Pc[]
  events: LogEvent[]
  tickets: Ticket[]
  fleet: FleetPoint[]
}

export function generate(count = 150, seed = 11): Dataset {
  const r = rng(seed)
  const now = Math.floor(Date.now() / 60_000) * 60_000
  const startHour = Math.floor(now / HOUR) * HOUR - 167 * HOUR
  const pcs: Pc[] = []

  for (let i = 1; i <= count; i++) {
    const unit = weightedUnit(r)
    const [building, floor] = UNIT_PLACE[unit]
    const first = r.pick(FIRST)
    const last = r.pick(LAST)
    const vlan = UNITS.indexOf(unit) + 10
    const roll = r.next()
    const kind: Kind =
(unit === "LOKET" || unit === "IGD" || unit === "ICU" || unit === "RANAP") && roll < 0.6
        ? "pelayanan"
        : roll < 0.16
          ? "lupa"
          : roll < 0.23
            ? "nyala-terus"
            : "kantor"
    const [manufacturer, model] = r.pick(MODELS)
    const ramGb = r.pick([4, 4, 8, 8, 8, 16])
    const hdd = r.chance(0.25)
    const diskGb = r.pick([238, 476, 932])
    const diskFreeGb = +(diskGb * (r.chance(0.08) ? r.next() * 0.07 + 0.02 : r.next() * 0.5 + 0.2)).toFixed(1)
    const lastUpdateDays = r.chance(0.85) ? r.pick([3, 5, 9, 12, 20]) : r.int(35, 200)

    const uptime: boolean[] = []
    let leftOn = false
    const absent = Array.from({ length: 8 }, () => r.chance(0.12))
    for (let h = 0; h < 168; h++) {
      const ts = startHour + h * HOUR
      const hr = hourOfDay(ts)
      const work = weekday(ts) && hr >= 7 && hr <= 16
      let on: boolean
      if (kind === "pelayanan") on = !(h % 96 === 75)
      else if (kind === "nyala-terus") on = true
      else if (kind === "lupa") {
        if (work) {
          if (hr === 16 && r.chance(0.18)) leftOn = true
          on = true
        } else on = leftOn
        if (leftOn && work && hr === 8 && r.chance(0.5)) leftOn = false
      } else on = work && !absent[Math.floor(h / 24)] && !(hr === 7 && r.chance(0.3)) && !(hr === 16 && r.chance(0.35))
      uptime.push(on)
    }

    let run = 0
    for (let h = 167; h >= 0 && uptime[h]; h--) run++
    const online = uptime[167]
    const onSince = online ? now - (run - 1) * HOUR - r.int(5, 55) * 60_000 : null
    let longest = 0
    let longCount = 0
    let cur = 0
    for (const on of uptime) {
      if (on) cur++
      else {
        if (cur >= 24) longCount++
        longest = Math.max(longest, cur)
        cur = 0
      }
    }
    if (cur >= 24) longCount++
    longest = Math.max(longest, cur)

    const role: Role =
      kind === "pelayanan" ? (r.chance(0.65) ? "pelayanan" : "belum") : r.chance(0.55) ? "biasa" : "belum"
    const ip = `10.10.${vlan}.${20 + (i % 200)}`
    const expectedIp = r.chance(0.3) ? (r.chance(0.12) ? `10.10.${vlan}.${120 + (i % 100)}` : ip) : ""
    const avName = r.pick(["Windows Defender", "ESET Endpoint Security"])
    const baseCpu = r.int(4, 40)
    const bought = r.int(2015, 2025)

    pcs.push({
      mac: `00-1A-2B-00-${(i >> 8).toString(16).padStart(2, "0").toUpperCase()}-${(i & 255).toString(16).padStart(2, "0").toUpperCase()}`,
      hostname: `${unit}-${String(i).padStart(3, "0")}`,
      unit,
      building,
      floor,
      room: `${building}, Lt ${floor}, ${UNIT_NAME[unit]}${r.chance(0.5) ? ` ${r.int(1, 6)}` : ""}`,
      userName: `${first} ${last}`,
      ip,
      expectedIp,
      user: `RSUD\\${first.toLowerCase()}.${last[0].toLowerCase()}`,
      role,
      note: role === "pelayanan" ? `Pelayanan ${UNIT_NAME[unit]}` : "",
      agentVersion: r.pick(["2.1", "2.1", "2.1", "2.0", "1.9"]),
      online,
      onSince,
      lastSeen: online ? now - r.int(0, 4) * 60_000 : Math.min(now - r.int(20, 50) * 60_000, startHour + uptime.lastIndexOf(true) * HOUR + r.int(10, 55) * 60_000),
      hours7d: uptime.filter(Boolean).length,
      longestH: longest,
      longCount,
      cpu: online ? baseCpu : 0,
      ram: online ? r.int(38, 96) : 0,
      diskFreeGb,
      usbBlocked: r.chance(0.7),
      uptime,
      cpuTrace: Array.from({ length: 60 }, () => (online ? Math.max(1, Math.min(100, baseCpu + r.int(-12, 25))) : 0)),
      inv: {
        manufacturer,
        model,
        serial: "SN" + Array.from({ length: 8 }, () => r.pick([..."ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"])).join(""),
        cpu: r.pick(CPUS),
        ramGb,
        diskModel: hdd ? "Seagate ST1000DM010" : "Samsung PM981 NVMe",
        diskType: hdd ? "HDD" : "SSD",
        diskGb,
        diskHealth: r.chance(0.03) ? "Warning" : "Healthy",
        osName: r.chance(0.04) ? "Windows 7 Pro" : r.pick(["Windows 10 Pro", "Windows 10 Pro", "Windows 11 Pro"]),
        osVersion: r.pick(["22H2", "23H2", "24H2"]),
        winActivated: r.chance(0.95),
        office: {
          name: r.pick(["Office Standard 2019", "Office Home & Business 2021"]),
          activated: r.chance(0.93),
        },
        antivirus: { name: avName, enabled: r.chance(0.94), uptodate: r.chance(0.92) },
        lastUpdateDays,
        rebootPending: r.chance(0.1),
        bsod7d: r.pick([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4]),
        unexpectedShutdown7d: r.pick([0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 5]),
        printer: r.pick(["EPSON L3210", "HP LaserJet M211", "Canon G2010", "—"]),
        monitor: r.pick(["Dell E2016H", "AOC 22B1HS", "Samsung S22R350", "Lenovo LS19"]),
        monitors: r.chance(0.18) ? 2 : 1,
        purchaseYear: bought,
        warrantyYear: bought + r.pick([1, 3, 3, 5]),
        cpuTempC: r.int(38, r.chance(0.06) ? 92 : 72),
        ramSlots: r.pick(["1 dari 2 slot", "2 dari 2 slot", "2 dari 4 slot"]),
      },
      net: {
        type: r.chance(0.9) ? "LAN" : "Wi-Fi",
        linkMbps: r.pick([1000, 1000, 1000, 100, 100, 10]),
        gatewayMs: +(r.next() * 2 + 0.3).toFixed(1),
        serverMs: +(r.next() * 4 + 0.6).toFixed(1),
        internetMs: r.chance(0.94) ? r.int(9, 48) : null,
        loss: r.chance(0.9) ? 0 : r.int(2, 18),
        rxGb7d: +(r.next() * 14 + 0.4).toFixed(1),
        txGb7d: +(r.next() * 3 + 0.1).toFixed(1),
      },
    })
  }

  // Two machines fighting over one address makes a good "IP bentrok" sample.
  const live = pcs.filter((p) => p.online)
  if (live.length > 3) live[3].ip = live[1].ip

  const fleet: FleetPoint[] = Array.from({ length: 168 }, (_, h) => ({
    ts: startHour + h * HOUR,
    online: pcs.reduce((n, p) => n + (p.uptime[h] ? 1 : 0), 0),
  }))

  const events: LogEvent[] = []
  let id = 1
  for (let k = 0; k < 120; k++) {
    const p = r.pick(pcs)
    const type = r.pick(["nyala", "nyala", "mati", "mati", "ip", "masalah", "flashdisk", "login", "login", "update", "perintah"] as const)
    events.push({
      id: id++,
      ts: now - r.int(1, 1400) * 60_000,
      mac: p.mac,
      type,
      detail:
        type === "nyala"
          ? "PC menyala"
          : type === "mati"
            ? r.pick(["Dimatikan normal", "Mati tanpa laporan"])
            : type === "ip"
              ? `IP berubah ke ${p.ip}`
              : type === "masalah"
                ? r.pick(["Disk C: hampir penuh", "Antivirus belum update", "CPU tinggi terus", "Suhu CPU tinggi", "Blue screen"])
                : type === "login"
                  ? `${p.user} masuk`
                  : type === "update"
                    ? r.pick(["Windows Update KB5048652 terpasang", "Definisi antivirus diperbarui", "Agent diperbarui ke v2.1"])
                    : type === "perintah"
                      ? r.pick(["Restart dari dashboard selesai", "Pesan ditampilkan ke pengguna", "Jadwal mati malam dijalankan"])
                      : r.pick(["SanDisk Cruze 32 GB dicolok", "Kingston DT 16 GB dicolok", "Toshiba 64 GB dicolok"]),
    })
  }
  events.sort((a, b) => b.ts - a.ts)

  const tickets: Ticket[] = Array.from({ length: 46 }, (_, k) => {
    const p = r.pick(pcs)
    const status = k < 7 ? "baru" : k < 15 ? "proses" : "selesai"
    const [category, text] = r.pick(TICKET_TEXT)
    return {
      id: 1040 + k,
      mac: p.mac,
      ts: now - (k * 2 + r.int(0, 3)) * HOUR - r.int(0, 59) * 60_000,
      user: p.user.replace("RSUD\\", ""),
      contact: `ext. ${r.int(100, 480)}`,
      text,
      category,
      priority: r.pick(["tinggi", "sedang", "sedang", "rendah"] as const),
      status,
      officer: status === "baru" ? "" : r.pick(OFFICERS),
      note: status === "selesai" ? r.pick(["Sudah dibersihkan", "Driver dipasang ulang", "Kabel LAN diganti", "Restart spooler"]) : "",
    }
  })

  return { now, pcs, events, tickets, fleet }
}
