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
}: {
  items: SegItem<T>[]
  value: T
  onChange: (v: T) => void
  label: string
  className?: string
}) {
  const id = useId()
  const reduce = useReducedMotion()
  return (
    <LayoutGroup id={id}>
      <div
        role="tablist"
        aria-label={label}
        className={cn("-mx-1 flex max-w-full snap-x gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]", className)}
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
                "relative flex h-10 shrink-0 snap-start items-center gap-2 rounded-sm px-3 text-sm whitespace-nowrap transition-colors",
                on ? "text-ink" : "text-ink-soft hover:bg-ink/5 hover:text-ink",
              )}
            >
              {on && (
                <motion.span
                  layoutId="seg"
                  className="absolute inset-0 rounded-sm border border-cyan/60 bg-cyan/10"
                  transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <span className="relative">{it.label}</span>
              {it.count !== undefined && (
                <span className={cn("num relative text-xs", on ? "text-cyan" : "text-ink-faint")}>{it.count}</span>
              )}
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
