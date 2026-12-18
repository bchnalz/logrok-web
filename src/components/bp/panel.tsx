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

/** White rounded card with a teal title, the base surface of every section. */
export function Panel({ title, meta, action, children, className, bodyClassName, id }: PanelProps) {
  return (
    <section id={id} aria-labelledby={id && title ? `${id}-t` : undefined} className={cn("card", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pt-5 lg:px-6">
          <div className="min-w-0">
            <h2 id={id ? `${id}-t` : undefined} className="text-base font-bold text-teal">
              {title}
            </h2>
            {meta && <p className="mt-0.5 text-xs text-ink-faint">{meta}</p>}
          </div>
          {action && <div className="ml-auto flex shrink-0 items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn("p-5 lg:px-6", title && "pt-4", bodyClassName)}>{children}</div>
    </section>
  )
}
