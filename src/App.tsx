import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react"
import { HashRouter, Route, Routes, useLocation } from "react-router"
import { AppShell } from "@/components/app-shell"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DataProvider } from "@/data/store"
import { useMediaQuery } from "@/lib/use-pc"
import { PageSkeleton } from "@/components/bp/loading"
import { lazy, Suspense, useEffect } from "react"

const load = {
  ringkasan: () => import("@/pages/ringkasan"),
  daya: () => import("@/pages/daya"),
  masalah: () => import("@/pages/masalah"),
  inventaris: () => import("@/pages/inventaris"),
  jaringan: () => import("@/pages/jaringan"),
  keamanan: () => import("@/pages/keamanan"),
  tiket: () => import("@/pages/tiket"),
  detail: () => import("@/components/pc-detail").then((m) => ({ default: m.PcDetailHost })),
}
const Ringkasan = lazy(load.ringkasan)
const Daya = lazy(load.daya)
const Masalah = lazy(load.masalah)
const Inventaris = lazy(load.inventaris)
const Jaringan = lazy(load.jaringan)
const Keamanan = lazy(load.keamanan)
const Tiket = lazy(load.tiket)
const PcDetailHost = lazy(load.detail)

/** Warm every page chunk once the first screen has settled, so later navigation never waits on the network. */
function usePrefetch() {
  useEffect(() => {
    const t = setTimeout(() => Object.values(load).forEach((f) => f()), 1200)
    return () => clearTimeout(t)
  }, [])
}

function Pages() {
  const location = useLocation()
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(10px)" }}
        animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(12px)", scale: 1.02, transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } }}
      >
        <Suspense fallback={<PageSkeleton />}>
        <Routes location={location}>
          <Route path="/" element={<Ringkasan />} />
          <Route path="/daya" element={<Daya />} />
          <Route path="/masalah" element={<Masalah />} />
          <Route path="/inventaris" element={<Inventaris />} />
          <Route path="/jaringan" element={<Jaringan />} />
          <Route path="/keamanan" element={<Keamanan />} />
          <Route path="/tiket" element={<Tiket />} />
          <Route path="*" element={<Ringkasan />} />
        </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  usePrefetch()
  const desktop = useMediaQuery("(min-width: 1024px)")
  return (
    <MotionConfig reducedMotion="user">
      <DataProvider>
        <TooltipProvider delayDuration={300}>
          <HashRouter>
            <AppShell>
              <Pages />
            </AppShell>
            <Suspense fallback={null}>
              <PcDetailHost />
            </Suspense>
          </HashRouter>
          <Toaster position={desktop ? "bottom-right" : "top-center"} mobileOffset={{ top: "calc(env(safe-area-inset-top) + 12px)", left: 16, right: 16 }} />
        </TooltipProvider>
      </DataProvider>
    </MotionConfig>
  )
}
