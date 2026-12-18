import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowDown, ArrowUp, ChevronRight, Search } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface Column<T> {
  key: string
  head: string
  cell: (row: T) => ReactNode
  sort?: (row: T) => number | string
  className?: string
  /** hide below this breakpoint in the table view */
  hideBelow?: "lg" | "xl"
  align?: "right"
}

interface Props<T> {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  onOpen?: (row: T) => void
  /** compact card for phones */
  card: (row: T) => ReactNode
  empty: ReactNode
  defaultSort?: { key: string; desc?: boolean }
  pageSize?: number
  label: string
}

const EXPO = [0.16, 1, 0.3, 1] as const

/** Table on wide screens, tappable cards on phones. Rows glide to their new place when the sort changes. */
export function DataList<T>({ rows, columns, rowKey, onOpen, card, empty, defaultSort, pageSize = 30, label }: Props<T>) {
  const [sort, setSort] = useState(defaultSort ?? null)
  const [limit, setLimit] = useState(pageSize)
  const reduce = useReducedMotion()

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col?.sort) return rows
    const get = col.sort
    return [...rows].sort((a, b) => {
      const x = get(a)
      const y = get(b)
      const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "id")
      return sort.desc ? -r : r
    })
  }, [rows, columns, sort])

  const shown = sorted.slice(0, limit)
  const hide = { lg: "hidden lg:table-cell", xl: "hidden xl:table-cell" }

  if (rows.length === 0)
    return <div className="card px-6 py-10 text-center text-sm text-ink-faint">{empty}</div>

  return (
    <div>
      {/* phones */}
      <ul className="space-y-2 md:hidden" aria-label={label}>
        <AnimatePresence initial={false}>
          {shown.map((r) => (
            <motion.li
              key={rowKey(r)}
              layout={reduce ? false : "position"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EXPO }}
            >
              <button
                type="button"
                onClick={() => onOpen?.(r)}
                className="card flex w-full items-center gap-3 p-4 text-left transition active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1">{card(r)}</div>
                {onOpen && <ChevronRight className="size-4 shrink-0 text-teal" aria-hidden />}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {/* tablets and up */}
      <div className="card hidden overflow-hidden md:block"><div className="overflow-x-auto">
        <table className="w-full text-sm" aria-label={label}>
          <thead>
            <tr className="bg-teal text-left text-sm text-white">
              {columns.map((c) => {
                const active = sort?.key === c.key
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort?.desc ? "descending" : "ascending") : undefined}
                    className={cn("h-14 px-3 font-semibold whitespace-nowrap first:pl-5 last:pr-5", c.hideBelow && hide[c.hideBelow], c.align === "right" && "text-right")}
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, desc: !s.desc } : { key: c.key, desc: true }))}
                        className={cn("inline-flex items-center gap-1 text-white/80 hover:text-white", active && "text-white")}
                      >
                        {c.head}
                        {active && (sort?.desc ? <ArrowDown className="size-3.5 text-mint" /> : <ArrowUp className="size-3.5 text-mint" />)}
                      </button>
                    ) : (
                      c.head
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {shown.map((r, i) => (
                <motion.tr
                  key={rowKey(r)}
                  layout={reduce ? false : "position"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EXPO, opacity: { duration: 0.2, delay: Math.min(i, 12) * 0.015 } }}
                  onClick={() => onOpen?.(r)}
                  className={cn("border-b border-line last:border-b-0", onOpen && "cursor-pointer transition-colors hover:bg-mint-50")}
                >
                  {columns.map((c, ci) => (
                    <td
                      key={c.key}
                      className={cn("h-16 px-3 first:pl-5 last:pr-5", c.hideBelow && hide[c.hideBelow], c.align === "right" && "text-right", c.className)}
                    >
                      {ci === 0 && onOpen ? (
                        <button
                          type="button"
                          className="text-left outline-none focus-visible:underline"
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpen(r)
                          }}
                        >
                          {c.cell(r)}
                        </button>
                      ) : (
                        c.cell(r)
                      )}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div></div>

      <div className="mt-3 flex items-center gap-3 text-xs text-ink-faint">
        <span>
          Menampilkan <span className="num text-ink-soft">{shown.length}</span> dari <span className="num text-ink-soft">{rows.length}</span>
        </span>
        {limit < rows.length && (
          <Button variant="secondary" size="sm" className="ml-auto" onClick={() => setLimit((l) => l + pageSize)}>
            Tampilkan {Math.min(pageSize, rows.length - limit)} lagi
          </Button>
        )}
      </div>
    </div>
  )
}

export function SearchField({ value, onChange, placeholder = "Cari nama, IP, MAC, serial, user" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="relative flex h-11 w-full items-center sm:w-80">
      <Search className="pointer-events-none absolute left-4 size-4 text-ink-faint" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Saring daftar"
        className="h-11 w-full rounded-full border border-teal/15 bg-white pr-4 pl-10 text-base outline-none transition placeholder:text-ink-faint focus:border-teal focus:ring-4 focus:ring-mint sm:text-sm"
      />
    </label>
  )
}
