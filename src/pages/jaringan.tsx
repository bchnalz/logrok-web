import { useMemo, useState } from "react"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { DataList, SearchField, type Column } from "@/components/bp/data-list"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Panel } from "@/components/bp/panel"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { StatusDot, Tag } from "@/components/bp/tone"
import { matchPc } from "@/components/search-dialog"
import { ipConflicts } from "@/data/derive"
import { useData, type PcView } from "@/data/store"
import { fmtDec } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePcParam } from "@/lib/use-pc"

type F = "semua" | "buruk" | "wifi"
const bad = (p: PcView) => p.online && (p.net.loss >= 5 || p.net.linkMbps <= 10 || p.net.internetMs === null || p.net.gatewayMs > 2)

export default function Jaringan() {
  const ready = useSimulatedLoad("jaringan")
  return (
    <>
      <PageHeader title="Jaringan" lead="Waktu tanggap ke gateway, server, dan internet dari setiap PC yang menyala, serta IP yang bentrok." />
      {ready ? <Content /> : <PageSkeleton />}
    </>
  )
}

function ms(v: number | null, warn: number) {
  if (v === null) return <Tag tone="danger">putus</Tag>
  return <span className={cn("num", v > warn ? "text-warn" : "text-ink-soft")}>{fmtDec(v, v < 10 ? 1 : 0)} ms</span>
}

function Content() {
  const { list, pcs } = useData()
  const { open } = usePcParam()
  const [f, setF] = useState<F>("semua")
  const [q, setQ] = useState("")
  const online = list.filter((p) => p.online)
  const tests: Record<F, (p: PcView) => boolean> = { semua: () => true, buruk: bad, wifi: (p) => p.net.type === "Wi-Fi" }
  const rows = useMemo(() => online.filter((p) => tests[f](p) && matchPc(p, q)), [online, f, q]) // eslint-disable-line react-hooks/exhaustive-deps
  const conflicts = useMemo(() => [...ipConflicts(pcs).entries()], [pcs])
  const avg = (k: "gatewayMs" | "serverMs") => online.reduce((s, p) => s + p.net[k], 0) / Math.max(1, online.length)
  const inet = online.filter((p) => p.net.internetMs !== null)
  const avgInet = inet.reduce((s, p) => s + (p.net.internetMs ?? 0), 0) / Math.max(1, inet.length)

  const columns: Column<PcView>[] = [
    { key: "nama", head: "PC", sort: (p) => p.hostname, cell: (p) => <span className="flex items-center gap-2.5"><StatusDot online /><span className="font-medium">{p.hostname}</span></span> },
    { key: "ip", head: "IP", sort: (p) => p.ip, cell: (p) => <span className="num text-xs text-ink-soft">{p.ip}</span> },
    { key: "link", head: "Sambungan", sort: (p) => p.net.linkMbps, cell: (p) => <span className={cn("whitespace-nowrap", p.net.linkMbps <= 10 ? "text-warn" : "text-ink-soft")}>{p.net.type} · <span className="num">{p.net.linkMbps}</span> Mbps</span>, hideBelow: "lg" },
    { key: "gw", head: "Gateway", sort: (p) => p.net.gatewayMs, cell: (p) => ms(p.net.gatewayMs, 2), align: "right" },
    { key: "srv", head: "Server", sort: (p) => p.net.serverMs, cell: (p) => ms(p.net.serverMs, 4), align: "right", hideBelow: "lg" },
    { key: "inet", head: "Internet", sort: (p) => p.net.internetMs ?? 9999, cell: (p) => ms(p.net.internetMs, 40), align: "right" },
    { key: "loss", head: "Hilang", sort: (p) => p.net.loss, cell: (p) => <span className={cn("num", p.net.loss >= 5 ? "text-danger" : "text-ink-faint")}>{p.net.loss}%</span>, align: "right" },
    { key: "data", head: "Data 7 hari", sort: (p) => p.net.rxGb7d + p.net.txGb7d, cell: (p) => <span className="num text-ink-soft">{fmtDec(p.net.rxGb7d + p.net.txGb7d)} GB</span>, align: "right", hideBelow: "xl" },
  ]

  return (
    <Stagger className="space-y-4">
      <Item className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border bg-line md:grid-cols-4">
        {[
          { l: "Rata-rata ke gateway", v: avg("gatewayMs"), u: "ms", d: 1 },
          { l: "Rata-rata ke server", v: avg("serverMs"), u: "ms", d: 1 },
          { l: "Rata-rata ke internet", v: avgInet, u: "ms", d: 0 },
          { l: "PC dengan jaringan buruk", v: online.filter(bad).length, u: "PC", d: 0, warn: true },
        ].map((x) => (
          <div key={x.l} className="bg-paper-raised p-4">
            <div className="text-xs text-ink-soft">{x.l}</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <AnimatedNumber value={x.v} format={(n) => fmtDec(n, x.d)} signal={x.warn ? "up-bad" : "none"} className={cn("text-2xl font-medium", x.warn && x.v > 0 && "text-warn")} />
              <span className="text-xs text-ink-faint">{x.u}</span>
            </div>
          </div>
        ))}
      </Item>

      {conflicts.length > 0 && (
        <Item>
          <Panel title="IP bentrok" meta="dua PC yang menyala memakai alamat yang sama">
            <ul className="space-y-2">
              {conflicts.map(([ip, hosts]) => (
                <li key={ip} className="flex flex-wrap items-center gap-3 text-sm">
                  <Tag tone="danger" className="num">{ip}</Tag>
                  {hosts.map((h) => {
                    const pc = list.find((p) => p.hostname === h)
                    return (
                      <button key={h} type="button" onClick={() => pc && open(pc.mac)} className="rounded-sm border px-2 py-1 hover:border-line-strong hover:bg-ink/5">
                        {h}
                      </button>
                    )
                  })}
                </li>
              ))}
            </ul>
          </Panel>
        </Item>
      )}

      <Item className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Seg<F>
          label="Saring jaringan"
          value={f}
          onChange={setF}
          items={[
            { value: "semua", label: "Semua yang menyala", count: online.length },
            { value: "buruk", label: "Jaringan buruk", count: online.filter(bad).length },
            { value: "wifi", label: "Wi-Fi", count: online.filter(tests.wifi).length },
          ]}
        />
        <div className="lg:ml-auto">
          <SearchField value={q} onChange={setQ} />
        </div>
      </Item>
      <Item>
        <DataList
          key={f}
          label="Jaringan per PC"
          rows={rows}
          columns={columns}
          rowKey={(p) => p.mac}
          onOpen={(p) => open(p.mac)}
          defaultSort={{ key: "gw", desc: true }}
          empty={q ? <>Tidak ada PC yang cocok dengan “{q}”.</> : "Tidak ada PC di kelompok ini. Jaringan semua PC baik."}
          card={(p) => (
            <div>
              <div className="flex items-center gap-2.5">
                <StatusDot online />
                <span className="font-medium">{p.hostname}</span>
                <span className="num ml-auto text-xs text-ink-faint">{p.ip}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 pl-5 text-xs text-ink-soft">
                <span>Gateway {ms(p.net.gatewayMs, 2)}</span>
                <span>Internet {ms(p.net.internetMs, 40)}</span>
                <span className={p.net.loss >= 5 ? "text-danger" : ""}>Hilang <span className="num">{p.net.loss}%</span></span>
              </div>
            </div>
          )}
        />
      </Item>
    </Stagger>
  )
}
