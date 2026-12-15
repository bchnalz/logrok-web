import type { ReactNode } from "react"

export function PageHeader({ title, lead, action }: { title: string; lead?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.015em] text-balance sm:text-[1.75rem]">{title}</h1>
        {lead && <p className="mt-1 max-w-[65ch] text-sm text-ink-soft">{lead}</p>}
      </div>
      {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
    </div>
  )
}
