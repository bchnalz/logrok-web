import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, ChevronRight, Command, LogIn, Power, Ticket, TriangleAlert, Usb, Wifi, Download } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { Link } from "react-router"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { Collapse } from "@/components/bp/collapse"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Panel } from "@/components/bp/panel"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { Avatar, Tag } from "@/components/bp/tone"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { FLAG_TEXT, onHours, TARIF, WATT } from "@/data/derive"
import { UNIT_NAME, UNIT_PLACE, UNITS } from "@/data/generate"
import { useData, type PcView } from "@/data/store"
import type { EventType } from "@/data/types"
import { fmtAgo, fmtDay, fmtDuration, fmtInt, fmtRupiah, fmtTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useMediaQuery, usePcParam } from "@/lib/use-pc"

const HOUR = 3_600_000
const DAY = 24 * HOUR
const WIB = 7 * HOUR

export default function Ringkasan() {
  const ready = useSimulatedLoad("ringkasan", 700)
  const { list } = useData()
  const act = list.filter((p) => p.flag === "matikan" || p.flag === "konfirmasi").length
  return (
    <>
      <PageHeader
        title="Pantau PC kantor"
        lead="Kondisi semua PC saat ini: mana yang menyala, mana yang perlu dimatikan, dan mana yang bermasalah."
        action={
          <Link to="/daya?f=tindakan" className="inline-flex h-10 items-center gap-1 rounded-full bg-salmon px-4 text-sm font-semibold text-ink shadow-lg shadow-salmon/30 transition hover:bg-salmon-600 active:scale-[0.98]">
            Lihat {act} PC perlu tindakan <ChevronRight className="size-4" />
          </Link>
        }
      />
      {ready ? <Content /> : <PageSkeleton variant="dash" />}
    </>
  )
}

function Content() {
  const { list, tickets, now } = useData()
  const online = list.filter((p) => p.online).length
  const act = list.filter((p) => p.flag === "matikan" || p.flag === "konfirmasi")
  const high = list.filter((p) => p.problems.some((x) => x.sev === 1)).length
  const newTickets = tickets.filter((t) => t.status === "baru").length

  return (
    <Stagger className="space-y-5">
      <Item className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <Stat value={online} label="PC menyala" sub={`dari ${list.length} PC`} />
        <Stat value={act.length} label="≥24 jam, perlu tindakan" tone={act.length ? "salmon" : undefined} signal="up-bad" />
        <Stat value={high} label="Masalah tingkat tinggi" tone={high ? "salmon" : undefined} signal="up-bad" />
        <Stat value={newTickets} label="Tiket baru" sub={`${tickets.filter((t) => t.status === "proses").length} dikerjakan`} signal="up-bad" />
      </Item>

      <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Item className="lg:sticky lg:top-10">
          <TodayCard />
        </Item>
        <div className="min-w-0 space-y-5">
          <Item>
            <FleetChart />
          </Item>
          <Item>
            <ActionPanel />
          </Item>
        </div>
      </div>

      <Item>
        <UnitWeek now={now} />
      </Item>

      <div className="grid gap-5 xl:grid-cols-2">
        <Item>
          <ProblemKinds />
        </Item>
        <Item>
          <Feed />
        </Item>
      </div>
    </Stagger>
  )
}

function Stat({ value, label, sub, tone, signal = "none" }: { value: number; label: string; sub?: string; tone?: "salmon"; signal?: "up-bad" | "none" }) {
  return (
    <div className="card p-4 lg:p-5">
      <AnimatedNumber value={value} signal={signal} className={cn("block text-3xl font-extrabold tracking-tight", tone ? "text-salmon-700" : "text-teal")} />
      <div className="mt-1 text-[0.6875rem] leading-snug font-semibold tracking-wide text-ink-faint uppercase">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-faint">{sub}</div>}
    </div>
  )
}

/** The dark teal card from JAM's weekly view: today at a glance, then each building. */
function TodayCard() {
  const { list, now, fleet } = useData()
  const online = list.filter((p) => p.online).length
  const kwh = list.reduce((s, p) => s + p.hours7d, 0) * (WATT / 1000)
  const waste = useMemo(() => offHoursKwh(list, fleet[0]?.ts ?? 0), [list, fleet])
  const date = new Date(now).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
  const buildings = ["Gedung A", "Gedung B", "Gedung C"].map((b) => {
    const pcs = list.filter((p) => p.building === b)
    return { b, total: pcs.length, on: pcs.filter((p) => p.online).length, act: pcs.filter((p) => p.flag === "matikan" || p.flag === "konfirmasi").length }
  })
  return (
    <div className="card overflow-hidden">
      <div className="bg-teal p-5 text-white">
        <div className="text-[0.6875rem] font-semibold tracking-[0.14em] text-mint uppercase">Hari ini</div>
        <div className="mt-1 text-xl leading-snug font-bold">{date}</div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Mini value={online} label="Menyala" />
          <Mini value={kwh} label="kWh 7 hari" />
          <Mini value={waste} label="kWh boros" />
        </div>
        <p className="mt-3 text-xs text-white/75">
          Listrik di luar jam kerja ≈ <span className="tnum font-semibold text-white">{fmtRupiah(waste * TARIF)}</span> dalam 7 hari.
        </p>
      </div>
      <div className="flex gap-2 p-3">
        <Link to="/daya" className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-salmon text-sm font-semibold text-ink transition hover:bg-salmon-600">
          Online / Offline
        </Link>
        <button
          type="button"
          onClick={() => document.getElementById("per-unit")?.scrollIntoView({ behavior: "smooth" })}
          className="inline-flex h-10 items-center justify-center rounded-full bg-teal-50 px-4 text-sm font-semibold text-teal transition hover:bg-mint"
        >
          Per unit
        </button>
      </div>
      <ul className="border-t border-line px-5 py-3">
        {buildings.map((x) => (
          <li key={x.b} className="flex items-center gap-2 py-2 text-sm">
            <span className="flex flex-col leading-tight whitespace-nowrap min-[400px]:flex-row min-[400px]:items-baseline min-[400px]:gap-2">
              <span className="font-semibold text-teal">{x.b}</span>
              <span className="text-xs text-ink-faint min-[400px]:text-sm">{x.total} PC</span>
            </span>
            <span className="ml-auto flex gap-1.5">
              <span className="chip bg-mint text-teal">
                <AnimatedNumber value={x.on} /> nyala
              </span>
              {x.act > 0 && <span className="chip bg-blush text-teal-700">{x.act} ≥24 j</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Mini({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl bg-white/10 px-2 py-2.5 text-center">
      <AnimatedNumber value={value} format={(n) => fmtInt(n)} className="block text-lg font-bold" />
      <div className="mt-0.5 text-[0.6875rem] font-semibold tracking-wide text-white/75 uppercase">{label}</div>
    </div>
  )
}

const fleetConfig = { online: { label: "PC menyala", color: "var(--teal)" } } satisfies ChartConfig

function FleetChart() {
  const { fleet, list } = useData()
  const [range, setRange] = useState<"24" | "168">("168")
  const data = range === "24" ? fleet.slice(-24) : fleet
  const wide = useMediaQuery("(min-width: 480px)")
  // Explicit ticks: day starts (WIB) for 7 days, every few hours for 24 hours; fewer on narrow phones so labels never collide.
  const ticks = useMemo(() => {
    const H = 3600_000
    const wibHour = (ts: number) => Math.floor(((ts + 7 * H) % (24 * H)) / H)
    const every = range === "24" ? (wide ? 4 : 6) : 1
    let t = data.filter((d) => (range === "24" ? wibHour(d.ts) % every === 0 : wibHour(d.ts) === 0)).map((d) => d.ts)
    if (range !== "24" && !wide) t = t.filter((_, i) => i % 2 === 0)
    return t
  }, [data, range, wide])
  const peak = Math.max(...data.map((d) => d.online))
  return (
    <Panel
      title="Jumlah PC menyala"
      meta={`${range === "24" ? "24 jam terakhir" : "7 hari terakhir"}, per jam · puncak ${peak} PC`}
      action={
        <Seg
          label="Rentang waktu"
          value={range}
          onChange={setRange}
          items={[
            { value: "24", label: "24 jam" },
            { value: "168", label: "7 hari" },
          ]}
          className="pb-0"
        />
      }
      bodyClassName="pt-2 pl-2 lg:pl-3"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={range} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <ChartContainer config={fleetConfig} className="aspect-auto h-60 w-full sm:h-72">
            <AreaChart data={data} margin={{ left: 0, right: 8, top: 18, bottom: 0 }}>
              <defs>
                <linearGradient id="fill-fleet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--mint)" stopOpacity={1} />
                  <stop offset="100%" stopColor="var(--mint)" stopOpacity={0.15} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="ts"
                tickLine={false}
                axisLine={false}
                ticks={ticks}
                interval={0}
                tickFormatter={(v) => (range === "24" ? fmtTime(v) : fmtDay(v))}
              />
              <YAxis width={34} tickLine={false} axisLine={false} domain={[0, list.length]} />
              <ReferenceLine y={peak} stroke="var(--salmon)" strokeDasharray="4 4" />
              <ChartTooltip
                cursor={{ stroke: "var(--line-strong)" }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, p) => {
                      const ts = p?.[0]?.payload?.ts as number
                      return ts ? `${fmtDay(ts)}, ${fmtTime(ts)}` : ""
                    }}
                  />
                }
              />
              <Area dataKey="online" type="monotone" stroke="var(--teal)" strokeWidth={2} fill="url(#fill-fleet)" animationDuration={1100} />
            </AreaChart>
          </ChartContainer>
        </motion.div>
      </AnimatePresence>
    </Panel>
  )
}

/** JAM's weekly table: units down the side, days across, dark squares with counts. */
function UnitWeek({ now }: { now: number }) {
  const { list, fleet } = useData()
  const start = fleet[0]?.ts ?? now - 167 * HOUR
  const today0 = Math.floor((now + WIB) / DAY) * DAY - WIB
  const days = Array.from({ length: 7 }, (_, i) => today0 - (6 - i) * DAY)
  const dayName = (ts: number) => new Date(ts).toLocaleDateString("id-ID", { weekday: "short", timeZone: "Asia/Jakarta" })
  const dayNum = (ts: number) => new Date(ts).toLocaleDateString("id-ID", { day: "numeric", timeZone: "Asia/Jakarta" })
  const onThatDay = (p: PcView, d0: number) => {
    for (let h = 0; h < 24; h++) {
      const i = Math.round((d0 + h * HOUR - start) / HOUR)
      if (i >= 0 && i < p.uptime.length && p.uptime[i]) return true
    }
    return false
  }
  const overnight = (p: PcView, d0: number) => {
    const i = Math.round((d0 + 3 * HOUR - start) / HOUR)
    return p.role !== "pelayanan" && i >= 0 && i < p.uptime.length && p.uptime[i]
  }
  const rows = UNITS.map((u) => {
    const pcs = list.filter((p) => p.unit === u)
    return {
      u,
      pcs,
      cells: days.map((d0) => ({ on: pcs.filter((p) => onThatDay(p, d0)).length, night: pcs.filter((p) => overnight(p, d0)).length })),
      on: pcs.filter((p) => p.online).length,
      act: pcs.filter((p) => p.flag === "matikan" || p.flag === "konfirmasi").length,
    }
  }).sort((a, b) => b.pcs.length - a.pcs.length)

  const cell = (c: { on: number; night: number }, today: boolean) =>
    c.night > 0 ? (
      <span className="grid size-9 place-items-center rounded-lg bg-blush text-xs font-bold text-teal-700" title={`${c.night} PC non-pelayanan menyala jam 03.00`}>
        {c.night}!
      </span>
    ) : c.on > 0 ? (
      <span className={cn("tnum grid size-9 place-items-center rounded-lg text-xs font-bold", today ? "border-2 border-salmon bg-white text-teal" : "bg-teal text-white")}>{c.on}</span>
    ) : (
      <span className="grid size-9 place-items-center rounded-lg bg-teal-50 text-xs text-ink-faint">·</span>
    )

  return (
    <section id="per-unit" className="scroll-mt-24" aria-label="Per unit, 7 hari">
      {/* phones: one card per unit */}
      <div className="space-y-3 md:hidden">
        <h2 className="text-base font-bold text-teal">Per unit</h2>
        {rows.map((r) => (
          <div key={r.u} className="card flex items-center gap-3 p-4">
            <Avatar text={r.u.slice(0, 2)} />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-ink">{UNIT_NAME[r.u]}</div>
              <div className="truncate text-xs text-ink-faint">
                {UNIT_PLACE[r.u][0]}, Lt {UNIT_PLACE[r.u][1]} · {r.pcs.length} PC
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="chip bg-mint text-teal">{r.on} nyala</span>
                {r.act > 0 && <span className="chip bg-blush text-teal-700">{r.act} ≥24 jam</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* tablets and up: the weekly table */}
      <div className="card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-teal text-white">
                <th scope="col" className="h-16 px-5 text-left font-semibold">Unit</th>
                <th scope="col" className="px-3 text-left font-semibold">Lokasi</th>
                {days.map((d, i) => (
                  <th key={d} scope="col" className={cn("w-12 px-1 text-center font-semibold", i === 6 && "text-mint")}>
                    <div>{dayName(d)}</div>
                    <div className="text-[0.6875rem] font-medium opacity-70">{dayNum(d)}</div>
                  </th>
                ))}
                <th scope="col" className="px-5 text-left font-semibold">Sekarang</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.u} className="border-b border-line last:border-b-0">
                  <td className="py-3 pr-3 pl-5">
                    <div className="flex items-center gap-3">
                      <Avatar text={r.u.slice(0, 2)} />
                      <div>
                        <div className="font-bold text-ink">{UNIT_NAME[r.u]}</div>
                        <div className="text-xs text-ink-faint">{r.pcs.length} PC</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 text-ink-faint">
                    {UNIT_PLACE[r.u][0]}, Lt {UNIT_PLACE[r.u][1]}
                  </td>
                  {r.cells.map((c, i) => (
                    <td key={i} className="px-1 text-center">
                      <span className="inline-grid">{cell(c, i === 6)}</span>
                    </td>
                  ))}
                  <td className="px-5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="chip bg-mint text-teal">
                        <AnimatedNumber value={r.on} /> nyala
                      </span>
                      {r.act > 0 && <span className="chip bg-blush text-teal-700">{r.act} ≥24 j</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-ink-faint">
          Angka = jumlah PC yang menyala hari itu. <b className="text-teal-700">n!</b> = PC non-pelayanan yang masih menyala jam 03.00.
        </p>
      </div>
    </section>
  )
}

function ActionPanel() {
  const { list, now } = useData()
  const { open } = usePcParam()
  const groups = (["matikan", "konfirmasi"] as const).map((f) => ({
    f,
    pcs: list.filter((p) => p.flag === f).sort((a, b) => onHours(b, now) - onHours(a, now)),
  }))
  return (
    <Panel title="Perlu tindakan" meta="PC menyala 24 jam atau lebih" bodyClassName="px-2 pb-3 lg:px-3">
      {groups.map(({ f, pcs }, gi) => (
        <Collapse
          key={f}
          defaultOpen={gi === 0 || pcs.length < 4}
          summary={
            <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              <Tag tone={FLAG_TEXT[f].tone}>{FLAG_TEXT[f].label}</Tag>
              <span className="tnum ml-auto text-sm font-bold text-teal sm:order-last">{pcs.length} PC</span>
              <span className="w-full text-sm text-ink-faint sm:w-auto">{FLAG_TEXT[f].why}</span>
            </span>
          }
        >
          {pcs.length === 0 ? (
            <p className="px-10 pb-3 text-sm text-ink-faint">Tidak ada. Semua PC di grup ini sudah dimatikan.</p>
          ) : (
            <ul className="mx-2 mb-2 space-y-2">
              {pcs.slice(0, 5).map((p) => (
                <li key={p.mac}>
                  <button type="button" onClick={() => open(p.mac)} className="flex w-full items-center gap-3 rounded-xl bg-mint-50 px-3 py-2.5 text-left text-sm transition-colors hover:bg-mint">
                    <Avatar text={p.unit.slice(0, 2)} online={p.online} className="size-9 text-xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold whitespace-nowrap text-ink">{p.hostname}</span>
                      <span className="block truncate text-xs text-ink-faint">{p.room}</span>
                    </span>
                    <span className="tnum w-[4.5rem] shrink-0 text-right text-xs leading-tight font-semibold text-teal min-[400px]:w-auto">{fmtDuration(onHours(p, now))}</span>
                  </button>
                </li>
              ))}
              {pcs.length > 5 && (
                <li>
                  <Link to="/daya?f=tindakan" className="flex min-h-10 items-center gap-1.5 px-3 text-sm font-semibold text-salmon-700 hover:underline">
                    Lihat {pcs.length - 5} PC lainnya <ArrowRight className="size-3.5" />
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Collapse>
      ))}
    </Panel>
  )
}

const EVENT_ICON: Record<EventType, { icon: typeof Power; cls: string; label: string }> = {
  nyala: { icon: Power, cls: "bg-mint text-teal", label: "Nyala" },
  mati: { icon: Power, cls: "bg-teal-50 text-ink-faint", label: "Mati" },
  ip: { icon: Wifi, cls: "bg-teal-50 text-teal", label: "IP" },
  masalah: { icon: TriangleAlert, cls: "bg-blush text-teal-700", label: "Masalah" },
  tiket: { icon: Ticket, cls: "bg-kuning-50 text-warn", label: "Tiket" },
  flashdisk: { icon: Usb, cls: "bg-kuning-50 text-warn", label: "Flashdisk" },
  login: { icon: LogIn, cls: "bg-teal-50 text-teal", label: "Masuk" },
  update: { icon: Download, cls: "bg-mint text-teal", label: "Update" },
  perintah: { icon: Command, cls: "bg-teal-50 text-teal", label: "Perintah" },
}

function Feed() {
  const { events, byMac, now } = useData()
  const { open } = usePcParam()
  return (
    <Panel title="Aktivitas terbaru" meta="diperbarui langsung" className="h-full" bodyClassName="px-3 pb-3 pt-2 lg:px-3">
      <ul className="max-h-[26rem] overflow-y-auto" aria-live="polite">
        <AnimatePresence initial={false}>
          {events.slice(0, 14).map((e) => {
            const pc = byMac.get(e.mac)
            const meta = EVENT_ICON[e.type]
            return (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <button type="button" onClick={() => open(e.mac)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-mint-50">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", meta.cls)} aria-label={meta.label}>
                    <meta.icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-bold text-ink">{pc?.hostname}</span>
                    <span className="block truncate text-xs text-ink-faint">{e.detail}</span>
                  </span>
                  <span className="tnum shrink-0 text-xs text-ink-faint">{fmtAgo(e.ts, now)}</span>
                </button>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </Panel>
  )
}

const kindConfig = { n: { label: "PC", color: "var(--salmon)" } } satisfies ChartConfig
const SEV_FILL: Record<number, string> = { 1: "var(--salmon)", 2: "var(--kuning)", 3: "var(--idle)" }

function ProblemKinds() {
  const { list } = useData()
  const counts = new Map<string, { n: number; sev: number }>()
  for (const p of list)
    for (const x of p.problems) {
      const c = counts.get(x.kind) ?? { n: 0, sev: x.sev }
      counts.set(x.kind, { n: c.n + 1, sev: Math.min(c.sev, x.sev) })
    }
  const data = [...counts.entries()].map(([kind, v]) => ({ kind, ...v })).sort((a, b) => b.n - a.n).slice(0, 9)
  return (
    <Panel
      title="Masalah terbanyak"
      meta="jumlah PC per jenis masalah"
      className="h-full"
      action={
        <Link to="/masalah" className="inline-flex h-9 items-center gap-1 rounded-full bg-teal-50 px-3 text-sm font-semibold text-teal hover:bg-mint">
          Semua <ChevronRight className="size-4" />
        </Link>
      }
    >
      <ChartContainer config={kindConfig} className="aspect-auto w-full" style={{ height: data.length * 36 + 10 }}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }} barCategoryGap={9}>
          <XAxis type="number" dataKey="n" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="kind" width={160} tickLine={false} axisLine={false} tick={{ fill: "var(--ink-soft)", fontSize: 12, fontWeight: 500 }} />
          <ChartTooltip cursor={{ fill: "var(--mint-50)" }} content={<ChartTooltipContent hideIndicator />} />
          <Bar
            dataKey="n"
            animationDuration={900}
            label={{ position: "right", fill: "var(--teal)", fontSize: 12, fontWeight: 700 }}
            shape={(props: unknown) => {
              const { x, y, width, height, payload } = props as { x: number; y: number; width: number; height: number; payload: { sev: number } }
              return <rect x={x} y={y} width={Math.max(0, width)} height={height} fill={SEV_FILL[payload.sev]} rx={height / 2} />
            }}
          />
        </BarChart>
      </ChartContainer>
      <Legend />
    </Panel>
  )
}

function Legend() {
  const dot = (c: string, t: ReactNode) => (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2.5 rounded-full", c)} /> {t}
    </span>
  )
  return (
    <div className="mt-3 flex gap-4 text-xs text-ink-faint">
      {dot("bg-salmon", "tinggi")}
      {dot("bg-kuning", "sedang")}
      {dot("bg-idle", "rendah")}
    </div>
  )
}

/** kWh spent by non-service PCs outside office hours (before 07:00, after 17:00, weekends), WIB. */
function offHoursKwh(list: PcView[], start: number) {
  let hours = 0
  for (const p of list) {
    if (p.role === "pelayanan") continue
    p.uptime.forEach((on, h) => {
      if (!on) return
      const d = new Date(start + h * HOUR + WIB)
      const hr = d.getUTCHours()
      const wd = d.getUTCDay()
      if (wd === 0 || wd === 6 || hr < 7 || hr >= 17) hours++
    })
  }
  return hours * (WATT / 1000)
}
