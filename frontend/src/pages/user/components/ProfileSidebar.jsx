import { useEffect, useRef } from "react"
import { Link, useLocation } from "react-router-dom"
import { User, BookOpen, Wallet, MessageSquare, Settings } from "lucide-react"
import { useSelector } from "react-redux"
import defaultUser from "../../../assets/images/default-user.png"


const ProfileSidebar = () => {
  const userData = useSelector((state) => state.auth)
  const location = useLocation()
  const mobileNavRef = useRef(null)

  // Keep the active tab visible in the scrollable mobile tab bar.
  useEffect(() => {
    const nav = mobileNavRef.current
    const active = nav?.querySelector("[aria-current=page]")
    if (!nav || !active) return
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2
  }, [location.pathname])

  const navItems = [
    { name: "Profile", path: "/profile", icon: <User className="h-5 w-5" /> },
    { name: "Bookings", path: "/bookings", icon: <BookOpen className="h-5 w-5" /> },
    { name: "Wallet", path: "/wallet", icon: <Wallet className="h-5 w-5" /> },
    { name: "Messages", path: "/messages", icon: <MessageSquare className="h-5 w-5" /> },
    { name: "Settings", path: "/settings", icon: <Settings className="h-5 w-5" /> },
  ]

  return (
    <>
    {/* Mobile: horizontal tab bar */}
    <nav ref={mobileNavRef} className="relative md:hidden bg-white border-b border-gray-200 w-full overflow-x-auto dark:bg-[#0f0f11] dark:border-white/10">
      <ul className="flex min-w-max px-2">
        {navItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.path}
              aria-current={location.pathname === item.path ? "page" : undefined}
              className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 ${
                location.pathname === item.path
                  ? "border-sky-500 text-sky-600 font-medium dark:text-sky-400"
                  : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {item.icon}
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>

    <div className="hidden md:flex w-64 shrink-0 bg-white border-r border-gray-200 flex-col min-h-screen dark:bg-[#0f0f11] dark:border-white/10">
      {/* User Info */}
      <div className="p-6 border-b border-gray-200 dark:border-white/10">
        <div className="flex items-center">
          <img
            src={userData.profile_image || defaultUser}
            alt={userData.userName}
            className="w-12 h-12 rounded-full object-cover ring-2 ring-sky-500/60"
            onError={e => {
              e.target.onerror = null;
              e.target.src = defaultUser;
            }}
          />
          <div className="ml-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">{userData?.userName}</h3>
            <p className="text-sm text-gray-500">
              {userData?.userRole === "organizer" ? "Event Organizer" : "Event Enthusiast"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? "relative bg-sky-500/10 text-sky-600 font-medium dark:bg-sky-500/15 dark:text-sky-400 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-sky-500"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
                }`}
              >
                {item.icon}
                <span className="ml-3">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    </>
  )
}

export default ProfileSidebar