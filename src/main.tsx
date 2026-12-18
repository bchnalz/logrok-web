import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { registerSW } from "virtual:pwa-register"

// Ambil versi baru begitu tersedia: service worker baru langsung aktif lalu halaman dimuat ulang,
// jadi pengguna tidak tertahan di tampilan lama dari cache. Cek ulang tiap jam untuk PWA yang lama terbuka.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (reg) setInterval(() => reg.update(), 60 * 60 * 1000)
  },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
