import { useEffect, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { Link, useLocation } from "react-router-dom"
import { ArrowRight, Bot, CalendarSearch, Maximize2, Minus, Send, Ticket, Wallet, X } from "lucide-react"
import axiosInstance from "@/utils/axiosInstance"
import SpreadPanel from "@/components/ui/SpreadPanel"
import { FALLBACK_EVENT_IMAGE } from "@/components/EventCard"


const STORAGE_KEY = "eva-chat"
// Any component can open Eva with: window.dispatchEvent(new Event(EVA_OPEN_EVENT))
export const EVA_OPEN_EVENT = "eva:open"
const TEASER_KEY = "eva-teaser-seen"
const TEASER_DELAY_MS = 1500

// Eva can be dragged to any screen corner; the choice is remembered.
const CORNER_KEY = "eva-corner"
const CORNERS = ["bottom-right", "bottom-left", "top-right", "top-left"]
const DRAG_THRESHOLD_PX = 6
// Full class strings (Tailwind needs them written out) for each corner.
const LAUNCHER_POS = {
  "bottom-right": "bottom-5 right-5 sm:bottom-6 sm:right-6",
  "bottom-left": "bottom-5 left-5 sm:bottom-6 sm:left-6",
  "top-right": "top-20 right-5 sm:right-6",
  "top-left": "top-20 left-5 sm:left-6",
}
const PANEL_POS = {
  "bottom-right": "sm:bottom-24 sm:right-6",
  "bottom-left": "sm:bottom-24 sm:left-6",
  "top-right": "sm:top-[9.5rem] sm:right-6",
  "top-left": "sm:top-[9.5rem] sm:left-6",
}
const TEASER_POS = {
  "bottom-right": "bottom-7 right-[5.25rem] sm:bottom-8 sm:right-[6rem]",
  "bottom-left": "bottom-7 left-[5.25rem] sm:bottom-8 sm:left-[6rem]",
  "top-right": "top-[5.6rem] right-[5.25rem] sm:right-[6rem]",
  "top-left": "top-[5.6rem] left-[5.25rem] sm:left-[6rem]",
}
const isMobile = () => window.matchMedia("(max-width: 639px)").matches
const loadCorner = () => {
  const saved = localStorage.getItem(CORNER_KEY)
  return CORNERS.includes(saved) ? saved : "bottom-right"
}
const HISTORY_TURNS = 12
// Pages that already have their own bottom input / checkout UI.
const HIDDEN_ON = [/^\/messages/, /^\/payment\//]

const QUICK_ACTIONS = [
  { label: "Discover Events", icon: CalendarSearch, prompt: "Show me some upcoming events" },
  { label: "My Tickets", icon: Ticket, prompt: "Show my tickets" },
  { label: "Wallet Balance", icon: Wallet, prompt: "What's my wallet balance?" },
]

const timeLabel = (ts) =>
  new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })

const formatDate = (iso) => {
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

// Renders **bold** segments; everything else is plain text (no HTML injection).
const RichText = ({ text }) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )

const loadSaved = (userId) => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null")
    return saved && saved.userId === (userId || null) ? saved.messages : []
  } catch {
    return []
  }
}

const EvaAvatar = ({ size = "h-8 w-8", online = false }) => (
  <div className={`relative shrink-0 ${size}`}>
    <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 text-white shadow-sm dark:from-sky-400 dark:to-cyan-500 dark:text-white">
      <Bot className="h-1/2 w-1/2" />
    </div>
    {online && (
      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white dark:bg-green-500 dark:ring-gray-900" />
    )}
  </div>
)

const EventResultCard = ({ event, onNavigate }) => (
  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-gray-800">
    <img
      src={event.image || FALLBACK_EVENT_IMAGE}
      alt=""
      loading="lazy"
      onError={(e) => { e.currentTarget.src = FALLBACK_EVENT_IMAGE }}
      className="h-28 w-full object-cover"
    />
    <div className="space-y-1.5 p-3">
      <p className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white">{event.title}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {[formatDate(event.date), event.location, `₹${event.price}`].filter(Boolean).join(" • ")}
      </p>
      {event.sold_out && (
        <p className="text-xs font-medium text-red-500 dark:text-red-400">Sold out</p>
      )}
      <Link
        to={`/event_detail/${event.event_id}`}
        onClick={onNavigate}
        className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-600 dark:bg-sky-500 dark:text-white dark:hover:bg-sky-400"
      >
        View Details <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  </div>
)

const ChatbotWidget = () => {
  const { userId, userName, isAuthenticated } = useSelector((state) => state.auth)
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(() => loadSaved(userId))
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [greetedAt] = useState(() => Date.now())
  const [showTeaser, setShowTeaser] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [corner, setCorner] = useState(loadCorner)
  const [drag, setDrag] = useState(null) // { target: "launcher" | "panel", dx, dy } while dragging
  const dragRef = useRef(null)
  const lastDragEnd = useRef(0)
  const launcherRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const sessionUser = useRef(userId || null)

  const firstName = isAuthenticated && userName ? userName.split(" ")[0] : null
  const hidden = HIDDEN_ON.some((re) => re.test(location.pathname))

  // Different user logged in/out in this tab -> start a fresh conversation.
  useEffect(() => {
    if (sessionUser.current !== (userId || null)) {
      sessionUser.current = userId || null
      setMessages([])
    }
  }, [userId])

  // Greeting bubble next to the launcher: shown once per browser session, shortly after
  // the page loads, unless the visitor already chatted or dismissed it.
  useEffect(() => {
    if (sessionStorage.getItem(TEASER_KEY) || messages.length) return
    const t = setTimeout(() => setShowTeaser(true), TEASER_DELAY_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Once Eva has been opened, the greeting has done its job.
  useEffect(() => {
    if (!open) return
    setShowTeaser(false)
    sessionStorage.setItem(TEASER_KEY, "1")
  }, [open])

  const dismissTeaser = () => {
    setShowTeaser(false)
    sessionStorage.setItem(TEASER_KEY, "1")
  }

  useEffect(() => {
    const openEva = () => setOpen(true)
    window.addEventListener(EVA_OPEN_EVENT, openEva)
    return () => window.removeEventListener(EVA_OPEN_EVENT, openEva)
  }, [])

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ userId: userId || null, messages }))
  }, [messages, userId])

  useEffect(() => {
    if (!open) return
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, loading, open])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus(), 150)
    const onKey = (e) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  // Reopening always shows the full chat.
  useEffect(() => {
    if (!open) setMinimized(false)
  }, [open])

  useEffect(() => {
    localStorage.setItem(CORNER_KEY, corner)
  }, [corner])

  // Clicking/tapping outside the full chat closes it (conversation is kept).
  // A minimized Eva stays put - the user chose to keep that bar on screen.
  useEffect(() => {
    if (!open || minimized) return
    const onPointerDown = (e) => {
      const target = e.target
      if (!(target instanceof Element) || !target.isConnected) return
      if (target.closest("[data-eva-panel], [data-eva-open]") || launcherRef.current?.contains(target)) return
      // Ignore clicks inside app-wide modals (e.g. status / login dialogs) layered above the page.
      if (target.closest('[role="dialog"], [role="alertdialog"]')) return
      setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open, minimized])

  // Lock page scroll while the full-screen mobile chat is open.
  useEffect(() => {
    if (!open || minimized || !isMobile()) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = prev }
  }, [open, minimized])

  // ---- Drag to a corner ----
  // Launcher: anywhere (mouse or touch). Chat header: on desktop, and on mobile while
  // minimized - there the bar is full width, so it only moves between top and bottom.
  // The full-screen mobile chat has nowhere to move, so its header doesn't drag.
  const dragHandlers = (target) => ({
    onPointerDown: (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      if (target === "panel" && ((isMobile() && !minimized) || e.target.closest("button"))) return
      dragRef.current = { target, x: e.clientX, y: e.clientY, moved: false, barOnly: target === "panel" && isMobile() }
      e.currentTarget.setPointerCapture?.(e.pointerId)
    },
    onPointerMove: (e) => {
      const d = dragRef.current
      if (!d) return
      const dx = d.barOnly ? 0 : e.clientX - d.x
      const dy = e.clientY - d.y
      if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
      d.moved = true
      setDrag({ target, dx, dy })
    },
    onPointerUp: (e) => {
      const d = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!d?.moved) return
      lastDragEnd.current = Date.now()
      // Snap to whichever corner the pointer was released nearest to.
      const vertical = e.clientY < window.innerHeight / 2 ? "top" : "bottom"
      const horizontal = d.barOnly
        ? corner.split("-")[1] // mobile bar: keep the launcher's side
        : e.clientX < window.innerWidth / 2 ? "left" : "right"
      setCorner(`${vertical}-${horizontal}`)
    },
    onPointerCancel: () => {
      dragRef.current = null
      setDrag(null)
    },
  })

  const dragStyle = (target) =>
    drag?.target === target
      ? { transform: `translate(${drag.dx}px, ${drag.dy}px)`, transition: "none", cursor: "grabbing" }
      : undefined

  const isTop = corner.startsWith("top")
  const isLeft = corner.endsWith("left")

  const send = async (text) => {
    const content = text.trim()
    if (!content || loading) return

    const history = messages
      .filter((m) => !m.error)
      .slice(-HISTORY_TURNS)
      .map(({ role, content }) => ({ role, content }))

    setMessages((prev) => [...prev, { role: "user", content, ts: Date.now() }])
    setInput("")
    setMinimized(false) // show the reply
    setLoading(true)

    try {
      const { data } = await axiosInstance.post("/chatbot/message/", { message: content, history })
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          events: data.events || [],
          links: data.links || [],
          ts: Date.now(),
        },
      ])
    } catch (err) {
      const status = err?.response?.status
      const msg =
        status === 429
          ? "You've sent a lot of messages. Please wait a bit and try again."
          : err?.response?.data?.message || "Sorry, I couldn't reach the server. Please try again."
      setMessages((prev) => [...prev, { role: "assistant", content: msg, error: true, ts: Date.now() }])
    } finally {
      setLoading(false)
    }
  }

  const close = () => {
    setOpen(false)
    setMessages([])
  }

  // Close the full-screen chat on mobile when following a link.
  const onNavigate = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false)
  }

  if (hidden) return null

  return (
    <>
      <SpreadPanel
        open={open}
        originRef={launcherRef}
        duration={480}
        role="dialog"
        aria-label="Chat with Eva"
        data-eva-panel=""
        style={dragStyle("panel")}
        className={`fixed z-[60] flex flex-col overflow-hidden bg-white dark:bg-gray-900 ${
          minimized
            ? // Mobile: a bar with header + input at the top/bottom edge. Desktop: compact card.
              `inset-x-0 border-gray-200 shadow-2xl dark:border-white/10 ${
                isTop ? "top-16 border-b" : "bottom-0 rounded-t-2xl border-t"
              }`
            : `inset-0 ${isTop ? "sm:h-[min(620px,calc(100vh-11rem))]" : "sm:h-[min(620px,calc(100vh-8rem))]"}`
        } sm:inset-x-auto sm:inset-y-auto sm:w-[380px] sm:rounded-2xl sm:border sm:border-gray-200 sm:shadow-2xl sm:dark:border-white/10 ${PANEL_POS[corner]}`}
      >
        {/* Header - drag it to move Eva to another corner (mobile: only when minimized) */}
        <div
          {...dragHandlers("panel")}
          title="Drag to move Eva to another corner"
          className="flex touch-none select-none items-center gap-3 border-b border-gray-200 px-4 py-3 sm:cursor-grab dark:border-white/10"
        >
          <EvaAvatar size="h-10 w-10" online />
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight text-gray-900 dark:text-white">Eva</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              Eventify Assistant • <span className="font-medium text-sky-500 dark:text-sky-400">AI</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            aria-label={minimized ? "Expand chat" : "Minimize chat"}
            aria-expanded={!minimized}
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {minimized ? <Maximize2 className="h-5 w-5" /> : <Minus className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={close}
            aria-label="Close chat and clear conversation"
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          aria-live="polite"
          hidden={minimized}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
        >
          {/* Greeting */}
          <div className="flex items-end gap-2">
            <EvaAvatar />
            <div className="max-w-[80%]">
              <div className="rounded-2xl rounded-bl-md bg-gray-100 px-3.5 py-2.5 text-sm text-gray-800 dark:bg-white/10 dark:text-gray-100">
                Hi {firstName || "there"}! I'm Eva, your Eventify Assistant. How can I help you today? 👋
              </div>
              <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">{timeLabel(greetedAt)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pl-10">
            {QUICK_ACTIONS.map(({ label, icon: Icon, prompt }) => (
              <button
                key={label}
                type="button"
                disabled={loading}
                onClick={() => send(prompt)}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-100 disabled:opacity-60 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex flex-col items-end">
                <div className="max-w-[80%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-sky-500 px-3.5 py-2.5 text-sm text-white dark:bg-sky-500 dark:text-white">
                  {m.content}
                </div>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">{timeLabel(m.ts)}</p>
              </div>
            ) : (
              <div key={i} className="flex items-end gap-2">
                <EvaAvatar />
                <div className="min-w-0 max-w-[80%] flex-1 sm:flex-none">
                  <div
                    className={`whitespace-pre-line break-words rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm ${
                      m.error
                        ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
                        : "bg-gray-100 text-gray-800 dark:bg-white/10 dark:text-gray-100"
                    }`}
                  >
                    <RichText text={m.content} />
                  </div>

                  {m.events?.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {m.events.map((ev) => (
                        <EventResultCard key={ev.event_id} event={ev} onNavigate={onNavigate} />
                      ))}
                    </div>
                  )}

                  {m.links?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.links.map((l) => (
                        <Link
                          key={l.to}
                          to={l.to}
                          onClick={onNavigate}
                          className="inline-flex items-center gap-1 rounded-full border border-sky-200 px-3 py-1.5 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-50 dark:border-sky-500/40 dark:text-sky-300 dark:hover:bg-sky-500/10"
                        >
                          {l.label} <ArrowRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}

                  <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">{timeLabel(m.ts)}</p>
                </div>
              </div>
            )
          )}

          {loading && (
            <div className="flex items-end gap-2" aria-label="Eva is typing">
              <EvaAvatar />
              <div className="flex gap-1 rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3 dark:bg-white/10">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-400"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="border-t border-gray-200 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-3 dark:border-white/10"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Ask Eva anything..."
              aria-label="Message Eva"
              className="min-w-0 flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-sky-400 focus:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-sky-500 dark:focus:bg-white/10"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-[0_0_16px_rgba(14,165,233,0.35)] transition-colors hover:bg-sky-600 disabled:opacity-50 disabled:shadow-none dark:bg-sky-500 dark:text-white dark:hover:bg-sky-400"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-gray-400 dark:text-gray-500">Powered by Eventify AI</p>
        </form>
      </SpreadPanel>

      {/* Greeting bubble - click it to open Eva */}
      {showTeaser && !open && !drag && (
        <div className={`eva-teaser-in fixed z-[60] ${TEASER_POS[corner]}`}>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative block max-w-[calc(100vw-7rem)] rounded-xl border border-gray-200 bg-white py-2.5 pl-3.5 pr-8 text-left text-sm text-gray-800 shadow-lg transition-colors hover:border-sky-300 dark:border-white/10 dark:bg-[#141416] dark:text-gray-100 dark:hover:border-sky-500/50"
          >
            Hi! Need help finding events? 👋
            {/* little tail pointing at the launcher */}
            <span
              aria-hidden="true"
              className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-gray-200 bg-white dark:border-white/10 dark:bg-[#141416] ${
                isLeft ? "-left-[7px] border-b border-l" : "-right-[7px] border-r border-t"
              }`}
            />
          </button>
          <button
            type="button"
            onClick={dismissTeaser}
            aria-label="Dismiss message"
            className="absolute right-1.5 top-1.5 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Launcher */}
      <button
        ref={launcherRef}
        type="button"
        {...dragHandlers("launcher")}
        onClick={() => {
          // A drag ends with a click event; don't treat it as a toggle.
          if (Date.now() - lastDragEnd.current < 300) return
          setOpen((o) => !o)
        }}
        style={dragStyle("launcher")}
        title="Chat with Eva - drag to move to another corner"
        aria-label={open ? "Close chat with Eva" : "Chat with Eva"}
        aria-expanded={open}
        className={`fixed z-[60] flex h-14 w-14 touch-none items-center justify-center rounded-full bg-sky-500 text-white shadow-[0_8px_30px_rgba(14,165,233,0.45)] transition-transform hover:scale-105 hover:bg-sky-600 dark:bg-sky-500 dark:text-white dark:hover:bg-sky-400 ${LAUNCHER_POS[corner]} ${
          // Keep it laid out (not display:none) so the panel can still spread from it on mobile.
          open ? "invisible sm:visible" : ""
        }`}
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-7 w-7" />}
      </button>
    </>
  )
}

export default ChatbotWidget
