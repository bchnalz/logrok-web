import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

/** Stand-in for a network fetch: every page "loads" for a moment so loading states are real, not theoretical. */
export function useSimulatedLoad(key: string, ms = 650) {
  const [ready, setReady] = useState<string | null>(null)
  useEffect(() => {
    const t = setTimeout(() => setReady(key), ms + Math.random() * 300)
    return () => clearTimeout(t)
  }, [key, ms])
  return ready === key
}

export function Draft({ className }: { className?: string }) {
  return <div className={cn("draft", className)} aria-hidden />
}

export function PageSkeleton({ variant = "table" }: { variant?: "dash" | "table" | "cards" }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Memuat data…</span>
      {variant === "dash" ? (
        <>
          <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
            <Draft className="h-[26rem]" />
            <div className="space-y-4">
              <Draft className="h-72" />
              <Draft className="h-40" />
            </div>
          </div>
          <Draft className="h-64" />
        </>
      ) : variant === "cards" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Draft key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <div className="h-7 w-2/3 rounded-full bg-teal-50 draft" />
          <div className="flex gap-2">
            <Draft className="h-11 flex-1 rounded-full md:max-w-sm" />
            <Draft className="h-11 w-28 rounded-full" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Draft key={i} className="h-20" />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
