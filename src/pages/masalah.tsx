import { motion } from "motion/react"
import { useMemo, useState } from "react"
import { AnimatedNumber } from "@/components/bp/animated-number"
import { Collapse } from "@/components/bp/collapse"
import { SearchField } from "@/components/bp/data-list"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { StatusDot, Tag } from "@/components/bp/tone"
import { matchPc } from "@/components/search-dialog"
import { SEV_TEXT, SEV_TONE } from "@/data/derive"
import { UNIT_NAME } from "@/data/generate"
import { useData, type PcView } from "@/data/store"
import type { Problem, Severity } from "@/data/types"
import { usePcParam } from "@/lib/use-pc"

type F = "semua" | "1" | "2" | "3"

export default function Masalah() {
  const ready = useSimulatedLoad("masalah")
  return (
    <>
      <PageHeader title="PC Bermasalah" lead="Dikelompokkan per jenis masalah. Buka satu kelompok untuk melihat PC yang terkena, lalu ketuk PC untuk detailnya." />
      {ready ? <Content /> : <PageSkeleton variant="cards" />}
    </>
  )
}

function Content() {
  const { list } = useData()
  const { open } = usePcParam()
  const [f, setF] = useState<F>("semua")
  const [q, setQ] = useState("")

  const all = useMemo(() => list.flatMap((pc) => pc.problems.map((p) => ({ pc, p }))), [list])
  const groups = useMemo(() => {
    const m = new Map<string, { kind: string; sev: Severity; items: { pc: PcView; p: Problem }[] }>()
    for (const x of all) {
      if (f !== "semua" && String(x.p.sev) !== f) continue
      if (!matchPc(x.pc, q)) continue
      const g = m.get(x.p.kind) ?? { kind: x.p.kind, sev: x.p.sev, items: [] }
      g.sev = Math.min(g.sev, x.p.sev) as Severity
      g.items.push(x)
      m.set(x.p.kind, g)
    }
    return [...m.values()].sort((a, b) => a.sev - b.sev || b.items.length - a.items.length)
  }, [all, f, q])

  const count = (s: Severity) => new Set(all.filter((x) => x.p.sev === s).map((x) => x.pc.mac)).size

  return (
    <Stagger className="space-y-4">
      <Item className="grid grid-cols-3 gap-px overflow-hidden rounded-sm border bg-line">
        {([1, 2, 3] as Severity[]).map((s) => (
          <div key={s} className="bg-paper-raised p-4">
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <span className={`size-1.5 rounded-full ${s === 1 ? "bg-danger" : s === 2 ? "bg-warn" : "bg-idle"}`} />
              Tingkat {SEV_TEXT[s].toLowerCase()}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <AnimatedNumber value={count(s)} signal="up-bad" className="text-2xl font-medium" />
              <span className="text-xs text-ink-faint">PC</span>
            </div>
          </div>
        ))}
      </Item>

      <Item className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Seg<F>
          label="Saring tingkat"
          value={f}
          onChange={setF}
          items={[
            { value: "semua", label: "Semua tingkat" },
            { value: "1", label: "Tinggi" },
            { value: "2", label: "Sedang" },
            { value: "3", label: "Rendah" },
          ]}
        />
        <div className="lg:ml-auto">
          <SearchField value={q} onChange={setQ} />
        </div>
      </Item>

      <Item>
        {groups.length === 0 ? (
          <div className="rounded-sm border border-dashed px-6 py-10 text-center text-sm text-ink-soft">
            {q ? <>Tidak ada masalah pada PC yang cocok dengan “{q}”.</> : "Tidak ada masalah di tingkat ini. Semua PC sehat."}
          </div>
        ) : (
          <div className="ticks divide-y divide-dashed divide-line rounded-sm border bg-paper-raised/70 p-1">
            {groups.map((g, gi) => (
              <motion.div key={g.kind} layout="position" transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <Collapse
                  defaultOpen={gi === 0}
                  summary={
                    <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                      <Tag tone={SEV_TONE[g.sev]} className="w-16 justify-center">
                        {SEV_TEXT[g.sev]}
                      </Tag>
                      <span className="font-medium">{g.kind}</span>
                      <span className="num ml-auto text-sm text-ink-soft">{g.items.length} PC</span>
                    </span>
                  }
                >
                  <ul className="mb-2 ml-4 grid gap-px sm:ml-10 md:grid-cols-2 xl:grid-cols-3">
                    {g.items.map(({ pc, p }) => (
                      <li key={pc.mac}>
                        <button type="button" onClick={() => open(pc.mac)} className="flex min-h-12 w-full items-start gap-3 rounded-sm px-3 py-2 text-left hover:bg-ink/5">
                          <StatusDot online={pc.online} className="mt-1.5" />
                          <span className="min-w-0">
                            <span className="block text-sm font-medium">
                              {pc.hostname} <span className="font-normal text-ink-faint">· {UNIT_NAME[pc.unit]}</span>
                            </span>
                            <span className="block truncate text-xs text-ink-soft">{p.text}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Collapse>
              </motion.div>
            ))}
          </div>
        )}
      </Item>
    </Stagger>
  )
}
