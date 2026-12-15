import { animate, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface Props {
  value: number
  format?: (n: number) => string
  className?: string
  /** Tint briefly toward the direction of change. Off for values where up/down carries no meaning. */
  signal?: "up-good" | "up-bad" | "none"
  duration?: number
}

/** A number that rolls to its new value and briefly signals which way it moved. */
export function AnimatedNumber({ value, format = (n) => Math.round(n).toLocaleString("id-ID"), className, signal = "none", duration = 0.9 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const first = useRef(true)
  const reduce = useReducedMotion()
  const [dir, setDir] = useState<0 | 1 | -1>(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const start = from.current
    from.current = value
    if (!first.current && value !== start) setDir(value > start ? 1 : -1)
    const t = setTimeout(() => setDir(0), 900)
    if (reduce) {
      el.textContent = format(value)
      first.current = false
      return () => clearTimeout(t)
    }
    const controls = animate(start, value, {
      duration: first.current ? duration * 1.2 : duration * 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    })
    first.current = false
    return () => {
      controls.stop()
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce])

  const good = signal === "up-good" ? dir === 1 : signal === "up-bad" ? dir === -1 : false
  const bad = signal === "up-good" ? dir === -1 : signal === "up-bad" ? dir === 1 : false
  return (
    <span
      ref={ref}
      className={cn(
        "num transition-colors duration-700",
        good && "text-online duration-150",
        bad && "text-danger duration-150",
        className,
      )}
    >
      {format(value)}
    </span>
  )
}
