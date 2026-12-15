import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Power, Ticket, TriangleAlert, Usb, Wifi } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { Collapse } from "@/components/bp/collapse"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Panel } from "@/components/bp/panel"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { StatusDot, Tag } from "@/components/bp/tone"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { FLAG_TEXT, onHours, TARIF, WATT } from "@/data/derive"
import { UNIT_NAME, UNITS } from "@/data/generate"
import { useData, type PcView } from "@/data/store"
import type { EventType } from "@/data/types"
import { fmtAgo, fmtDay, fmtDuration, fmtInt, fmtRupiah, fmtTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePcParam } from "@/lib/use-pc"

export default function Ringkasan() {
  const ready = useSimulatedLoad("ringkasan", 700)
  return (
    <>
      <PageHeader
        title="Ringkasan"
        lead="Kondisi semua PC kantor saat ini: mana yang menyala, mana yang perlu dimatikan, dan mana yang bermasalah."
      />
      {ready ? <Content /> : <PageSkeleton variant="dash" />}
    </>
  )
}

function Content() {
  const { list, tickets, fleet } = useData()
  const online = list.filter((p) => p.online).length
  const act = list.filter((p) => p.flag === "matikan" || p.flag === "konfirmasi")
  const high = list.filter((p) => p.problems.some((x) => x.sev === 1)).length
  const newTickets = tickets.filter((t) => t.status === "baru").length
  const kwh = list.reduce((s, p) => s + p.hours7d, 0) * (WATT / 1000)
  const waste = useMemo(() => offHoursKwh(list, fleet[0]?.ts ?? 0), [list, fleet])

  return (
    <Stagger className="space-y-4">
      {/* Title block: one measured strip, read left to right like the corner block of a drawing. */}
      <Item>
        <section aria-label="Angka utama" className="ticks grid grid-cols-2 rounded-sm border bg-paper-raised/70 md:grid-cols-3 xl:grid-cols-5">
          <Figure label="PC menyala sekarang" to="/daya">
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber value={online} signal="none" className="text-[2rem] leading-none font-medium" />
              <span className="num text-sm text-ink-faint">/ {list.length}</span>
            </div>
            <Fraction value={online / list.length} />
          </Figure>
          <Figure label="≥24 jam, perlu tindakan" to="/daya?f=tindakan" tone={act.length ? "warn" : undefined}>
            <AnimatedNumber value={act.length} signal="up-bad" className="text-[2rem] leading-none font-medium" />
            <p className="mt-2 text-xs text-ink-soft">
              {act.filter((p) => p.flag === "matikan").length} harus dimatikan, {act.filter((p) => p.flag === "konfirmasi").length} perlu dipastikan
            </p>
          </Figure>
          <Figure label="Masalah tingkat tinggi" to="/masalah" tone={high ? "danger" : undefined}>
            <AnimatedNumber value={high} signal="up-bad" className="text-[2rem] leading-none font-medium" />
            <p className="mt-2 text-xs text-ink-soft">PC dengan disk, antivirus, atau IP yang harus segera dicek</p>
          </Figure>
          <Figure label="Tiket baru" to="/tiket">
            <AnimatedNumber value={newTickets} signal="up-bad" className="text-[2rem] leading-none font-medium" />
            <p className="mt-2 text-xs text-ink-soft">{tickets.filter((t) => t.status === "proses").length} sedang dikerjakan</p>
          </Figure>
          <Figure label="Listrik 7 hari" className="col-span-2 md:col-span-2 xl:col-span-1">
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber value={kwh} format={(n) => fmtInt(n)} className="text-[2rem] leading-none font-medium" />
              <span className="text-sm text-ink-faint">kWh</span>
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              <span className="num text-warn">{fmtRupiah(waste * TARIF)}</span> terpakai di luar jam kerja oleh PC non-pelayanan
            </p>
          </Figure>
        </section>
      </Item>

      <div className="grid gap-4 xl:grid-cols-3">
        <Item className="xl:col-span-2">
          <FleetChart />
        </Item>
        <Item>
          <UnitPanel />
        </Item>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Item className="xl:col-span-2">
          <ActionPanel />
        </Item>
        <Item>
          <Feed />
        </Item>
      </div>

      <Item>
        <ProblemKinds />
      </Item>
    </Stagger>
  )
}

function Figure({ label, children, to, tone, className }: { label: string; children: React.ReactNode; to?: string; tone?: "warn" | "danger"; className?: string }) {
  const body = (
    <>
      <div className="mb-2 flex items-center gap-2 text-xs text-ink-soft">
        {tone && <span className={cn("size-1.5 rounded-full", tone === "warn" ? "bg-warn" : "bg-danger")} aria-hidden />}
        {label}
        {to && <ArrowRight className="ml-auto size-3.5 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />}
      </div>
      {children}
    </>
  )
  const cls = cn(
    "group block border-line p-4 [&:not(:last-child)]:border-r max-md:[&:nth-child(2n)]:border-r-0 max-md:[&:nth-child(-n+4)]:border-b md:max-xl:[&:nth-child(3n)]:border-r-0 md:max-xl:[&:nth-child(-n+3)]:border-b",
    to && "transition-colors hover:bg-ink/4",
    className,
  )
  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

function Fraction({ value }: { value: number }) {
  return (
    <div className="mt-3 h-1.5 overflow-hidden rounded-[1px] bg-ink/10">
      <div className="h-full origin-left bg-online transition-transform duration-700 ease-[var(--ease-out-expo)]" style={{ transform: `scaleX(${value})` }} />
    </div>
  )
}

const fleetConfig = { online: { label: "PC menyala", color: "var(--cyan)" } } satisfies ChartConfig

function FleetChart() {
  const { fleet, list } = useData()
  const [range, setRange] = useState<"24" | "168">("168")
  const data = range === "24" ? fleet.slice(-24) : fleet
  const peak = Math.max(...data.map((d) => d.online))
  return (
    <Panel
      title="Jumlah PC menyala"
      meta={range === "24" ? "24 jam terakhir, per jam" : "7 hari terakhir, per jam"}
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
      bodyClassName="pt-2 pl-1"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={range} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <ChartContainer config={fleetConfig} className="aspect-auto h-64 w-full sm:h-72">
            <AreaChart data={data} margin={{ left: 0, right: 8, top: 18, bottom: 0 }}>
              <defs>
                <pattern id="hatch-fleet" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="var(--cyan)" strokeOpacity=".35" strokeWidth="1.2" />
                </pattern>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="2 4" />
              <XAxis
                dataKey="ts"
                tickLine={false}
                axisLine={{ stroke: "var(--line-strong)" }}
                minTickGap={36}
                tickFormatter={(v) => (range === "24" ? fmtTime(v) : fmtDay(v))}
                interval={range === "24" ? 3 : 23}
              />
              <YAxis width={34} tickLine={false} axisLine={false} domain={[0, list.length]} />
              <ReferenceLine
                y={peak}
                stroke="var(--warn)"
                strokeDasharray="4 4"
                label={{ value: `puncak ${peak}`, position: "insideTopRight", fill: "var(--warn)", fontSize: 11 }}
              />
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
              <Area dataKey="online" type="stepAfter" stroke="var(--cyan)" strokeWidth={1.6} fill="url(#hatch-fleet)" animationDuration={1100} />
            </AreaChart>
          </ChartContainer>
        </motion.div>
      </AnimatePresence>
    </Panel>
  )
}

function UnitPanel() {
  const { list } = useData()
  const rows = UNITS.map((u) => {
    const pcs = list.filter((p) => p.unit === u)
    return { u, total: pcs.length, on: pcs.filter((p) => p.online).length, bad: pcs.filter((p) => p.problems.some((x) => x.sev === 1)).length }
  }).sort((a, b) => b.total - a.total)
  const max = Math.max(...rows.map((r) => r.total))
  return (
    <Panel title="Per unit" meta="menyala dari total" className="h-full">
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li key={r.u} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-3 text-sm">
            <span className="truncate text-ink-soft" title={UNIT_NAME[r.u]}>
              {UNIT_NAME[r.u]}
            </span>
            <div className="relative h-3" style={{ width: `${(r.total / max) * 100}%` }}>
              <div className="hatch absolute inset-0 rounded-[1px] border border-line text-ink/20" />
              <div
                className="absolute inset-y-0 left-0 w-full origin-left rounded-[1px] bg-cyan/85 transition-transform duration-700 ease-[var(--ease-out-expo)]"
                style={{ transform: `scaleX(${r.total ? r.on / r.total : 0})` }}
              />
            </div>
            <span className="num text-right text-xs text-ink-soft">
              <AnimatedNumber value={r.on} className="text-ink" />/{r.total}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-4 text-xs text-ink-faint">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[1px] bg-cyan/85" /> menyala
        </span>
        <span className="flex items-center gap-1.5">
          <span className="hatch size-2.5 rounded-[1px] border border-line text-ink/30" /> mati
        </span>
      </div>
    </Panel>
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
    <Panel title="Perlu tindakan" meta="PC menyala 24 jam atau lebih" bodyClassName="p-2">
      {groups.map(({ f, pcs }, gi) => (
        <Collapse
          key={f}
          defaultOpen={gi === 0 || pcs.length < 4}
          summary={
            <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              <Tag tone={FLAG_TEXT[f].tone}>{FLAG_TEXT[f].label}</Tag>
              <span className="num ml-auto text-sm sm:order-last">{pcs.length} PC</span>
              <span className="w-full text-sm text-ink-soft sm:w-auto">{FLAG_TEXT[f].why}</span>
            </span>
          }
        >
          {pcs.length === 0 ? (
            <p className="px-10 pb-3 text-sm text-ink-faint">Tidak ada. Semua PC di grup ini sudah dimatikan.</p>
          ) : (
            <ul className="mb-2 ml-9 divide-y divide-dashed divide-line border-l border-dashed">
              {pcs.slice(0, 5).map((p) => (
                <li key={p.mac}>
                  <button type="button" onClick={() => open(p.mac)} className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-ink/5">
                    <StatusDot online={p.online} />
                    <span className="font-medium">{p.hostname}</span>
                    <span className="hidden text-ink-faint sm:inline">{UNIT_NAME[p.unit]}</span>
                    <span className="tnum ml-auto text-ink-soft">{fmtDuration(onHours(p, now))}</span>
                  </button>
                </li>
              ))}
              {pcs.length > 5 && (
                <li>
                  <Link to="/daya?f=tindakan" className="flex min-h-11 items-center gap-2 px-3 text-sm text-cyan hover:underline">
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
  nyala: { icon: Power, cls: "text-online", label: "Nyala" },
  mati: { icon: Power, cls: "text-ink-faint", label: "Mati" },
  ip: { icon: Wifi, cls: "text-cyan", label: "IP" },
  masalah: { icon: TriangleAlert, cls: "text-warn", label: "Masalah" },
  tiket: { icon: Ticket, cls: "text-cyan", label: "Tiket" },
  flashdisk: { icon: Usb, cls: "text-warn", label: "Flashdisk" },
}

function Feed() {
  const { events, byMac, now } = useData()
  const { open } = usePcParam()
  return (
    <Panel title="Aktivitas terbaru" meta="langsung" className="h-full" bodyClassName="p-0">
      <ul className="max-h-[26rem] overflow-y-auto" aria-live="polite">
        <AnimatePresence initial={false}>
          {events.slice(0, 12).map((e) => {
            const pc = byMac.get(e.mac)
            const meta = EVENT_ICON[e.type]
            return (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, height: 0, backgroundColor: "oklch(0.84 0.115 212 / 0.16)" }}
                animate={{ opacity: 1, height: "auto", backgroundColor: "oklch(0.84 0.115 212 / 0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], backgroundColor: { duration: 1.6 } }}
                className="overflow-hidden border-b border-dashed last:border-b-0"
              >
                <button type="button" onClick={() => open(e.mac)} className="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-ink/4">
                  <meta.icon className={cn("mt-0.5 size-4 shrink-0", meta.cls)} aria-label={meta.label} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">
                      <span className="font-medium">{pc?.hostname}</span> <span className="text-ink-soft">{e.detail}</span>
                    </span>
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

const kindConfig = { n: { label: "PC", color: "var(--warn)" } } satisfies ChartConfig

function ProblemKinds() {
  const { list } = useData()
  const counts = new Map<string, { n: number; sev: number }>()
  for (const p of list)
    for (const x of p.problems) {
      const c = counts.get(x.kind) ?? { n: 0, sev: x.sev }
      counts.set(x.kind, { n: c.n + 1, sev: Math.min(c.sev, x.sev) })
    }
  const data = [...counts.entries()].map(([kind, v]) => ({ kind, ...v })).sort((a, b) => b.n - a.n).slice(0, 8)
  return (
    <Panel
      title="Masalah terbanyak"
      meta="jumlah PC per jenis masalah"
      action={
        <Link to="/masalah" className="inline-flex h-9 items-center gap-1.5 text-sm text-cyan hover:underline">
          Semua masalah <ArrowRight className="size-3.5" />
        </Link>
      }
    >
      <ChartContainer config={kindConfig} className="aspect-auto w-full" style={{ height: data.length * 34 + 10 }}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }} barCategoryGap={8}>
          <defs>
            {(["danger", "warn", "idle"] as const).map((t) => (
              <pattern key={t} id={`hatch-${t}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill={`var(--${t})`} fillOpacity=".18" />
                <line x1="0" y1="0" x2="0" y2="6" stroke={`var(--${t})`} strokeOpacity=".8" strokeWidth="1.4" />
              </pattern>
            ))}
          </defs>
          <XAxis type="number" dataKey="n" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="kind" width={150} tickLine={false} axisLine={false} tick={{ fill: "var(--ink-soft)", fontSize: 12 }} />
          <ChartTooltip cursor={{ fill: "oklch(0.96 0.01 240 / 0.04)" }} content={<ChartTooltipContent hideIndicator />} />
          <Bar
            dataKey="n"
            radius={1}
            animationDuration={900}
            label={{ position: "right", fill: "var(--ink)", fontSize: 12, fontFamily: "var(--font-mono)" }}
            shape={(props: unknown) => {
              const { x, y, width, height, payload } = props as { x: number; y: number; width: number; height: number; payload: { sev: number } }
              const t = payload.sev === 1 ? "danger" : payload.sev === 2 ? "warn" : "idle"
              return <rect x={x} y={y} width={Math.max(0, width)} height={height} fill={`url(#hatch-${t})`} stroke={`var(--${t})`} strokeWidth={1} rx={1} />
            }}
          />
        </BarChart>
      </ChartContainer>
      <div className="mt-2 flex gap-4 text-xs text-ink-faint">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[1px] border border-danger bg-danger/30" /> tinggi</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[1px] border border-warn bg-warn/30" /> sedang</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[1px] border border-idle bg-idle/30" /> rendah</span>
      </div>
    </Panel>
  )
}

/** kWh spent by non-service PCs outside office hours (before 07:00, after 17:00, weekends), WIB. */
function offHoursKwh(list: PcView[], start: number) {
  let hours = 0
  for (const p of list) {
    if (p.role === "pelayanan") continue
    p.uptime.forEach((on, h) => {
      if (!on) return
      const d = new Date(start + h * 3_600_000 + 7 * 3_600_000)
      const hr = d.getUTCHours()
      const wd = d.getUTCDay()
      if (wd === 0 || wd === 6 || hr < 7 || hr >= 17) hours++
    })
  }
  return hours * (WATT / 1000)
}

