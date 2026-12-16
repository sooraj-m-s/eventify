import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from "react"
import { toast } from "@/utils/toast";
import axiosInstance from '../utils/axiosInstance';
import NotificationBell from './NotificationBell';
import defaultUser from '../assets/images/default-user.png'
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { Menu, X, User, Ticket, Settings, Info, LogOut } from "lucide-react";
import SpreadPanel from "./ui/SpreadPanel";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/organizers", label: "Organizers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact Us" },
];


const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userId, userName, userEmail, profile_image, userRole } = useSelector((state) => state.auth);
  const roleLabel = userRole === "organizer" ? "Organizer" : userRole === "admin" ? "Admin" : "Attendee";
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const avatarBtnRef = useRef(null);
  const location = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Ignore repeat clicks while the logout request is in flight.
  const loggingOutRef = useRef(false);

  const handleLogout = async () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    try {
      await axiosInstance.post("/users/logout/");
      dispatch(logout());
      toast.logout();
      navigate('/');
    } catch (error) {
      console.error("Error during logout:", error);
      dispatch(logout());
    } finally {
      loggingOutRef.current = false;
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const navClass = ({ isActive }) =>
    `relative px-1 py-2 text-[15px] transition-colors ${
      isActive
        ? "text-gray-900 dark:text-white font-medium after:absolute after:left-0 after:right-0 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-sky-500 before:absolute before:left-1/2 before:-translate-x-1/2 before:-bottom-[7px] before:h-1 before:w-1 before:rounded-full before:bg-sky-500"
        : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-gray-200 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0a0a0b]/90">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <Link to="/" className="shrink-0" aria-label="Eventify home">
          <BrandLogo labelClassName="hidden min-[360px]:inline text-xl tracking-tight" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === "/"} className={navClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <NotificationBell />
          <ThemeToggle />
          {userId ? (
            <div className="relative" ref={dropdownRef}>
              <button
                ref={avatarBtnRef}
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-label="Account menu"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-full bg-gray-200 ring-2 ring-white dark:ring-white/10">
                  <img
                    src={profile_image || defaultUser}
                    alt={userName}
                    className="h-full w-full object-cover"
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = defaultUser;
                    }}
                  />
                </div>
              </button>
              <SpreadPanel
                  open={dropdownOpen}
                  originRef={avatarBtnRef}
                  className="absolute right-0 z-50 mt-2 w-[min(18.5rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-800 shadow-2xl dark:border-white/10 dark:bg-[#141416] dark:text-gray-100"
                >
                  <div className="flex items-start gap-3 border-b border-gray-100 px-4 py-4 dark:border-white/10">
                    <img
                      src={profile_image || defaultUser}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-gray-100 dark:ring-white/10"
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = defaultUser;
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-gray-900 dark:text-white">{userName || getInitials(userName)}</p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">{userEmail}</p>
                      <span className="mt-2 inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-white/10 dark:text-gray-300">
                        {roleLabel}
                      </span>
                    </div>
                  </div>
                  <div className="py-2">
                    {[
                      ["Profile", "/profile", User],
                      ["My Bookings / Wallet", "/bookings", Ticket],
                      ["Settings", userRole === "organizer" ? "/organizer/settings" : "/settings", Settings],
                      ["About", "/about", Info],
                    ].map(([label, path, Icon]) => (
                      <button
                        key={path}
                        onClick={() => {
                          navigate(path);
                          setDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" strokeWidth={1.75} />
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 p-2 dark:border-white/10">
                    <button
                      onClick={() => {
                        handleLogout();
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 text-left text-[15px] text-red-600 transition-colors hover:bg-red-100 dark:bg-white/5 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                      Log out
                    </button>
                  </div>
              </SpreadPanel>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => navigate("/login")}
                className="whitespace-nowrap rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/5"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="whitespace-nowrap rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white shadow-[0_0_18px_rgba(14,165,233,0.35)] transition-colors hover:bg-sky-400"
              >
                Sign Up
              </button>
            </div>
          )}
          <button
            className="md:hidden rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <nav className="md:hidden border-b border-gray-200 bg-white px-3 pb-4 pt-2 shadow-lg dark:border-white/10 dark:bg-[#0a0a0b]">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-[15px] ${
                  isActive
                    ? "bg-sky-50 font-medium text-sky-600 dark:bg-sky-500/10 dark:text-sky-400"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          {!userId && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
              <button
                onClick={() => navigate("/login")}
                className="rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-900 dark:border-white/15 dark:bg-transparent dark:text-white"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="rounded-lg bg-sky-500 py-2.5 text-sm font-medium text-white hover:bg-sky-400"
              >
                Sign Up
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;