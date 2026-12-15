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
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Draft key={i} className="h-28" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Draft className="h-72 lg:col-span-2" />
            <Draft className="h-72" />
          </div>
          <Draft className="h-56" />
        </>
      ) : variant === "cards" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Draft key={i} className="h-36" />
          ))}
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <Draft className="h-10 flex-1 md:max-w-sm" />
            <Draft className="h-10 w-28" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 8 }, (_, i) => (
              <Draft key={i} className="h-12" />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
