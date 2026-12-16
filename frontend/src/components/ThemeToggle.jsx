import { useRef } from "react"
import { Sun, Moon } from "lucide-react"
import { toggleTheme, useTheme } from "@/utils/theme"

// Sun / moon pill switch. The new theme spreads out from the active icon.
const ThemeToggle = ({ className = "" }) => {
  const theme = useTheme()
  const isDark = theme === "dark"
  const sunRef = useRef(null)
  const moonRef = useRef(null)

  return (
    <button
      type="button"
      onClick={() => toggleTheme(isDark ? sunRef.current : moonRef.current)}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative inline-flex h-9 w-[4.5rem] shrink-0 items-center rounded-full border p-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
        isDark ? "border-white/10 bg-white/5" : "border-gray-200 bg-gray-100"
      } ${className}`}
    >
      {/* sliding knob */}
      <span
        aria-hidden="true"
        className={`absolute top-1 h-7 w-7 rounded-full transition-all duration-300 ${
          isDark
            ? "left-[calc(100%-2rem)] bg-sky-500/20 shadow-[0_0_12px_rgba(14,165,233,0.5)] ring-1 ring-sky-400/50"
            : "left-1 bg-white shadow ring-1 ring-amber-200"
        }`}
      />
      <span ref={sunRef} className="relative z-10 flex h-7 w-7 items-center justify-center">
        <Sun className={`h-4 w-4 transition-colors ${isDark ? "text-gray-500" : "text-amber-500"}`} />
      </span>
      <span ref={moonRef} className="relative z-10 ml-auto flex h-7 w-7 items-center justify-center">
        <Moon className={`h-4 w-4 transition-colors ${isDark ? "text-sky-400" : "text-gray-400"}`} />
      </span>
    </button>
  )
}

export default ThemeToggle
