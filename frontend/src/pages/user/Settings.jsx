import { Check, Moon, Palette, Sun } from "lucide-react"
import { setTheme, useTheme } from "@/utils/theme"
import ThemeToggle from "@/components/ThemeToggle"
import { useSelector } from "react-redux"
import ProfileSidebar from "./components/ProfileSidebar"


const ThemePreview = ({ dark }) => (
  <div className={`overflow-hidden rounded-lg border ${dark ? "border-white/10 bg-[#0a0a0b]" : "border-[#e5e7eb] bg-[#f8fafc]"}`}>
    <div className={`flex items-center gap-1.5 border-b px-2.5 py-2 ${dark ? "border-white/10 bg-[#141416]" : "border-[#e5e7eb] bg-[#ffffff]"}`}>
      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
      <span className={`h-1.5 w-10 rounded-full ${dark ? "bg-white/30" : "bg-[#d1d5db]"}`} />
      <span className="ml-auto h-2.5 w-6 rounded-full bg-sky-500" />
    </div>
    <div className="grid grid-cols-3 gap-1.5 p-2.5">
      {[0, 1, 2].map((i) => (
        <div key={i} className={`rounded-md p-1.5 ${dark ? "bg-[#141416] ring-1 ring-white/10" : "bg-[#ffffff] ring-1 ring-[#e5e7eb]"}`}>
          <div className={`mb-1.5 h-6 rounded ${dark ? "bg-white/10" : "bg-[#e5e7eb]"}`} />
          <div className={`mb-1 h-1 w-3/4 rounded-full ${dark ? "bg-white/40" : "bg-[#9ca3af]"}`} />
          <div className="h-1 w-1/3 rounded-full bg-sky-500" />
        </div>
      ))}
    </div>
  </div>
)

const options = [
  { value: "light", label: "Light", hint: "Bright and clean, best in daylight", Icon: Sun },
  { value: "dark", label: "Dark", hint: "Easy on the eyes, great at night", Icon: Moon },
]

// Sidebar: account sidebar to show beside the page (organizers pass OrganizerSidebar).
const Settings = ({ Sidebar = ProfileSidebar }) => {
  const theme = useTheme()
  const isLoggedIn = useSelector((state) => Boolean(state.auth?.userId))

  const content = (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Settings</h1>
      <p className="mt-1.5 text-gray-500 dark:text-gray-400">Personalise how Eventify looks for you.</p>

      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#141416]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <Palette className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Appearance</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Choose a theme. Your choice is saved on this device.</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Theme">
          {options.map(({ value, label, hint, Icon }) => {
            const active = theme === value
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={(e) =>
                  setTheme(value, e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : e.currentTarget)
                }
                className={`group relative rounded-xl border-2 p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? "border-sky-500 bg-sky-500/5 shadow-[0_0_24px_rgba(14,165,233,0.18)]"
                    : "border-gray-200 hover:border-sky-300 dark:border-white/10 dark:hover:border-sky-500/40"
                }`}
              >
                <ThemePreview dark={value === "dark"} />
                <div className="mt-3 flex items-center gap-2.5 px-1">
                  <Icon className={`h-4 w-4 ${active ? "text-sky-500" : "text-gray-400"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{hint}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active ? "border-sky-500 bg-sky-500 text-white" : "border-gray-300 dark:border-white/20"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )

  // Logged-in users get their account sidebar.
  if (!isLoggedIn) return content
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">{content}</div>
    </div>
  )
}

export default Settings
