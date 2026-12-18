import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronsLeft, Ellipsis, Pause, Play, Search } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router"
import { Logo } from "@/components/logo"
import { SearchDialog } from "@/components/search-dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useData } from "@/data/store"
import { cn } from "@/lib/utils"
import { NAV, type NavItem } from "@/nav"

const EXPO = [0.16, 1, 0.3, 1] as const
const OFFICER = { name: "Rizky Hidayat", role: "Tim IT" }

function useBadges() {
  const { list, tickets } = useData()
  return {
    "/masalah": list.filter((p) => p.problems.some((x) => x.sev === 1)).length,
    "/tiket": tickets.filter((t) => t.status === "baru").length,
  } as Record<string, number>
}

function isActive(item: NavItem, path: string) {
  return item.to === "/" ? path === "/" : path.startsWith(item.to)
}

function readRail() {
  try {
    return localStorage.getItem("lr-rail") === "1"
  } catch {
    return false
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(readRail)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem("lr-rail", collapsed ? "1" : "0")
    } catch {
      /* storage unavailable: the sidebar just forgets its width */
    }
  }, [collapsed])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#isi"
        className="fixed top-2 left-2 z-[60] -translate-y-16 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Lompat ke isi
      </a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} pathname={pathname} onSearch={() => setSearchOpen(true)} />

      <div className="relative isolate mx-auto w-full max-w-md min-w-0 flex-1 pb-28 md:max-w-2xl lg:max-w-none lg:pb-12">
        {/* Phones: a mint-to-blush wash with a coral glow behind the top of every page. */}
        <div aria-hidden className="atas-warna pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 lg:hidden" />
        <MobileHeader onSearch={() => setSearchOpen(true)} />
        <main id="isi" className="px-5 pt-2 lg:mx-auto lg:max-w-6xl lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>

      <TabBar pathname={pathname} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}

function LiveToggle({ compact }: { compact?: boolean }) {
  const { live, setLive } = useData()
  const label = live ? "Jeda pembaruan langsung" : "Lanjutkan pembaruan langsung"
  return (
    <button
      type="button"
      onClick={() => setLive(!live)}
      aria-pressed={live}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors",
        live ? "bg-mint text-teal" : "bg-teal-50 text-ink-faint",
        compact && "w-9 justify-center px-0",
      )}
    >
      {live ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      {!compact && <span>{live ? "Data langsung" : "Dijeda"}</span>}
    </button>
  )
}

function MobileHeader({ onSearch }: { onSearch: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-linear-to-r from-mint/90 to-blush/90 px-4 min-[375px]:px-5 pt-[calc(1rem+var(--safe-top))] pb-3 backdrop-blur lg:hidden">
      <NavLink to="/" aria-label="Ringkasan" className="min-w-0">
        <Logo />
      </NavLink>
      <button type="button" onClick={onSearch} aria-label="Cari PC" className="ml-auto grid size-9 place-items-center rounded-full bg-white/70 text-teal">
        <Search className="size-4" />
      </button>
      <LiveToggle compact />
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-teal ring-2 ring-white max-[359px]:hidden" title={OFFICER.name}>
        {OFFICER.name[0]}
      </span>
    </header>
  )
}

function Sidebar({ collapsed, onToggle, pathname, onSearch }: { collapsed: boolean; onToggle: () => void; pathname: string; onSearch: () => void }) {
  const badges = useBadges()
  const { list } = useData()
  const reduce = useReducedMotion()
  const online = list.filter((p) => p.online).length
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 88 : 256 }}
      transition={{ duration: reduce ? 0 : 0.36, ease: EXPO }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden border-r border-teal/10 bg-white px-4 py-6 lg:flex"
      aria-label="Navigasi"
    >
      <NavLink to="/" className="px-2">
        <Logo compact={collapsed} />
      </NavLink>

      <button
        type="button"
        onClick={onSearch}
        className={cn(
          "mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-salmon text-sm font-semibold text-ink shadow-lg shadow-salmon/30 transition hover:bg-salmon-600 active:scale-[0.98]",
          collapsed ? "w-11 self-center" : "w-full px-5",
        )}
        aria-label="Cari PC"
      >
        <Search className="size-[18px] shrink-0" strokeWidth={2.5} />
        {!collapsed && (
          <>
            <span>Cari PC</span>
            <kbd className="ml-1 rounded-md bg-white/50 px-1.5 text-xs">/</kbd>
          </>
        )}
      </button>

      <ul className="mt-6 space-y-1">
        {NAV.map((item) => {
          const active = isActive(item, pathname)
          const badge = badges[item.to] ?? 0
          const link = (
            <NavLink
              to={item.to}
              className={cn(
                "relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
                active ? "text-teal" : "text-ink-faint hover:bg-teal-50 hover:text-teal",
                collapsed && "justify-center px-0",
              )}
            >
              {active && (
                <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-mint" transition={{ duration: reduce ? 0 : 0.32, ease: EXPO }} />
              )}
              <item.icon className="relative size-5 shrink-0" strokeWidth={2} aria-hidden />
              {!collapsed && <span className="relative flex-1 truncate whitespace-nowrap">{item.label}</span>}
              {badge > 0 && (
                <span
                  className={cn(
                    "tnum relative min-w-6 rounded-full bg-salmon px-1.5 text-center text-xs leading-6 font-bold text-ink",
                    collapsed && "absolute -top-1 right-2 min-w-5 px-1 text-[0.6875rem] leading-5 ring-2 ring-white",
                  )}
                >
                  {badge}
                </span>
              )}
            </NavLink>
          )
          return (
            <li key={item.to}>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                link
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-auto space-y-2">
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="flex items-center gap-2 rounded-2xl bg-mint-50 px-3 py-2.5 text-xs text-ink-faint"
            >
              <span className="flex-1">
                <span className="tnum font-bold text-teal">{online}</span> dari <span className="tnum">{list.length}</span> PC menyala
              </span>
              <LiveToggle compact />
            </motion.div>
          )}
        </AnimatePresence>
        <div className={cn("flex items-center gap-3 rounded-2xl bg-cream p-3", collapsed && "justify-center p-2")}>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint font-bold text-teal">{OFFICER.name[0]}</span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink">{OFFICER.name}</span>
              <span className="block text-xs text-ink-faint">{OFFICER.role}</span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={cn("flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink-faint transition-colors hover:bg-teal-50 hover:text-teal", collapsed && "justify-center px-0")}
          aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
        >
          <ChevronsLeft className={cn("size-5 shrink-0 transition-transform duration-300", collapsed && "rotate-180")} />
          {!collapsed && <span className="whitespace-nowrap">Ciutkan menu</span>}
        </button>
      </div>
    </motion.aside>
  )
}

function TabBar({ pathname }: { pathname: string }) {
  const badges = useBadges()
  const [more, setMore] = useState(false)
  const reduce = useReducedMotion()
  const primary = NAV.filter((n) => n.primary)
  const rest = NAV.filter((n) => !n.primary)
  const restActive = rest.some((n) => isActive(n, pathname))

  useEffect(() => setMore(false), [pathname])

  const pill = (active: boolean) => cn("tab-pill group flex h-11 items-center rounded-full px-2.5 min-[375px]:px-3.5", active ? "bg-mint text-teal" : "text-ink-faint hover:text-teal")
  const label = (text: string, open: boolean) => (
    <span className="tab-label" data-open={open || undefined}>
      <span className="min-w-0 overflow-hidden whitespace-nowrap">
        <span className="block pl-2 text-sm font-bold">{text}</span>
      </span>
    </span>
  )

  return (
    <>
      <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-teal/10 bg-white/95 pb-[max(var(--safe-bottom),0.5rem)] backdrop-blur lg:hidden">
        <ul className="mx-auto flex max-w-md items-center justify-between px-2 pt-2 min-[375px]:justify-around min-[375px]:px-3">
          {primary.map((item) => {
            const active = isActive(item, pathname)
            const count = badges[item.to] ?? 0
            return (
              <li key={item.to}>
                <NavLink to={item.to} aria-current={active ? "page" : undefined} className={pill(active)} aria-label={item.short}>
                  <span className="relative grid place-items-center transition-transform duration-150 group-active:scale-90">
                    <item.icon className="size-[22px]" strokeWidth={2} aria-hidden />
                    {count > 0 && (
                      <span className="tnum absolute -top-1.5 -right-2 min-w-[18px] rounded-full bg-salmon px-1 text-center text-[0.6875rem] leading-[18px] font-bold text-ink ring-2 ring-white">
                        {count > 99 ? "99+" : count}
                      </span>
                    )}
                  </span>
                  {label(item.short, active)}
                </NavLink>
              </li>
            )
          })}
          <li>
            <button type="button" onClick={() => setMore(true)} className={pill(restActive)} aria-label="Menu lainnya">
              <Ellipsis className="size-[22px]" strokeWidth={2} aria-hidden />
              {label(rest.find((n) => isActive(n, pathname))?.short ?? "Lainnya", restActive)}
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" onOpenAutoFocus={(e) => e.preventDefault()} className="rounded-t-3xl border-0 pb-[calc(1.25rem+var(--safe-bottom))]">
          <SheetHeader className="pb-0">
            <SheetTitle className="text-lg font-bold text-teal">Menu lainnya</SheetTitle>
            <SheetDescription>Data pendukung untuk tim IT.</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-3 px-4">
            {rest.map((item, i) => (
              <motion.div
                key={item.to}
                initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(8px)", y: 8 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{ delay: 0.08 + i * 0.05, duration: 0.36, ease: EXPO }}
              >
                <NavLink
                  to={item.to}
                  className={cn(
                    "flex h-24 flex-col items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-colors",
                    isActive(item, pathname) ? "bg-mint text-teal" : "bg-teal-50 text-ink-faint hover:text-teal",
                  )}
                >
                  <item.icon className="size-6" aria-hidden />
                  {item.label}
                </NavLink>
              </motion.div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
