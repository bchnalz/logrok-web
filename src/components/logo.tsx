import { cn } from "@/lib/utils"

/** Small mark: a monitor with an on/off trace, on a coral disc. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-salmon ring-2 ring-white shadow-[0_2px_6px_-2px_rgb(15_73_83/0.35)]", className)} aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" className="size-5 text-teal">
        <rect x="3" y="4.5" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
        <path d="M9 20h6M12 16.5V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 12h2.5V8.5h3.5V12h2V10h4" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </span>
  )
}

/** Wordmark in the Jejak Anak Magang manner: bold name over a small spaced subtitle. */
export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <div className="leading-none whitespace-nowrap">
          <div className="text-lg font-extrabold tracking-tight text-teal">LOG-ROK</div>
          <div className="mt-0.5 text-[0.6875rem] font-semibold tracking-[0.14em] text-ink-faint uppercase">Rekam Operasional PC</div>
        </div>
      )}
    </div>
  )
}
