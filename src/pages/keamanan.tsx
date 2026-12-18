import { Usb } from "lucide-react"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { Collapse } from "@/components/bp/collapse"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Panel } from "@/components/bp/panel"
import { Item, Stagger } from "@/components/bp/reveal"
import { StatusDot } from "@/components/bp/tone"
import { useData, type PcView } from "@/data/store"
import { fmtAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePcParam } from "@/lib/use-pc"

interface Check {
  label: string
  ok: (p: PcView) => boolean
  why: (p: PcView) => string
}

const CHECKS: Check[] = [
  { label: "Antivirus aktif dan terbaru", ok: (p) => p.inv.antivirus.enabled && p.inv.antivirus.uptodate, why: (p) => `${p.inv.antivirus.name}: ${p.inv.antivirus.enabled ? "belum update" : "mati"}` },
  { label: "Windows Update dalam 30 hari", ok: (p) => p.inv.lastUpdateDays <= 30, why: (p) => `terakhir ${p.inv.lastUpdateDays} hari lalu` },
  { label: "Windows berlisensi", ok: (p) => p.inv.winActivated, why: (p) => `${p.inv.osName} belum aktif` },
  { label: "Office berlisensi", ok: (p) => p.inv.office.activated, why: (p) => `${p.inv.office.name} belum aktif` },
  { label: "Flashdisk diblokir", ok: (p) => p.usbBlocked, why: () => "USB storage masih terbuka" },
  { label: "Agent versi terbaru (2.1)", ok: (p) => p.agentVersion === "2.1", why: (p) => `masih v${p.agentVersion}` },
]

export default function Keamanan() {
  const ready = useSimulatedLoad("keamanan")
  return (
    <>
      <PageHeader title="Keamanan" lead="Seberapa banyak PC yang sudah memenuhi setiap syarat keamanan. Buka satu baris untuk melihat PC yang belum." />
      {ready ? <Content /> : <PageSkeleton variant="cards" />}
    </>
  )
}

function Content() {
  const { list, events, byMac, now } = useData()
  const { open } = usePcParam()
  const usb = events.filter((e) => e.type === "flashdisk")
  return (
    <Stagger className="grid gap-4 xl:grid-cols-3">
      <Item className="xl:col-span-2">
        <Panel title="Kepatuhan" meta={`${list.length} PC`} bodyClassName="p-1">
          <div className="divide-y divide-line">
            {CHECKS.map((c) => {
              const bad = list.filter((p) => !c.ok(p))
              const pct = ((list.length - bad.length) / list.length) * 100
              return (
                <Collapse
                  key={c.label}
                  summary={
                    <span className="grid flex-1 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,15rem)_1fr_4.5rem]">
                      <span className="text-sm font-medium">{c.label}</span>
                      <span className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-teal-50 sm:col-span-1 sm:row-start-auto">
                        <span
                          className={cn("block h-full w-full origin-left transition-transform duration-1000 ease-[var(--ease-out-expo)]", pct >= 95 ? "bg-online" : pct >= 85 ? "bg-warn" : "bg-danger")}
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </span>
                      <span className="text-right">
                        <AnimatedNumber value={pct} format={(n) => `${n.toFixed(0)}%`} className="text-sm" />
                      </span>
                    </span>
                  }
                >
                  {bad.length === 0 ? (
                    <p className="px-10 pb-3 text-sm text-ink-soft">Semua PC sudah memenuhi.</p>
                  ) : (
                    <ul className="mb-2 ml-4 grid gap-px sm:ml-10 md:grid-cols-2">
                      {bad.map((p) => (
                        <li key={p.mac}>
                          <button type="button" onClick={() => open(p.mac)} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left hover:bg-teal-50">
                            <StatusDot online={p.online} />
                            <span className="text-sm font-semibold whitespace-nowrap">{p.hostname}</span>
                            <span className="truncate text-xs text-ink-soft">{c.why(p)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Collapse>
              )
            })}
          </div>
        </Panel>
      </Item>
      <Item>
        <Panel title="Flashdisk dicolok" meta="hari ini" className="h-full">
          {usb.length === 0 ? (
            <p className="text-sm text-ink-soft">Belum ada flashdisk yang dicolok hari ini.</p>
          ) : (
            <ul className="space-y-3">
              {usb.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => open(e.mac)} className="flex w-full items-start gap-3 text-left">
                    <Usb className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="font-medium">{byMac.get(e.mac)?.hostname}</span>
                      <span className="block text-xs text-ink-soft">{e.detail}</span>
                    </span>
                    <span className="tnum text-xs text-ink-faint">{fmtAgo(e.ts, now)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </Item>
    </Stagger>
  )
}
