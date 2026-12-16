import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { CircleCheck, CircleAlert, TriangleAlert, Info, X, Check, LogOut } from "lucide-react"
import { subscribe, getCurrent, dismiss } from "@/utils/toast"
import logo from "@/assets/logo/logo-svg.svg"


const VARIANTS = {
  success: {
    Icon: CircleCheck,
    circle: "text-white bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.45)]",
    ring: "bg-emerald-500/15",
    glow: "bg-emerald-500/10",
    primary: "bg-emerald-500 hover:bg-emerald-400 focus-visible:ring-emerald-400",
    primaryLabel: "Continue",
  },
  error: {
    Icon: CircleAlert,
    circle: "text-white bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.45)]",
    ring: "bg-red-500/15",
    glow: "bg-red-500/10",
    primary: "bg-red-500 hover:bg-red-400 focus-visible:ring-red-400",
    primaryLabel: "Close",
  },
  warning: {
    Icon: TriangleAlert,
    circle: "text-white bg-amber-500 shadow-[0_0_40px_rgba(245,158,11,0.45)]",
    ring: "bg-amber-500/15",
    glow: "bg-amber-500/10",
    primary: "bg-amber-500 hover:bg-amber-400 focus-visible:ring-amber-400",
    primaryLabel: "Got it",
  },
  info: {
    Icon: Info,
    circle: "bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.25)]",
    ring: "bg-white/10",
    glow: "bg-white/5",
    primary: "bg-white !text-black hover:bg-gray-200 focus-visible:ring-white",
    primaryLabel: "Okay",
  },
}


// Login / logout: logo inside a ring that fills over `duration`, then the modal closes.
const AUTH_THEMES = {
  login: { color: "#10b981", glow: "rgba(16,185,129,0.55)", Badge: Check },
  logout: { color: "#0ea5e9", glow: "rgba(14,165,233,0.55)", Badge: LogOut },
}
const RING_R = 92
const RING_C = 2 * Math.PI * RING_R

const AuthCard = ({ message, visible }) => {
  const theme = AUTH_THEMES[message.type]
  const { Badge } = theme
  return (
    <div
      className={`relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#141414] px-6 pt-10 pb-8 sm:px-8 text-center shadow-2xl transition-all duration-200 ${
        visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
        style={{ backgroundColor: theme.glow, opacity: 0.25 }}
      />

      <div className="relative mx-auto mb-7 h-52 w-52">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="100" cy="100" r={RING_R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
          <circle
            cx="100"
            cy="100"
            r={RING_R}
            fill="none"
            stroke={theme.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={visible ? 0 : RING_C}
            style={{
              transition: visible ? `stroke-dashoffset ${message.autoClose}ms linear` : "none",
              filter: `drop-shadow(0 0 8px ${theme.glow})`,
            }}
          />
        </svg>
        <div className="absolute inset-[22px] overflow-hidden rounded-full bg-black">
          <img src={logo} alt="Eventify" className="h-full w-full scale-[1.18] object-cover select-none" draggable="false" />
        </div>
        <div
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border-4 border-[#141414] text-white"
          style={{ backgroundColor: theme.color, boxShadow: `0 0 18px ${theme.glow}` }}
        >
          <Badge className="h-5 w-5" strokeWidth={3} />
        </div>
      </div>

      <h2 id="status-modal-title" className="relative text-xl sm:text-2xl font-bold text-white">
        {message.title}
      </h2>
      {message.description && (
        <p id="status-modal-desc" className="relative mt-2 text-sm sm:text-base text-gray-400 break-words">
          {message.description}
        </p>
      )}
    </div>
  )
}


const StatusModalHost = () => {
  const current = useSyncExternalStore(subscribe, getCurrent, getCurrent)
  const [visible, setVisible] = useState(false)
  const primaryRef = useRef(null)

  // Animate in whenever a new message becomes current.
  useEffect(() => {
    if (!current) return
    setVisible(false)
    // two frames: let the hidden state paint first so transitions always run
    let inner
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setVisible(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [current?.id])

  useEffect(() => {
    if (visible) primaryRef.current?.focus()
  }, [visible])

  // Auto-close (login/logout): close just after the ring finishes filling.
  useEffect(() => {
    if (!current?.autoClose || !visible) return
    const t = setTimeout(() => dismiss(current.id), current.autoClose + 150)
    return () => clearTimeout(t)
  }, [current?.id, current?.autoClose, visible])

  useEffect(() => {
    if (!current) return
    const onKey = (e) => {
      if (e.key === "Escape") dismiss(current.id)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [current])

  if (!current) return null

  if (AUTH_THEMES[current.type]) {
    return (
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
        role="status"
        aria-live="polite"
        aria-labelledby="status-modal-title"
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
          onClick={() => dismiss(current.id)}
        />
        <AuthCard message={current} visible={visible} />
      </div>
    )
  }

  const v = VARIANTS[current.type] || VARIANTS.info
  const { Icon } = v
  const close = () => dismiss(current.id)
  const runAction = () => {
    dismiss(current.id)
    current.action?.onClick?.()
  }

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      aria-describedby="status-modal-desc"
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={close}
      />

      {/* Card */}
      <div
        className={`relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#141414] px-6 pt-10 pb-6 sm:px-8 text-center shadow-2xl transition-all duration-200 ${
          visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
        }`}
      >
        {/* soft colour glow behind the icon */}
        <div aria-hidden="true" className={`pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl ${v.glow}`} />

        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-md p-1 text-gray-400 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
          <div className={`absolute inset-0 rounded-full ${v.ring}`} />
          <div className={`relative flex h-[72px] w-[72px] items-center justify-center rounded-full ${v.circle}`}>
            <Icon className="h-9 w-9" strokeWidth={2} />
          </div>
        </div>

        <h2 id="status-modal-title" className="relative text-xl sm:text-2xl font-bold text-white break-words">
          {current.title}
        </h2>
        {current.description && (
          <p id="status-modal-desc" className="relative mt-3 text-sm sm:text-base leading-relaxed text-gray-400 break-words">
            {current.description}
          </p>
        )}

        <div className="relative mt-8 flex gap-3">
          {current.action ? (
            <>
              <button
                type="button"
                onClick={close}
                className="flex-1 rounded-lg bg-white/10 px-4 py-3 font-semibold text-white transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Cancel
              </button>
              <button
                ref={primaryRef}
                type="button"
                onClick={runAction}
                className={`flex-1 rounded-lg px-4 py-3 font-semibold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] ${v.primary}`}
              >
                {current.action.label}
              </button>
            </>
          ) : (
            <button
              ref={primaryRef}
              type="button"
              onClick={close}
              className={`w-full rounded-lg px-4 py-3 font-semibold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] ${v.primary}`}
            >
              {v.primaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default StatusModalHost
