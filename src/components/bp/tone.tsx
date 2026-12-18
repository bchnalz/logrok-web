import type { ReactNode } from "react"
import type { Tone } from "@/data/derive"
import { cn } from "@/lib/utils"

export const TONE_TEXT: Record<Tone, string> = {
  online: "text-online",
  warn: "text-warn",
  danger: "text-danger",
  idle: "text-ink-faint",
  cyan: "text-teal",
}
export const TONE_BG: Record<Tone, string> = {
  online: "bg-online",
  warn: "bg-kuning",
  danger: "bg-salmon",
  idle: "bg-idle",
  cyan: "bg-teal",
}
const CHIP: Record<Tone, string> = {
  online: "bg-mint text-teal",
  warn: "bg-kuning-50 text-warn",
  danger: "bg-blush text-teal-700",
  idle: "bg-teal-50 text-ink-soft",
  cyan: "bg-teal-50 text-teal",
}

/** Rounded chip tinted by state, like the status chips in Jejak Anak Magang. */
export function Tag({ tone, children, className, title }: { tone: Tone; children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cn("chip", CHIP[tone], className)}>
      {children}
    </span>
  )
}

export function StatusDot({ online, className }: { online: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2.5 shrink-0", className)} aria-hidden>
      {online && <span className="pulse-ring absolute inset-0 rounded-full bg-online [animation:pulse-ring_2.4s_var(--ease-out-expo)_infinite]" />}
      <span className={cn("relative inline-flex size-2.5 rounded-full", online ? "bg-online" : "bg-idle/35")} />
    </span>
  )
}

/** Initial in a mint circle, the avatar style used for people and PCs. */
export function Avatar({ text, online, className }: { text: string; online?: boolean; className?: string }) {
  return (
    <span className={cn("relative grid size-10 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-teal", className)} aria-hidden>
      {text}
      {online !== undefined && (
        <span className={cn("absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-white", online ? "bg-online" : "bg-idle/40")} />
      )}
    </span>
  )
}

/** Rounded track with a filled length; moves by transform so it stays cheap. */
export function Meter({ value, warn = 75, bad = 90, className, label }: { value: number; warn?: number; bad?: number; className?: string; label?: string }) {
  const tone = value >= bad ? "bg-salmon" : value >= warn ? "bg-kuning" : "bg-teal"
  return (
    <div className={cn("relative h-2 w-full overflow-hidden rounded-full bg-teal-50", className)} role="meter" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div
        className={cn("absolute inset-y-0 left-0 w-full origin-left rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)]", tone)}
        style={{ transform: `scaleX(${Math.max(0, Math.min(100, value)) / 100})` }}
      />
    </div>
  )
}
