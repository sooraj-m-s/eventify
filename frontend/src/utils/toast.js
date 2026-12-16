const DEFAULT_TITLES = {
  success: "Success",
  error: "Something went wrong",
  warning: "Warning",
  info: "Notice",
}

let queue = []
let nextId = 1
const listeners = new Set()

const emit = () => listeners.forEach((l) => l())

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getCurrent = () => queue[0] || null

const toText = (value) => {
  if (value == null) return ""
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  if (value instanceof Error) return value.message
  // API errors often arrive as ["msg"] or { field: ["msg"] }: show the text only.
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(" ")
  if (typeof value === "object") {
    const direct = value.message ?? value.detail ?? value.error
    if (direct != null) return toText(direct)
    return Object.values(value).map(toText).filter(Boolean).join(" ")
  }
  return String(value)
}

const push = (type, message, options = {}) => {
  const text = toText(message)
  const hasDescription = options.description != null && options.description !== ""
  const title = hasDescription ? text : DEFAULT_TITLES[type]
  const description = hasDescription ? toText(options.description) : text

  // Several failing requests often report the same thing: show it once.
  const duplicate = queue.find((m) => m.type === type && m.title === title && m.description === description)
  if (duplicate) return duplicate.id

  let action = options.action || null
  if (!action && typeof options.onClick === "function") {
    action = { label: "View", onClick: options.onClick }
  }

  const id = options.id ?? nextId++
  queue = [...queue, { id, type, title, description, action }]
  emit()
  return id
}

export const dismiss = (id) => {
  if (id === undefined) {
    queue = []
  } else {
    queue = queue.filter((m) => m.id !== id)
  }
  emit()
}

// Branded auth confirmations: logo inside a ring that fills, then auto-closes (no buttons).
const AUTH_DURATION = 1500
const pushAuth = (type, title, description) => {
  // A new login/logout replaces any earlier one still on screen.
  queue = queue.filter((m) => m.type !== "login" && m.type !== "logout")
  const id = nextId++
  queue = [{ id, type, title, description, action: null, autoClose: AUTH_DURATION }, ...queue]
  emit()
  return id
}

const toast = (message, options) => push("info", message, options)
toast.login = (description = "Welcome back! Redirecting to your Eventify workspace…") =>
  pushAuth("login", "Login Successful", description)
toast.logout = (description = "You have been securely signed out of your account.") =>
  pushAuth("logout", "Logout Successful", description)
toast.success = (message, options) => push("success", message, options)
toast.error = (message, options) => push("error", message, options)
toast.warning = (message, options) => push("warning", message, options)
toast.info = (message, options) => push("info", message, options)
toast.message = toast
toast.dismiss = dismiss

export { toast }
export default toast
