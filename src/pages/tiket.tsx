import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { toast } from "sonner"
import { PageSkeleton, useSimulatedLoad } from "@/components/bp/loading"
import { PageHeader } from "@/components/bp/page-header"
import { Item, Stagger } from "@/components/bp/reveal"
import { Seg } from "@/components/bp/seg"
import { Tag } from "@/components/bp/tone"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { UNIT_NAME } from "@/data/generate"
import { useData } from "@/data/store"
import type { Ticket, TicketStatus } from "@/data/types"
import { fmtAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePcParam } from "@/lib/use-pc"

const COLS: { s: TicketStatus; label: string; tone: "danger" | "warn" | "online" }[] = [
  { s: "baru", label: "Baru", tone: "danger" },
  { s: "proses", label: "Dikerjakan", tone: "warn" },
  { s: "selesai", label: "Selesai", tone: "online" },
]

export default function TiketPage() {
  const ready = useSimulatedLoad("tiket")
  return (
    <>
      <PageHeader title="Tiket" lead="Laporan dari pengguna lewat ikon Lapor ke IT. Ambil tiket baru, lalu tandai selesai setelah ditangani." />
      {ready ? <Content /> : <PageSkeleton variant="cards" />}
    </>
  )
}

function Content() {
  const { tickets } = useData()
  const [tab, setTab] = useState<TicketStatus>("baru")
  const [sel, setSel] = useState<number | null>(null)
  const ticket = tickets.find((t) => t.id === sel) ?? null

  return (
    <Stagger>
      <Item className="mb-4 md:hidden">
        <Seg<TicketStatus>
          label="Status tiket"
          value={tab}
          onChange={setTab}
          items={COLS.map((c) => ({ value: c.s, label: c.label, count: tickets.filter((t) => t.status === c.s).length }))}
        />
      </Item>
      <LayoutGroup>
        <Item className="grid gap-4 md:grid-cols-3">
          {COLS.map((c) => {
            const items = tickets.filter((t) => t.status === c.s)
            return (
              <section key={c.s} aria-label={c.label} className={cn("card overflow-hidden", c.s !== tab && "max-md:hidden")}>
                <header className="hidden h-14 items-center gap-2 bg-teal px-4 text-white md:flex">
                  <span className={cn("size-1.5 rounded-full", c.tone === "danger" ? "bg-salmon" : c.tone === "warn" ? "bg-kuning" : "bg-mint")} />
                  <h2 className="text-sm font-semibold">{c.label}</h2>
                  <span className="num ml-auto rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">{items.length}</span>
                </header>
                <ul className="flex max-h-none flex-col gap-2 p-3 md:max-h-[70dvh] md:overflow-y-auto">
                  <AnimatePresence initial={false} mode="popLayout">
                    {items.map((t) => (
                      <TicketCard key={t.id} t={t} onOpen={() => setSel(t.id)} />
                    ))}
                  </AnimatePresence>
                  {items.length === 0 && <li className="px-2 py-6 text-center text-sm text-ink-faint">Kosong.</li>}
                </ul>
              </section>
            )
          })}
        </Item>
      </LayoutGroup>
      <TicketDialog t={ticket} onClose={() => setSel(null)} />
    </Stagger>
  )
}

function TicketCard({ t, onOpen }: { t: Ticket; onOpen: () => void }) {
  const { byMac, now } = useData()
  const reduce = useReducedMotion()
  const pc = byMac.get(t.mac)
  return (
    <motion.li
      layout={!reduce}
      layoutId={`t-${t.id}`}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <button type="button" onClick={onOpen} className="w-full rounded-xl bg-mint-50 p-3.5 text-left transition-colors hover:bg-mint">
        <div className="flex items-center gap-2 text-xs text-ink-faint">
          <span className="num">#{t.id}</span>
          <span>·</span>
          <span>{pc?.hostname}</span>
          <span className="tnum ml-auto">{fmtAgo(t.ts, now)}</span>
        </div>
        <p className="mt-1.5 text-sm leading-snug font-semibold text-ink">{t.text}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className={cn("chip", t.priority === "tinggi" ? "bg-blush text-teal-700" : t.priority === "sedang" ? "bg-kuning-50 text-warn" : "bg-white text-ink-faint")}>Prioritas {t.priority}</span>
          <span className="chip bg-white text-teal">{t.category}</span>
        </div>
        <div className="mt-2 text-xs text-ink-soft">
          {t.user}
          {t.officer && <> · ditangani {t.officer}</>}
        </div>
      </button>
    </motion.li>
  )
}

function TicketDialog({ t, onClose }: { t: Ticket | null; onClose: () => void }) {
  const { byMac, setTicket } = useData()
  const { open } = usePcParam()
  const [last, setLast] = useState<Ticket | null>(null)
  if (t && t !== last) setLast(t)
  const x = t ?? last
  const pc = x ? byMac.get(x.mac) : undefined
  const move = (s: TicketStatus, msg: string) => {
    if (!x) return
    setTicket(x.id, s)
    toast.success(msg, { description: `Tiket #${x.id}` })
    onClose()
  }
  return (
    <Dialog open={!!t} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {x && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="num text-sm text-ink-faint">#{x.id}</span>
                <Tag tone={COLS.find((c) => c.s === x.status)!.tone}>{COLS.find((c) => c.s === x.status)!.label}</Tag>
              </div>
              <DialogTitle className="text-lg leading-snug">{x.text}</DialogTitle>
              <DialogDescription>
                Dilaporkan {x.user} ({x.contact}) dari {pc?.hostname}, {pc ? UNIT_NAME[pc.unit] : ""}.
              </DialogDescription>
            </DialogHeader>
            {x.note && <p className="rounded-xl border px-3 py-2 text-sm text-ink-soft">Catatan: {x.note}</p>}
            <DialogFooter className="gap-2 sm:justify-between">
              <Button
                variant="ghost"
                onClick={() => {
                  onClose()
                  if (pc) open(pc.mac)
                }}
              >
                Buka detail PC
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                {x.status === "baru" && <Button onClick={() => move("proses", "Tiket diambil")}>Ambil tiket</Button>}
                {x.status === "proses" && <Button onClick={() => move("selesai", "Tiket selesai")}>Tandai selesai</Button>}
                {x.status === "selesai" && (
                  <Button variant="outline" onClick={() => move("proses", "Tiket dibuka lagi")}>
                    Buka lagi
                  </Button>
                )}
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
