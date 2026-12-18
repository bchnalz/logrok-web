import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { flagOf, ipConflicts, problemsOf } from "./derive"
import { generate, OFFICERS, rng, type Dataset } from "./generate"
import type { Flag, LogEvent, Pc, Problem, Ticket, TicketStatus } from "./types"

export type PcView = Pc & { flag: Flag; problems: Problem[] }

interface Store extends Dataset {
  list: PcView[]
  byMac: Map<string, PcView>
  live: boolean
  setLive: (v: boolean) => void
  setRole: (mac: string, role: Pc["role"]) => void
  setTicket: (id: number, status: TicketStatus) => void
}

const Ctx = createContext<Store | null>(null)
const TICK_MS = 3500

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Dataset>(() => generate())
  const [live, setLive] = useState(true)

  useEffect(() => {
    if (!live) return
    const r = rng(Date.now() & 0xffff)
    const id = setInterval(() => {
      if (document.hidden) return
      setData((d) => tick(d, r))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [live])

  const derived = useMemo(() => {
    const conflicts = ipConflicts(data.pcs)
    const list: PcView[] = data.pcs.map((p) => ({ ...p, flag: flagOf(p, data.now), problems: problemsOf(p, conflicts) }))
    return { list, byMac: new Map(list.map((p) => [p.mac, p])) }
  }, [data])

  const store = useMemo<Store>(
    () => ({
      ...data,
      ...derived,
      live,
      setLive,
      setRole: (mac, role) =>
        setData((d) => ({ ...d, pcs: d.pcs.map((p) => (p.mac === mac ? { ...p, role } : p)) })),
      setTicket: (id, status) =>
        setData((d) => ({
          ...d,
          tickets: d.tickets.map((t) =>
            t.id === id ? { ...t, status, officer: t.officer || OFFICERS[0] } : t,
          ),
        })),
    }),
    [data, derived, live],
  )
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useData() {
  const s = useContext(Ctx)
  if (!s) throw new Error("useData outside DataProvider")
  return s
}

/** One heartbeat of the simulated fleet: small drifts, the odd PC switching state, now and then a ticket. */
function tick(d: Dataset, r: ReturnType<typeof rng>): Dataset {
  const now = Date.now()
  const events: LogEvent[] = []
  let nextId = (d.events[0]?.id ?? 0) + 1
  const flipIdx = r.chance(0.45) ? r.int(0, d.pcs.length - 1) : -1

  const pcs = d.pcs.map((p, i) => {
    if (i === flipIdx && p.role !== "pelayanan") {
      const online = !p.online
      events.push({ id: nextId++, ts: now, mac: p.mac, type: online ? "nyala" : "mati", detail: online ? "PC menyala" : "Dimatikan normal" })
      return {
        ...p,
        online,
        onSince: online ? now : null,
        lastSeen: now,
        cpu: online ? r.int(8, 30) : 0,
        ram: online ? r.int(40, 70) : 0,
        cpuTrace: [...p.cpuTrace.slice(1), online ? r.int(8, 30) : 0],
      }
    }
    if (!p.online) return p
    const cpu = clamp(p.cpu + r.int(-6, 6) + (r.chance(0.02) ? 40 : 0), 1, 100)
    return {
      ...p,
      cpu,
      ram: clamp(p.ram + r.int(-2, 2), 20, 99),
      lastSeen: now,
      cpuTrace: [...p.cpuTrace.slice(1), cpu],
    }
  })

  let tickets: Ticket[] = d.tickets
  if (r.chance(0.07)) {
    const p = r.pick(pcs)
    const t: Ticket = {
      id: Math.max(...d.tickets.map((x) => x.id)) + 1,
      mac: p.mac,
      ts: now,
      user: p.user.replace("RSUD\\", ""),
      contact: `ext. ${r.int(100, 480)}`,
      text: r.pick(["Aplikasi SIMRS tidak bisa dibuka", "Printer offline", "Komputer tiba-tiba restart"]),
      status: "baru",
      officer: "",
      note: "",
      priority: r.pick(["tinggi", "sedang", "rendah"] as const),
      category: "Aplikasi",
    }
    tickets = [t, ...d.tickets]
    events.push({ id: nextId++, ts: now, mac: p.mac, type: "tiket", detail: `Tiket #${t.id}: ${t.text}` })
  }

  const fleet = d.fleet.slice()
  fleet[fleet.length - 1] = { ...fleet[fleet.length - 1], online: pcs.filter((p) => p.online).length }

  return { ...d, now, pcs, tickets, fleet, events: [...events.reverse(), ...d.events].slice(0, 80) }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}
