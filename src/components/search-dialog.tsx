import { AnimatePresence, motion } from "motion/react"
import { Search } from "lucide-react"
import { useMemo, useState } from "react"
import { StatusDot } from "@/components/bp/tone"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useData } from "@/data/store"
import { usePcParam } from "@/lib/use-pc"

export function matchPc(p: { hostname: string; ip: string; mac: string; user: string; inv: { serial: string }; unit: string; room?: string }, q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return true
  return [p.hostname, p.ip, p.mac, p.user, p.inv.serial, p.unit, p.room ?? ""].some((v) => v.toLowerCase().includes(s))
}

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { list } = useData()
  const { open: openPc } = usePcParam()
  const [q, setQ] = useState("")
  const results = useMemo(() => (q.trim() ? list.filter((p) => matchPc(p, q)).slice(0, 8) : []), [list, q])

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v)
        if (!v) setQ("")
      }}
    >
      <DialogContent className="top-[12dvh] max-w-[calc(100%-1.5rem)] translate-y-0 gap-0 p-0 sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">Cari PC</DialogTitle>
        <DialogDescription className="sr-only">Ketik nama, IP, MAC, serial, atau user.</DialogDescription>
        <label className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-ink-faint" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama, IP, MAC, serial, user"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-ink-faint"
            aria-label="Kata kunci"
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) {
                openPc(results[0].mac)
                onOpenChange(false)
                setQ("")
              }
            }}
          />
        </label>
        <div className="max-h-[50dvh] overflow-y-auto p-2" role="listbox" aria-label="Hasil">
          {!q.trim() && <p className="px-3 py-6 text-center text-sm text-ink-faint">Ketik minimal satu huruf. Tekan Enter untuk membuka hasil pertama.</p>}
          {q.trim() && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-ink-faint">Tidak ada PC yang cocok dengan “{q}”. Coba sebagian IP atau nama user.</p>
          )}
          <AnimatePresence initial={false}>
            {results.map((p, i) => (
              <motion.button
                layout
                key={p.mac}
                role="option"
                aria-selected={i === 0}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, delay: i * 0.02 }}
                onClick={() => {
                  openPc(p.mac)
                  onOpenChange(false)
                  setQ("")
                }}
                className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-teal-50 focus-visible:bg-teal-50"
              >
                <StatusDot online={p.online} />
                <span className="font-medium">{p.hostname}</span>
                <span className="num text-xs text-ink-faint">{p.ip}</span>
                <span className="ml-auto truncate text-xs text-ink-faint">{p.user}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  )
}
