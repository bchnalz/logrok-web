const nf = new Intl.NumberFormat("id-ID")

export const fmtInt = (n: number) => nf.format(Math.round(n))
export const fmtDec = (n: number, d = 1) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n)
export const fmtRupiah = (n: number) => "Rp" + nf.format(Math.round(n))

export function fmtDuration(hours: number) {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} mnt`
  const d = Math.floor(hours / 24)
  const h = Math.floor(hours % 24)
  return d ? `${d} hari ${h} jam` : `${h} jam ${Math.round((hours % 1) * 60)} mnt`
}

export function fmtAgo(ts: number, now = Date.now()) {
  const s = Math.max(0, (now - ts) / 1000)
  if (s < 45) return "baru saja"
  if (s < 3600) return `${Math.round(s / 60)} mnt lalu`
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`
  return `${Math.floor(s / 86400)} hari lalu`
}

export function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })
}

export function fmtDay(ts: number) {
  return new Date(ts).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", timeZone: "Asia/Jakarta" })
}
