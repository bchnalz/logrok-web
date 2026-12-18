import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { RotateCcw, MessageSquareText } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { toast } from "sonner"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { Seg } from "@/components/bp/seg"
import { Meter, StatusDot, Tag } from "@/components/bp/tone"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { FLAG_TEXT, onHours, ROLE_TEXT, SEV_TONE } from "@/data/derive"
import { useData, type PcView } from "@/data/store"
import type { Role } from "@/data/types"
import { fmtAgo, fmtDuration } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useMediaQuery, usePcParam } from "@/lib/use-pc"

export function PcDetailHost() {
  const { mac, close } = usePcParam()
  const { byMac } = useData()
  const desktop = useMediaQuery("(min-width: 768px)")
  // keep the last PC while the closing animation plays
  const last = useRef<PcView | null>(null)
  const pc = mac ? byMac.get(mac) ?? null : null
  if (pc) last.current = pc
  const shown = pc ?? last.current
  const open = !!pc

  if (desktop)
    return (
      <Dialog open={open} onOpenChange={(v) => !v && close()}>
        <DialogContent onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }} className="max-h-[88dvh] outline-none gap-0 overflow-y-auto p-0 sm:max-w-3xl">
          {shown && <Body pc={shown} />}
        </DialogContent>
      </Dialog>
    )
  return (
    <Sheet open={open} onOpenChange={(v) => !v && close()}>
      <SheetContent side="bottom" onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }} className="max-h-[92dvh] gap-0 overflow-y-auto rounded-t-3xl border-0 p-0 outline-none pb-[var(--safe-bottom)]">
        <div className="sticky top-0 z-10 flex justify-center bg-popover pt-2 pb-1" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-teal-50" />
        </div>
        {shown && <Body pc={shown} sheet />}
      </SheetContent>
    </Sheet>
  )
}

type TabKey = "kondisi" | "spek" | "riwayat"

function Body({ pc, sheet }: { pc: PcView; sheet?: boolean }) {
  const { now, setRole } = useData()
  const [tab, setTab] = useState<TabKey>("kondisi")
  const [confirm, setConfirm] = useState(false)
  const reduce = useReducedMotion()
  const Title = sheet ? SheetTitle : DialogTitle
  const Desc = sheet ? SheetDescription : DialogDescription
  const flag = pc.flag ? FLAG_TEXT[pc.flag] : null
  const hrs = onHours(pc, now)

  useEffect(() => setTab("kondisi"), [pc.mac])

  return (
    <div>
      <div className="bg-linear-to-br from-mint-50 to-white px-5 pt-4 pb-4 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pr-8">
          <StatusDot online={pc.online} />
          <Title className="text-xl font-semibold tracking-[-0.01em]">{pc.hostname}</Title>
          {flag && (
            <Tag tone={flag.tone} title={flag.why}>
              {flag.label}
            </Tag>
          )}
        </div>
        <Desc className="mt-1.5 text-sm text-ink-soft">
          {pc.room} · {pc.userName} ·{" "}
          {pc.online ? `menyala ${fmtDuration(hrs)}` : `terakhir terlihat ${fmtAgo(pc.lastSeen, now)}`}
        </Desc>
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs">
          <KV k="IP" v={pc.ip} mono />
          <KV k="MAC" v={pc.mac} mono />
          <KV k="Agent" v={`v${pc.agentVersion}`} mono />
          {pc.online && <KV k="Suhu CPU" v={`${pc.inv.cpuTempC}°C`} mono />}
        </dl>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <Gauge label="CPU" value={pc.online ? pc.cpu : 0} suffix="%" off={!pc.online} />
          <Gauge label="RAM" value={pc.online ? pc.ram : 0} suffix="%" off={!pc.online} />
          <Gauge
            label="Disk C:"
            value={100 - (pc.diskFreeGb / pc.inv.diskGb) * 100}
            suffix="%"
            warn={80}
            bad={90}
            hint={`sisa ${pc.diskFreeGb.toFixed(0)} GB`}
          />
        </div>
      </div>

      <div className="px-5 pt-3 sm:px-6">
        <Seg<TabKey>
          label="Bagian detail PC"
          fill
          value={tab}
          onChange={setTab}
          items={[
            { value: "kondisi", label: "Kondisi", count: pc.problems.length },
            { value: "spek", label: "Spesifikasi" },
            { value: "riwayat", label: "Riwayat" },
          ]}
        />
      </div>

      <div className="relative min-h-64 px-5 py-4 sm:px-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {tab === "kondisi" && <Kondisi pc={pc} onRole={(r) => {
              setRole(pc.mac, r)
              toast.success(`${pc.hostname} ditandai: ${ROLE_TEXT[r]}`)
            }} />}
            {tab === "spek" && <Spek pc={pc} />}
            {tab === "riwayat" && <Riwayat pc={pc} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-2 border-t px-5 py-4 sm:px-6">
        <Button variant="outline" disabled={!pc.online} onClick={() => toast("Pesan siap dikirim", { description: `Jendela pesan akan muncul di layar ${pc.hostname}.` })}>
          <MessageSquareText /> Kirim pesan
        </Button>
        <Button variant="outline" disabled={!pc.online} onClick={() => setConfirm(true)}>
          <RotateCcw /> Restart PC
        </Button>
        {!pc.online && <span className="self-center text-xs text-ink-faint">Tindakan tersedia saat PC menyala.</span>}
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Restart {pc.hostname}?</DialogTitle>
            <DialogDescription>
              Pengguna <b className="text-ink">{pc.user}</b> mendapat peringatan 5 menit untuk menyimpan pekerjaan, lalu PC restart sendiri.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                setConfirm(false)
                toast.success("Perintah restart dikirim", { description: `${pc.hostname} restart dalam 5 menit.` })
              }}
            >
              Kirim perintah restart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function KV({ k, v, mono }: { k: string; v: ReactNode; mono?: boolean }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-ink-faint">{k}</dt>
      <dd className={cn("text-ink-soft", mono && "num")}>{v}</dd>
    </div>
  )
}

function Gauge({ label, value, suffix, off, warn = 75, bad = 90, hint }: { label: string; value: number; suffix: string; off?: boolean; warn?: number; bad?: number; hint?: string }) {
  return (
    <div className="ticks rounded-xl border p-3">
      <div className="truncate text-xs text-ink-faint">{label}</div>
      <div className="mt-1 flex items-baseline gap-0.5">
        {off ? (
          <span className="num text-xl text-ink-faint">—</span>
        ) : (
          <>
            <AnimatedNumber value={value} className="text-xl font-medium" />
            <span className="text-xs text-ink-faint">{suffix}</span>
          </>
        )}
      </div>
      <Meter value={off ? 0 : value} warn={warn} bad={bad} className="mt-2" label={label} />
      {hint && <div className="mt-1.5 text-xs leading-snug text-ink-faint">{hint}</div>}
    </div>
  )
}

function Kondisi({ pc, onRole }: { pc: PcView; onRole: (r: Role) => void }) {
  return (
    <div className="space-y-5">
      {pc.problems.length === 0 ? (
        <p className="rounded-xl border border-online/40 px-4 py-5 text-sm text-ink-soft">
          Tidak ada masalah yang terdeteksi. Antivirus, update, disk, dan jaringan dalam batas normal.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border">
          {pc.problems.map((p, i) => (
            <motion.li
              key={p.kind + p.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
              className="flex items-start gap-3 px-3 py-2.5"
            >
              <Tag tone={SEV_TONE[p.sev]} className="mt-px w-16 justify-center">
                {["", "Tinggi", "Sedang", "Rendah"][p.sev]}
              </Tag>
              <div className="min-w-0 text-sm">
                <div className="font-medium">{p.kind}</div>
                <div className="text-ink-soft">{p.text}</div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <div>
        <h3 className="mb-2 text-sm font-medium">Peran PC</h3>
        <p className="mb-3 text-xs text-ink-soft">PC pelayanan boleh menyala terus. PC biasa yang menyala 24 jam atau lebih ditandai untuk dimatikan.</p>
        <Seg<Role>
          label="Peran PC"
          fill
          value={pc.role}
          onChange={onRole}
          items={[
            { value: "belum", label: "Belum diatur" },
            { value: "pelayanan", label: "Pelayanan" },
            { value: "biasa", label: "PC biasa" },
          ]}
        />
      </div>
    </div>
  )
}

function Spek({ pc }: { pc: PcView }) {
  const i = pc.inv
  const rows: [string, ReactNode][] = [
    ["Perangkat", `${i.manufacturer} ${i.model}`],
    ["Serial", <span className="num">{i.serial}</span>],
    ["Prosesor", i.cpu],
    ["RAM", <span className="num">{i.ramGb} GB · {i.ramSlots} terisi</span>],
    ["Disk", `${i.diskModel} (${i.diskType}, ${i.diskGb} GB)`],
    ["Sistem operasi", `${i.osName} ${i.osVersion}${i.winActivated ? "" : " · belum aktif"}`],
    ["Office", `${i.office.name}${i.office.activated ? "" : " · belum aktif"}`],
    ["Antivirus", `${i.antivirus.name} · ${i.antivirus.enabled ? (i.antivirus.uptodate ? "aktif, terbaru" : "aktif, belum update") : "mati"}`],
    ["Windows Update", `${i.lastUpdateDays} hari lalu${i.rebootPending ? " · perlu restart" : ""}`],
    ["Printer", i.printer],
    ["Monitor", `${i.monitor}${i.monitors > 1 ? ` · ${i.monitors} layar` : ""}`],
    ["Tahun pembelian", <span className="num">{i.purchaseYear}</span>],
    ["Garansi", <span className="num">{i.warrantyYear >= new Date().getFullYear() ? `sampai ${i.warrantyYear}` : `habis ${i.warrantyYear}`}</span>],
    ["Lokasi", pc.room],
    ["Pengguna", pc.userName],
  ]
  return (
    <dl className="grid gap-x-6 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 border-b py-2 text-sm sm:block">
          <dt className="text-xs text-ink-faint">{k}</dt>
          <dd className="text-right text-ink sm:mt-0.5 sm:text-left">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

const cpuConfig = { cpu: { label: "CPU", color: "var(--cyan)" } } satisfies ChartConfig

const HOUR = 3_600_000
const WIB = 7 * HOUR

function Riwayat({ pc }: { pc: PcView }) {
  const { fleet, now } = useData()
  const start = fleet[0]?.ts ?? now - 167 * HOUR
  // align to clock hours (WIB): 7 calendar days ending today, 00..23
  const today0 = Math.floor((now + WIB) / (24 * HOUR)) * 24 * HOUR - WIB
  const days = Array.from({ length: 7 }, (_, d) =>
    Array.from({ length: 24 }, (_, h): boolean | null => {
      const ts = today0 - (6 - d) * 24 * HOUR + h * HOUR
      const i = Math.round((ts - start) / HOUR)
      return i < 0 || i >= pc.uptime.length ? null : pc.uptime[i]
    }),
  )
  const data = pc.cpuTrace.map((v, i) => ({ t: i - 59, cpu: v }))
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="text-sm font-semibold whitespace-nowrap">Nyala per jam</h3>
          <span className="text-xs text-ink-faint">
            <span className="num text-ink-soft">{pc.hours7d}</span> jam dalam 7 hari · terlama <span className="num text-ink-soft">{pc.longestH}</span> jam
          </span>
        </div>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-[2px]">
            {days.map((row, d) => (
              <Row key={d} label={d === 6 ? "Kini" : `H-${6 - d}`} row={row} d={d} />
            ))}
            <span />
            {Array.from({ length: 24 }, (_, h) => (
              <span key={h} className="num pt-1 text-center text-[0.6875rem] text-ink-faint">
                {h % 6 === 0 ? String(h).padStart(2, "0") : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-medium">CPU 60 menit terakhir</h3>
          <span className="text-xs text-ink-faint">tiap menit</span>
        </div>
        {pc.online ? (
          <ChartContainer config={cpuConfig} className="aspect-auto h-40 w-full">
            <AreaChart data={data} margin={{ left: 0, right: 4, top: 6, bottom: 0 }}>
              <defs>
                <linearGradient id="g-cpu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--mint)" stopOpacity=".95" /><stop offset="1" stopColor="var(--mint)" stopOpacity=".15" /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="2 4" />
              <XAxis dataKey="t" tickLine={false} axisLine={false} tickFormatter={(v) => (v === 0 ? "kini" : `${v}m`)} interval={14} />
              <YAxis domain={[0, 100]} ticks={[0, 50, 100]} width={28} tickLine={false} axisLine={false} />
              <ChartTooltip cursor={{ stroke: "var(--line-strong)" }} content={<ChartTooltipContent hideLabel formatter={(v) => <span className="num">CPU {v as number}%</span>} />} />
              <Area dataKey="cpu" type="monotone" stroke="var(--teal)" strokeWidth={2} fill="url(#g-cpu)" animationDuration={900} animationEasing="ease-out" isAnimationActive />
            </AreaChart>
          </ChartContainer>
        ) : (
          <p className="rounded-xl border px-4 py-5 text-sm text-ink-faint">PC sedang mati. Grafik CPU muncul lagi saat PC menyala.</p>
        )}
      </div>
    </div>
  )
}

function Row({ label, row, d }: { label: string; row: (boolean | null)[]; d: number }) {
  return (
    <>
      <span className="num self-center text-[0.6875rem] text-ink-faint">{label}</span>
      {row.map((on, h) => (
        <motion.span
          key={h}
          initial={{ opacity: 0, scaleY: 0.2 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ delay: (d * 24 + h) * 0.0025, duration: 0.25 }}
          title={on === null ? "belum ada data" : on ? "menyala" : "mati"}
          className={cn("h-4 rounded-full", on ? "bg-teal" : on === null ? "bg-transparent" : "border border-line bg-transparent")}
        />
      ))}
    </>
  )
}
