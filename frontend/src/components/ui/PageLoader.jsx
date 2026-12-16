import { createPortal } from "react-dom"
import logo from "@/assets/logo/logo-svg.svg"

// Branded loading modal: Eventify logo inside a spinning arc, title, subtitle and an
// indeterminate progress bar, shown over a dimmed + blurred page.
// Rendered through a portal so it always covers the whole viewport, wherever it is used.
//
//   <PageLoader title="Loading events…" subtitle="Fetching the latest events, please wait…" />
//   <PageLoader compact />                       smaller card (no subtitle)
const PageLoader = ({
  title = "Loading Eventify…",
  subtitle = "Preparing your event workspace, please wait…",
  compact = false,
}) => {
  const ring = compact ? "h-24 w-24" : "h-36 w-36 sm:h-40 sm:w-40"
  const inset = compact ? "inset-[11px]" : "inset-[16px]"

  const card = (
    <div
      role="status"
      aria-live="polite"
      className={`w-full ${compact ? "max-w-xs px-6 py-6" : "max-w-sm px-6 py-8 sm:px-8"} rounded-2xl border border-white/10 bg-[#141414] text-center shadow-2xl`}
    >
      <div className={`relative mx-auto ${compact ? "mb-4" : "mb-6"} ${ring}`}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin [animation-duration:1.2s]">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="110 289"
            style={{ filter: "drop-shadow(0 0 4px rgba(14,165,233,0.7))" }}
          />
        </svg>
        <div className={`absolute ${inset} overflow-hidden rounded-full bg-black`}>
          <img src={logo} alt="" className="h-full w-full scale-[1.18] object-cover select-none" draggable="false" />
        </div>
      </div>

      <p className={`${compact ? "text-base" : "text-lg sm:text-xl"} font-bold text-white`}>{title}</p>
      {subtitle && !compact && <p className="mt-1.5 text-sm text-gray-400">{subtitle}</p>}

      <div className={`${compact ? "mt-4" : "mt-6"} h-1.5 w-full overflow-hidden rounded-full bg-white/10`}>
        <div className="eventify-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 shadow-[0_0_10px_rgba(14,165,233,0.6)]" />
      </div>
      <span className="sr-only">Loading</span>
    </div>
  )

  return createPortal(
    <div className="fixed inset-0 z-[9000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
      {card}
    </div>,
    document.body,
  )
}

export default PageLoader
