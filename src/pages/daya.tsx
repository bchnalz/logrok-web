import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { DataList, SearchField, type Column } from "@/components/bp/data-list"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Item, Stagger } from "@/components/bp/reveal"
import { StatCard } from "@/components/bp/stat-card"
import { Seg } from "@/components/bp/seg"
import { StatusDot, Tag } from "@/components/bp/tone"
import { matchPc } from "@/components/search-dialog"
import { FLAG_TEXT, onHours } from "@/data/derive"
import { UNIT_NAME } from "@/data/generate"
import { useData, type PcView } from "@/data/store"
import { fmtAgo, fmtDuration } from "@/lib/format"
import { usePcParam } from "@/lib/use-pc"

type F = "semua" | "nyala" | "mati" | "tindakan" | "pelayanan"

export default function Daya() {
  const ready = useSimulatedLoad("daya")
  return (
    <>
      <PageHeader title="Online / Offline" lead="Kapan setiap PC nyala dan mati. PC biasa yang menyala 24 jam atau lebih diberi tanda supaya bisa dimatikan." />
      {ready ? <Content /> : <PageSkeleton />}
    </>
  )
}

function Content() {
  const { list, now } = useData()
  const { open } = usePcParam()
  const [params, setParams] = useSearchParams()
  const f = (params.get("f") as F) || "semua"
  const [q, setQ] = useState("")
  const setF = (v: F) =>
    setParams((p) => {
      if (v === "semua") p.delete("f")
      else p.set("f", v)
      return p
    })

  const tests: Record<F, (p: PcView) => boolean> = {
    semua: () => true,
    nyala: (p) => p.online,
    mati: (p) => !p.online,
    tindakan: (p) => p.flag === "matikan" || p.flag === "konfirmasi",
    pelayanan: (p) => p.role === "pelayanan",
  }
  const rows = useMemo(() => list.filter((p) => tests[f](p) && matchPc(p, q)), [list, f, q]) // eslint-disable-line react-hooks/exhaustive-deps
  const maxH = 168

  const columns: Column<PcView>[] = [
    {
      key: "nama",
      head: "PC",
      sort: (p) => p.hostname,
      cell: (p) => (
        <span className="flex items-center gap-2.5">
          <StatusDot online={p.online} />
          <span className="font-semibold whitespace-nowrap">{p.hostname}</span>
        </span>
      ),
    },
    { key: "unit", head: "Unit", sort: (p) => p.unit, cell: (p) => (
        <span className="flex flex-col leading-tight">
          <span className="text-ink-soft">{UNIT_NAME[p.unit]}</span>
          <span className="text-xs text-ink-faint">{p.building}, Lt {p.floor}</span>
        </span>
      ), hideBelow: "lg" },
    { key: "ip", head: "IP", sort: (p) => p.ip, cell: (p) => <span className="num text-xs text-ink-soft">{p.ip}</span> },
    {
      key: "sejak",
      head: "Menyala / terakhir",
      sort: (p) => (p.online ? onHours(p, now) : -1),
      cell: (p) =>
        p.online ? <span className="tnum">{fmtDuration(onHours(p, now))}</span> : <span className="text-ink-faint">{fmtAgo(p.lastSeen, now)}</span>,
    },
    {
      key: "jam",
      head: "Jam nyala 7 hari",
      sort: (p) => p.hours7d,
      cell: (p) => (
        <span className="flex items-center gap-2">
          <span className="relative h-1.5 w-24 overflow-hidden rounded-full bg-teal-50">
            <span className="absolute inset-y-0 left-0 w-full origin-left bg-teal" style={{ transform: `scaleX(${p.hours7d / maxH})` }} />
          </span>
          <span className="num w-8 text-xs text-ink-soft">{p.hours7d}</span>
        </span>
      ),
      hideBelow: "lg",
    },
    { key: "terlama", head: "Terlama", sort: (p) => p.longestH, cell: (p) => <span className="tnum text-ink-soft">{p.longestH} jam</span>, hideBelow: "xl", align: "right" },
    {
      key: "tanda",
      head: "Tanda",
      sort: (p) => ["matikan", "konfirmasi", "pernah-24j", "ok-pelayanan", ""].indexOf(p.flag),
      cell: (p) => (p.flag ? <Tag tone={FLAG_TEXT[p.flag].tone} title={FLAG_TEXT[p.flag].why}>{FLAG_TEXT[p.flag].label}</Tag> : <span className="text-ink-faint">—</span>),
    },
  ]

  const on = list.filter((p) => p.online).length
  return (
    <Stagger className="space-y-4">
      <Item className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatCard value={on} label="PC menyala" sub={`dari ${list.length} PC`} />
        <StatCard value={list.length - on} label="PC mati" />
        <StatCard value={list.filter(tests.tindakan).length} label="Perlu tindakan" sub="menyala 24 jam atau lebih" tone="salmon" signal="up-bad" />
        <StatCard value={list.filter(tests.pelayanan).length} label="PC pelayanan" sub="boleh menyala 24 jam" />
      </Item>
      <Item className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Seg<F>
          label="Saring status"
          value={f}
          onChange={setF}
          items={[
            { value: "semua", label: "Semua", count: list.length },
            { value: "nyala", label: "Menyala", count: on },
            { value: "mati", label: "Mati", count: list.length - on },
            { value: "tindakan", label: "Perlu tindakan", count: list.filter(tests.tindakan).length },
            { value: "pelayanan", label: "Pelayanan", count: list.filter(tests.pelayanan).length },
          ]}
        />
        <div className="lg:ml-auto">
          <SearchField value={q} onChange={setQ} />
        </div>
      </Item>
      <Item>
        <DataList
          key={f}
          label="Daftar PC"
          rows={rows}
          columns={columns}
          rowKey={(p) => p.mac}
          onOpen={(p) => open(p.mac)}
          defaultSort={f === "tindakan" ? { key: "sejak", desc: true } : { key: "nama", desc: false }}
          empty={q ? <>Tidak ada PC yang cocok dengan “{q}”.</> : "Tidak ada PC di kelompok ini."}
          card={(p) => (
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <StatusDot online={p.online} />
                <span className="font-semibold whitespace-nowrap">{p.hostname}</span>
                {p.flag && <Tag tone={FLAG_TEXT[p.flag].tone} className="ml-auto">{FLAG_TEXT[p.flag].label}</Tag>}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 pl-5 text-xs text-ink-soft">
                <span className="num">{p.ip}</span>
                <span>{p.online ? `menyala ${fmtDuration(onHours(p, now))}` : `mati, ${fmtAgo(p.lastSeen, now)}`}</span>
                <span>
                  <span className="num">{p.hours7d}</span> jam / 7 hari
                </span>
              </div>
            </div>
          )}
        />
      </Item>
    </Stagger>
  )
}
