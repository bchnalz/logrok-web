import { LayoutGroup, motion, useReducedMotion } from "motion/react"
import { useId } from "react"
import { cn } from "@/lib/utils"

export interface SegItem<T extends string> {
  value: T
  label: string
  count?: number
}

/**
 * Segmented filter / tab strip. The selection box slides between options, so the eye follows the change.
 * Scrolls sideways on narrow screens instead of wrapping.
 */
export function Seg<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
  fill,
}: {
  items: SegItem<T>[]
  value: T
  onChange: (v: T) => void
  label: string
  className?: string
  /** Stretch the options to share the full width (wrapping text) instead of scrolling sideways. */
  fill?: boolean
}) {
  const id = useId()
  const reduce = useReducedMotion()
  return (
    <LayoutGroup id={id}>
      <div
        role="tablist"
        aria-label={label}
        className={cn(fill ? "grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-teal-50 p-1" : "-mx-1 flex max-w-full snap-x gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]", className)}
      >
        {items.map((it) => {
          const on = it.value === value
          return (
            <button
              key={it.value}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onChange(it.value)}
              className={cn(
                "relative flex items-center gap-2 rounded-full text-sm font-semibold transition-colors",
                fill ? "min-h-10 justify-center px-2 py-1.5 text-center leading-tight" : "h-10 shrink-0 snap-start px-4 whitespace-nowrap",
                on ? "text-teal" : fill ? "text-ink-soft hover:text-teal" : "text-ink-faint hover:bg-teal-50 hover:text-teal",
              )}
            >
              {on && (
                <motion.span
                  layoutId="seg"
                  className="absolute inset-0 rounded-full bg-mint"
                  transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <span className="relative">{it.label}</span>
              {it.count !== undefined && (
                <span className={cn("tnum relative rounded-full px-1.5 text-xs", on ? "bg-white/70 text-teal" : "bg-teal-50 text-ink-soft")}>{it.count}</span>
              )}
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
