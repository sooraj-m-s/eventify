import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  FolderTree,
  TicketPercent,
  CalendarCog,
  HandCoins,
  Wallet,
  ShieldCheck,
} from "lucide-react"


const Sidebar = () => {
  const location = useLocation()

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "User Management", path: "/admin/users", icon: Users },
    { name: "Category Management", path: "/admin/categories", icon: FolderTree },
    { name: "Coupon Management", path: "/admin/coupons", icon: TicketPercent },
    { name: "Event Management", path: "/admin/events", icon: CalendarCog },
    { name: "Event Settlement", path: "/admin/settlement", icon: HandCoins },
    { name: "Wallet", path: "/admin/wallet", icon: Wallet },
  ]

  return (
    <>
    {/* Mobile: horizontal tab bar */}
    <nav className="md:hidden w-full overflow-x-auto border-b border-gray-200 bg-white dark:border-white/10 dark:bg-[#0f0f11]">
      <div className="flex min-w-max gap-1 px-2 py-2">
        {navItems.map((item) => {
          const active = location.pathname === item.path
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          )
        })}
      </div>
    </nav>

    <aside className="hidden md:flex w-64 shrink-0 self-start sticky top-16 h-[calc(100vh-4rem)] flex-col border-r border-gray-200 bg-white dark:border-white/10 dark:bg-[#0f0f11]">
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map((item) => {
          const active = location.pathname === item.path
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`relative flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
              }`}
            >
              {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-sky-500" />}
              <Icon className="h-5 w-5 shrink-0" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-200 p-3 dark:border-white/10">
        <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5 dark:bg-white/5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Admin</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">Full access</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  )
}

export default Sidebar
