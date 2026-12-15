import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { ChevronsLeft, Ellipsis, Pause, Play, Search } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router"
import { LogoMark } from "@/components/logo"
import { SearchDialog } from "@/components/search-dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useData } from "@/data/store"
import { cn } from "@/lib/utils"
import { NAV, type NavItem } from "@/nav"

const EXPO = [0.16, 1, 0.3, 1] as const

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

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("lr-rail") === "1"
    } catch {
      return false
    }
  })
  const [searchOpen, setSearchOpen] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    try {
      localStorage.setItem("lr-rail", collapsed ? "1" : "0")
    } catch {
      /* storage unavailable: the rail just forgets its width */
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
      <a href="#isi" className="fixed top-2 left-2 z-[60] -translate-y-16 rounded-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0">
        Lompat ke isi
      </a>
      <Rail collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} pathname={pathname} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onSearch={() => setSearchOpen(true)} />
        {/* Plotter sweep: a single cyan line drawn across the sheet on every page change. */}
        <div className="pointer-events-none sticky top-[calc(3.5rem+var(--safe-top))] z-20 h-0 lg:top-14">
          <motion.div
            key={pathname}
            className="h-0.5 origin-left bg-cyan shadow-[0_0_12px_var(--cyan)]"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: [1, 1, 0] }}
            transition={{ duration: reduce ? 0 : 0.9, ease: EXPO, opacity: { duration: 1.1, times: [0, 0.7, 1] } }}
          />
        </div>
        <main id="isi" className="flex-1 px-4 pt-5 pb-[calc(6rem+var(--safe-bottom))] sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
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
        "inline-flex h-9 items-center gap-2 rounded-sm border px-2.5 text-xs font-medium transition-colors hover:bg-ink/5",
        live ? "border-online/40 text-online" : "border-line text-ink-soft",
      )}
    >
      {live ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      {!compact && <span>{live ? "Langsung" : "Dijeda"}</span>}
    </button>
  )
}

function TopBar({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation()
  const { list } = useData()
  const current = NAV.find((n) => isActive(n, pathname))
  const online = list.filter((p) => p.online).length
  return (
    <header className="sticky top-0 z-30 border-b bg-paper-deep/85 pt-[var(--safe-top)] backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <LogoMark className="size-7 text-ink" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current?.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="text-[0.9375rem] font-semibold"
            >
              {current?.label ?? "LOG-ROK"}
            </motion.span>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="ml-auto flex h-10 w-10 items-center justify-center gap-2 rounded-sm border text-sm text-ink-faint transition-colors hover:border-line-strong hover:text-ink-soft sm:w-72 sm:justify-start sm:px-3 lg:ml-0"
          aria-label="Cari PC"
        >
          <Search className="size-4 shrink-0" />
          <span className="hidden sm:inline">Cari nama, IP, MAC, serial, user</span>
          <kbd className="num ml-auto hidden rounded-[2px] border px-1.5 text-xs text-ink-faint sm:inline">/</kbd>
        </button>

        <div className="hidden items-center gap-4 lg:ml-auto lg:flex">
          <span className="text-xs text-ink-faint">
            <span className="num text-ink-soft">{online}</span> dari <span className="num text-ink-soft">{list.length}</span> PC menyala
          </span>
          <LiveToggle />
        </div>
        <div className="lg:hidden">
          <LiveToggle compact />
        </div>
      </div>
    </header>
  )
}

function Rail({ collapsed, onToggle, pathname }: { collapsed: boolean; onToggle: () => void; pathname: string }) {
  const badges = useBadges()
  const reduce = useReducedMotion()
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: reduce ? 0 : 0.32, ease: EXPO }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-paper-deep/80 lg:flex"
      aria-label="Navigasi"
    >
      <div className="flex h-14 items-center gap-2.5 border-b px-5">
        <LogoMark className="size-7 shrink-0 text-ink" />
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6, transition: { duration: 0.1 } }}
              transition={{ duration: 0.2, delay: 0.08 }}
              className="leading-none whitespace-nowrap"
            >
              <div className="text-[0.9375rem] font-bold tracking-[0.02em]">LOG-ROK</div>
              <div className="mt-1 text-xs text-ink-faint">Rekam Operasional Komputer</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <LayoutGroup id="rail">
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden p-3">
          {NAV.map((item) => {
            const active = isActive(item, pathname)
            const badge = badges[item.to]
            const link = (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  "relative flex h-10 items-center gap-3 rounded-sm px-3 text-sm transition-colors",
                  active ? "text-ink" : "text-ink-soft hover:bg-ink/5 hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="rail-active"
                    className="absolute inset-0 rounded-sm border border-cyan/60 bg-cyan/10"
                    transition={{ duration: reduce ? 0 : 0.3, ease: EXPO }}
                  />
                )}
                <item.icon className={cn("relative size-[18px] shrink-0", active && "text-cyan")} aria-hidden />
                {!collapsed && <span className="relative truncate whitespace-nowrap">{item.label}</span>}
                {badge > 0 && (
                  <span
                    className={cn(
                      "num relative rounded-[2px] bg-danger px-1.5 text-xs font-semibold text-paper-deep",
                      collapsed ? "absolute top-1 right-1 px-1 text-[0.625rem]" : "ml-auto",
                    )}
                  >
                    {badge}
                  </span>
                )}
              </NavLink>
            )
            return collapsed ? (
              <Tooltip key={item.to}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            ) : (
              link
            )
          })}
        </nav>
      </LayoutGroup>

      <div className="border-t p-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex h-10 w-full items-center gap-3 rounded-sm px-3 text-sm text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
        >
          <ChevronsLeft className={cn("size-[18px] shrink-0 transition-transform duration-300", collapsed && "rotate-180")} />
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

  const cell = "relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-xs font-medium"
  return (
    <>
      <nav
        aria-label="Navigasi"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-paper-deep/92 pb-[var(--safe-bottom)] backdrop-blur-md lg:hidden"
      >
        <LayoutGroup id="tabs">
          <div className="mx-auto flex h-16 max-w-xl px-1">
            {primary.map((item) => {
              const active = isActive(item, pathname)
              return (
                <NavLink key={item.to} to={item.to} className={cn(cell, active ? "text-ink" : "text-ink-faint")}>
                  {active && (
                    <motion.span
                      layoutId="tab-active"
                      className="absolute inset-x-2 top-1.5 bottom-1.5 rounded-sm border border-cyan/50 bg-cyan/10"
                      transition={{ duration: reduce ? 0 : 0.3, ease: EXPO }}
                    />
                  )}
                  <span className="relative">
                    <item.icon className={cn("size-5", active && "text-cyan")} aria-hidden />
                    {badges[item.to] > 0 && (
                      <span className="num absolute -top-1.5 -right-2.5 min-w-4 rounded-[2px] bg-danger px-1 text-center text-[0.625rem] leading-4 font-semibold text-paper-deep">
                        {badges[item.to]}
                      </span>
                    )}
                  </span>
                  <span className="relative">{item.short}</span>
                </NavLink>
              )
            })}
            <button type="button" onClick={() => setMore(true)} className={cn(cell, restActive ? "text-ink" : "text-ink-faint")}>
              {restActive && (
                <motion.span
                  layoutId="tab-active"
                  className="absolute inset-x-2 top-1.5 bottom-1.5 rounded-sm border border-cyan/50 bg-cyan/10"
                  transition={{ duration: reduce ? 0 : 0.3, ease: EXPO }}
                />
              )}
              <Ellipsis className={cn("relative size-5", restActive && "text-cyan")} aria-hidden />
              <span className="relative">Lainnya</span>
            </button>
          </div>
        </LayoutGroup>
      </nav>

      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" onOpenAutoFocus={(e) => e.preventDefault()} className="rounded-t-md border-line-strong pb-[calc(1rem+var(--safe-bottom))]">
          <SheetHeader className="pb-0">
            <SheetTitle>Menu lainnya</SheetTitle>
            <SheetDescription>Data pendukung untuk tim support.</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-2 px-4">
            {rest.map((item, i) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.04, duration: 0.3, ease: EXPO }}
              >
                <NavLink
                  to={item.to}
                  className={cn(
                    "ticks flex h-20 flex-col items-center justify-center gap-2 rounded-sm border text-sm",
                    isActive(item, pathname) ? "border-cyan/60 bg-cyan/10 text-ink" : "text-ink-soft",
                  )}
                >
                  <item.icon className="size-5" aria-hidden />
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
