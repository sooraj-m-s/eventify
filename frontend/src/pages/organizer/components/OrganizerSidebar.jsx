import { Link, useLocation } from "react-router-dom"
import { User, Briefcase, Calendar, Wallet, BarChart3 } from "lucide-react"
import { useSelector } from "react-redux"
import defaultUser from "../../../assets/images/default-user.png"


const OrganizerSidebar = () => {
  const location = useLocation()
  const user = useSelector((state) => state.auth)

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
    }
  ]

  return (
    <>
    {/* Mobile: horizontal tab bar */}
    <nav className="md:hidden bg-white border-b border-gray-200 w-full overflow-x-auto">
      <ul className="flex min-w-max px-2">
        {menuItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.path}
              className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 ${
                isActive(item.path) ? "border-black text-black font-medium" : "border-transparent text-gray-600"
              }`}
            >
              {item.icon}
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>

    <div className="hidden md:flex w-64 shrink-0 bg-white min-h-screen p-6 flex-col border-r border-gray-200">
      {/* Profile Avatar */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold mb-4 overflow-hidden">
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
        <h2 className="text-lg font-semibold text-center">{user?.userName || "Organizer"}</h2>
        <p>Organizer</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive(item.path) ? "bg-gray-100 font-medium" : "text-gray-700 hover:bg-gray-50 hover:text-black"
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