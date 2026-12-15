import { cn } from "@/lib/utils"

/** LOG-ROK mark: a monitor drawn as a dimensioned outline with an on/off trace across the screen. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-8", className)} aria-hidden>
      <rect x="3.5" y="5.5" width="25" height="16" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 26.5h8M16 21.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M6.5 16h4v-6h5v6h3v-4h7" stroke="var(--cyan)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M1.5 3.5v3M1.5 5h2M30.5 3.5v3M30.5 5h-2" stroke="currentColor" strokeOpacity=".5" strokeWidth="1" />
    </svg>
  )
}
