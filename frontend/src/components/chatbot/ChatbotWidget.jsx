import { useEffect, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { Link, useLocation } from "react-router-dom"
import { ArrowRight, Bot, CalendarSearch, Minus, Send, Ticket, Wallet, X } from "lucide-react"
import axiosInstance from "@/utils/axiosInstance"
import SpreadPanel from "@/components/ui/SpreadPanel"
import { FALLBACK_EVENT_IMAGE } from "@/components/EventCard"


const STORAGE_KEY = "eva-chat"
// Any component can open Eva with: window.dispatchEvent(new Event(EVA_OPEN_EVENT))
export const EVA_OPEN_EVENT = "eva:open"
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

  // Clicking/tapping anywhere outside the chat minimizes it (conversation is kept).
  useEffect(() => {
    if (!open) return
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
  }, [open])

  // Lock page scroll while the full-screen mobile chat is open.
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 639px)").matches) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = prev }
  }, [open])

  const send = async (text) => {
    const content = text.trim()
    if (!content || loading) return

    const history = messages
      .filter((m) => !m.error)
      .slice(-HISTORY_TURNS)
      .map(({ role, content }) => ({ role, content }))

    setMessages((prev) => [...prev, { role: "user", content, ts: Date.now() }])
    setInput("")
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
        className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white dark:bg-gray-900 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(620px,calc(100vh-8rem))] sm:w-[380px] sm:rounded-2xl sm:border sm:border-gray-200 sm:shadow-2xl sm:dark:border-white/10"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-white/10">
          <EvaAvatar size="h-10 w-10" online />
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight text-gray-900 dark:text-white">Eva</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              Eventify Assistant • <span className="font-medium text-sky-500 dark:text-sky-400">AI</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Minimize chat"
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Minus className="h-5 w-5" />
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
        <div ref={listRef} aria-live="polite" className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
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

      {/* Launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Minimize chat with Eva" : "Chat with Eva"}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-white shadow-[0_8px_30px_rgba(14,165,233,0.45)] transition-transform hover:scale-105 hover:bg-sky-600 dark:bg-sky-500 dark:text-white dark:hover:bg-sky-400 sm:right-6 sm:bottom-6 ${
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
