// Light/dark theme store. The initial class is set in index.html before first paint.
import { useSyncExternalStore } from "react"

const STORAGE_KEY = "eventify-theme"
const listeners = new Set()

export const getTheme = () =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

const apply = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
  listeners.forEach((l) => l())
}

/**
 * Switch theme. When an origin element/point is given, the new theme spreads out from it
 * as a growing circle (View Transitions API); otherwise it switches instantly.
 */
export const setTheme = (theme, origin) => {
  if (theme === getTheme()) return
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  if (!document.startViewTransition || reduceMotion || !origin) {
    apply(theme)
    return
  }

  let x, y
  if (origin instanceof Element) {
    const r = origin.getBoundingClientRect()
    x = r.left + r.width / 2
    y = r.top + r.height / 2
  } else {
    ;({ x, y } = origin)
  }
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const root = document.documentElement
  root.style.setProperty("--theme-x", `${x}px`)
  root.style.setProperty("--theme-y", `${y}px`)
  root.style.setProperty("--theme-r", `${radius}px`)

  document.startViewTransition(() => apply(theme))
}

export const toggleTheme = (origin) => setTheme(getTheme() === "dark" ? "light" : "dark", origin)

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => "dark")
