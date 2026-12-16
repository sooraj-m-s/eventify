import { useEffect, useRef } from "react"
import { Link, useLocation } from "react-router-dom"
import { User, Briefcase, Calendar, Wallet, BarChart3, Settings } from "lucide-react"
import { useSelector } from "react-redux"
import defaultUser from "../../../assets/images/default-user.png"


const OrganizerSidebar = () => {
  const location = useLocation()
  const user = useSelector((state) => state.auth)
  const mobileNavRef = useRef(null)

  // Keep the active tab visible in the scrollable mobile tab bar.
  useEffect(() => {
    const nav = mobileNavRef.current
    const active = nav?.querySelector("[aria-current=page]")
    if (!nav || !active) return
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2
  }, [location.pathname])

  const isActive = (path) => {
    return location.pathname === path
  }

  const menuItems = [
    {
      name: "Dashboard",
      icon: <BarChart3 size={20} />,
      path: "/organizer/dashboard",
    },
    {
      name: "My Profile",
      icon: <User size={20} />,
      path: "/organizer/profile",
    },
    {
      name: "Events",
      icon: <Briefcase size={20} />,
      path: "/organizer/events",
    },
    {
      name: "Bookings",
      icon: <Calendar size={20} />,
      path: "/organizer/bookings",
    },
    {
      name: "Wallet",
      icon: <Wallet size={20} />,
      path: "/organizer/wallet",
    },
    {
      name: "Settings",
      icon: <Settings size={20} />,
      path: "/organizer/settings",
    }
  ]

  return (
    <>
    {/* Mobile: horizontal tab bar */}
    <nav ref={mobileNavRef} className="relative md:hidden bg-white border-b border-gray-200 w-full overflow-x-auto dark:bg-[#0f0f11] dark:border-white/10">
      <ul className="flex min-w-max px-2">
        {menuItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.path}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 ${
                isActive(item.path) ? "border-sky-500 text-sky-600 font-medium dark:text-sky-400" : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {item.icon}
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>

    <div className="hidden md:flex w-64 shrink-0 bg-white min-h-screen p-5 flex-col border-r border-gray-200 dark:bg-[#0f0f11] dark:border-white/10">
      {/* Profile Avatar */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold mb-4 overflow-hidden ring-2 ring-sky-500 ring-offset-4 ring-offset-white dark:ring-offset-[#0f0f11]">
          <img 
            src={user.profile_image || defaultUser} 
            alt={user?.userName || "Profile"} 
            className="w-full h-full object-cover"
            onError={e => {
              e.target.onerror = null;
              e.target.src = defaultUser;
            }}
          />
        </div>
        <h2 className="text-lg font-semibold text-center text-gray-900 dark:text-white">{user?.userName || "Organizer"}</h2>
        <span className="mt-1.5 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">Organizer</span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive(item.path) ? "relative bg-sky-500/10 text-sky-600 font-medium dark:bg-sky-500/15 dark:text-sky-400 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-sky-500" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    </>
  )
}

export default OrganizerSidebar