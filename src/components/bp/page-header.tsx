import type { ReactNode } from "react"

export function PageHeader({ title, lead, action }: { title: string; lead?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 lg:mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-balance text-teal lg:text-[2rem] lg:leading-tight">{title}</h1>
      {lead && <p className="mt-1 max-w-[65ch] text-sm text-ink-faint lg:text-[0.9375rem]">{lead}</p>}
      {action && <div className="mt-3 flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}
