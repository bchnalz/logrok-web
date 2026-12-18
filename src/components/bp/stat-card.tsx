import { AnimatedNumber } from "@/components/bp/animated-number"
import { cn } from "@/lib/utils"

/** JAM-style stat: a white card, a big extrabold number, an uppercase label. */
export function StatCard({
  value,
  label,
  sub,
  unit,
  tone,
  signal = "none",
  format,
  className,
}: {
  value: number
  label: string
  sub?: string
  unit?: string
  tone?: "salmon" | "kuning"
  signal?: "up-bad" | "none"
  format?: (n: number) => string
  className?: string
}) {
  return (
    <div className={cn("card p-4 lg:p-5", className)}>
      <div className="flex items-baseline gap-1.5">
        <AnimatedNumber
          value={value}
          signal={signal}
          format={format}
          className={cn("block text-3xl font-extrabold tracking-tight", tone === "salmon" ? "text-salmon-700" : tone === "kuning" ? "text-warn" : "text-teal")}
        />
        {unit && <span className="text-sm font-semibold text-ink-faint">{unit}</span>}
      </div>
      <div className="mt-1 text-[0.6875rem] leading-snug font-semibold tracking-wide text-ink-faint uppercase">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-faint">{sub}</div>}
    </div>
  )
}
