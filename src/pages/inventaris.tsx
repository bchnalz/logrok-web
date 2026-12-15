import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { DataList, SearchField, type Column } from "@/components/bp/data-list"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Panel } from "@/components/bp/panel"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { StatusDot, Tag } from "@/components/bp/tone"
import { matchPc } from "@/components/search-dialog"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { useData, type PcView } from "@/data/store"
import { usePcParam } from "@/lib/use-pc"

type F = "semua" | "hdd" | "ram" | "tua"
const YEAR = new Date().getFullYear()
const old = (p: PcView) => YEAR - p.inv.purchaseYear >= 5

export default function Inventaris() {
  const ready = useSimulatedLoad("inventaris")
  return (
    <>
      <PageHeader title="Inventaris" lead="Spesifikasi setiap PC dari laporan agent: perangkat, prosesor, RAM, disk, sistem operasi, dan serial." />
      {ready ? <Content /> : <PageSkeleton />}
    </>
  )
}

const ageConfig = { n: { label: "PC", color: "var(--cyan)" } } satisfies ChartConfig

function Content() {
  const { list } = useData()
  const { open } = usePcParam()
  const [f, setF] = useState<F>("semua")
  const [q, setQ] = useState("")
  const tests: Record<F, (p: PcView) => boolean> = {
    semua: () => true,
    hdd: (p) => p.inv.diskType === "HDD",
    ram: (p) => p.inv.ramGb <= 4,
    tua: old,
  }
  const rows = useMemo(() => list.filter((p) => tests[f](p) && matchPc(p, q)), [list, f, q]) // eslint-disable-line react-hooks/exhaustive-deps

  const years = useMemo(() => {
    const m = new Map<number, number>()
    for (const p of list) m.set(p.inv.purchaseYear, (m.get(p.inv.purchaseYear) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([y, n]) => ({ y: String(y), n, old: YEAR - y >= 5 }))
  }, [list])

  const columns: Column<PcView>[] = [
    { key: "nama", head: "PC", sort: (p) => p.hostname, cell: (p) => <span className="flex items-center gap-2.5"><StatusDot online={p.online} /><span className="font-medium">{p.hostname}</span></span> },
    { key: "perangkat", head: "Perangkat", sort: (p) => p.inv.manufacturer + p.inv.model, cell: (p) => <span className="text-ink-soft">{p.inv.manufacturer} {p.inv.model}</span> },
    { key: "cpu", head: "Prosesor", sort: (p) => p.inv.cpu, cell: (p) => <span className="text-ink-soft">{p.inv.cpu.replace(/ @.*/, "")}</span>, hideBelow: "xl" },
    { key: "ram", head: "RAM", sort: (p) => p.inv.ramGb, cell: (p) => <span className={p.inv.ramGb <= 4 ? "tnum text-warn" : "tnum"}>{p.inv.ramGb} GB</span>, align: "right" },
    { key: "disk", head: "Disk", sort: (p) => p.inv.diskGb, cell: (p) => <span className="whitespace-nowrap"><span className="tnum">{p.inv.diskGb} GB</span> {p.inv.diskType === "HDD" ? <Tag tone="warn" className="ml-1">HDD</Tag> : <span className="ml-1 text-xs text-ink-faint">SSD</span>}</span> },
    { key: "os", head: "Sistem operasi", sort: (p) => p.inv.osName, cell: (p) => <span className="text-ink-soft">{p.inv.osName} {p.inv.osVersion}</span>, hideBelow: "lg" },
    { key: "serial", head: "Serial", sort: (p) => p.inv.serial, cell: (p) => <span className="num text-xs text-ink-soft">{p.inv.serial}</span>, hideBelow: "xl" },
    { key: "tahun", head: "Tahun", sort: (p) => p.inv.purchaseYear, cell: (p) => <span className={old(p) ? "num text-warn" : "num text-ink-soft"}>{p.inv.purchaseYear}</span>, align: "right" },
  ]

  return (
    <Stagger className="space-y-4">
      <Item>
        <Panel title="Usia perangkat" meta="jumlah PC per tahun pembelian; 5 tahun atau lebih perlu diremajakan" bodyClassName="pt-2 pl-1">
          <ChartContainer config={ageConfig} className="aspect-auto h-44 w-full">
            <BarChart data={years} margin={{ left: 0, right: 8, top: 16, bottom: 0 }}>
              <defs>
                <pattern id="hatch-age" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="var(--warn)" fillOpacity=".15" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="var(--warn)" strokeWidth="1.4" />
                </pattern>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="2 4" />
              <XAxis dataKey="y" tickLine={false} axisLine={{ stroke: "var(--line-strong)" }} />
              <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} />
              <ChartTooltip cursor={{ fill: "oklch(0.96 0.01 240 / 0.04)" }} content={<ChartTooltipContent hideIndicator />} />
              <Bar
                dataKey="n"
                animationDuration={800}
                label={{ position: "top", fill: "var(--ink-soft)", fontSize: 11, fontFamily: "var(--font-mono)" }}
                shape={(props: unknown) => {
                  const { x, y, width, height, payload } = props as { x: number; y: number; width: number; height: number; payload: { old: boolean } }
                  return payload.old ? (
                    <rect x={x} y={y} width={width} height={height} fill="url(#hatch-age)" stroke="var(--warn)" rx={1} />
                  ) : (
                    <rect x={x} y={y} width={width} height={height} fill="var(--cyan)" fillOpacity={0.8} rx={1} />
                  )
                }}
              />
            </BarChart>
          </ChartContainer>
        </Panel>
      </Item>
      <Item className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Seg<F>
          label="Saring inventaris"
          value={f}
          onChange={setF}
          items={[
            { value: "semua", label: "Semua", count: list.length },
            { value: "hdd", label: "Masih HDD", count: list.filter(tests.hdd).length },
            { value: "ram", label: "RAM ≤ 4 GB", count: list.filter(tests.ram).length },
            { value: "tua", label: "Usia ≥ 5 tahun", count: list.filter(tests.tua).length },
          ]}
        />
        <div className="lg:ml-auto">
          <SearchField value={q} onChange={setQ} />
        </div>
      </Item>
      <Item>
        <DataList
          key={f}
          label="Inventaris PC"
          rows={rows}
          columns={columns}
          rowKey={(p) => p.mac}
          onOpen={(p) => open(p.mac)}
          defaultSort={{ key: "nama" }}
          empty={q ? <>Tidak ada PC yang cocok dengan “{q}”.</> : "Tidak ada PC di kelompok ini."}
          card={(p) => (
            <div>
              <div className="flex items-center gap-2.5">
                <StatusDot online={p.online} />
                <span className="font-medium">{p.hostname}</span>
                <span className="num ml-auto text-xs text-ink-faint">{p.inv.serial}</span>
              </div>
              <div className="mt-1.5 pl-5 text-xs text-ink-soft">
                <span className="tnum">{p.inv.manufacturer} {p.inv.model} · RAM {p.inv.ramGb} GB · {p.inv.diskType} {p.inv.diskGb} GB · {p.inv.purchaseYear}</span>
              </div>
            </div>
          )}
        />
      </Item>
    </Stagger>
  )
}
