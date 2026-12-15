import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "react-router"

/** The PC detail lives in the URL (?pc=MAC), so a detail view is linkable and Back closes it. */
export function usePcParam() {
  const [params, setParams] = useSearchParams()
  const mac = params.get("pc")
  const open = useCallback(
    (m: string) =>
      setParams((p) => {
        p.set("pc", m)
        return p
      }),
    [setParams],
  )
  const close = useCallback(
    () =>
      setParams((p) => {
        p.delete("pc")
        return p
      }),
    [setParams],
  )
  return { mac, open, close }
}

export function useMediaQuery(q: string) {
  const get = () => typeof matchMedia !== "undefined" && matchMedia(q).matches
  const [m, setM] = useState(get)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [q])
  return m
}
