import type { ReactNode } from "react"
import type { Tone } from "@/data/derive"
import { cn } from "@/lib/utils"

export const TONE_TEXT: Record<Tone, string> = {
  online: "text-online",
  warn: "text-warn",
  danger: "text-danger",
  idle: "text-ink-soft",
  cyan: "text-cyan",
}
export const TONE_BG: Record<Tone, string> = {
  online: "bg-online",
  warn: "bg-warn",
  danger: "bg-danger",
  idle: "bg-idle",
  cyan: "bg-cyan",
}

/** Stamp-like label: outlined, tinted with its own ink, never a solid block. */
export function Tag({ tone, children, className, title }: { tone: Tone; children: ReactNode; className?: string; title?: string }) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-sm border border-current/45 bg-current/8 px-2 text-xs font-medium whitespace-nowrap",
        TONE_TEXT[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function StatusDot({ online, className }: { online: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2.5 shrink-0", className)} aria-hidden>
      {online && <span className="pulse-ring absolute inset-0 rounded-full bg-online [animation:pulse-ring_2.4s_var(--ease-out-expo)_infinite]" />}
      <span className={cn("relative inline-flex size-2.5 rounded-full", online ? "bg-online" : "border border-ink-faint")} />
    </span>
  )
}

/** Measurement bar: a hairline track with a filled length; moves by transform so it stays cheap. */
export function Meter({ value, warn = 75, bad = 90, className, label }: { value: number; warn?: number; bad?: number; className?: string; label?: string }) {
  const tone: Tone = value >= bad ? "danger" : value >= warn ? "warn" : "cyan"
  return (
    <div className={cn("relative h-1.5 w-full overflow-hidden rounded-[1px] bg-ink/10", className)} role="meter" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div
        className={cn("absolute inset-y-0 left-0 w-full origin-left transition-transform duration-700 ease-[var(--ease-out-expo)]", TONE_BG[tone])}
        style={{ transform: `scaleX(${Math.max(0, Math.min(100, value)) / 100})` }}
      />
    </div>
  )
}
