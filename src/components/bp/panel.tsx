import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PanelProps {
  title?: ReactNode
  meta?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  id?: string
}

/** A drawing sheet: thin outline, registration ticks on two corners, title strip on top. */
export function Panel({ title, meta, action, children, className, bodyClassName, id }: PanelProps) {
  return (
    <section
      id={id}
      aria-labelledby={id && title ? `${id}-t` : undefined}
      className={cn("ticks rounded-sm border bg-paper-raised/70 backdrop-blur-[1px]", className)}
    >
      {(title || action) && (
        <header className="flex min-h-11 items-center gap-3 border-b border-dashed px-4 py-2">
          <h2 id={id ? `${id}-t` : undefined} className="text-[0.9375rem] font-semibold tracking-[-0.005em] text-ink">
            {title}
          </h2>
          {meta && <span className="hidden truncate text-xs text-ink-faint sm:inline">{meta}</span>}
          {action && <div className="ml-auto flex shrink-0 items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  )
}
