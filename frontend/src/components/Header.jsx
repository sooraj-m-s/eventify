import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from "react"
import { toast } from "sonner";
import axiosInstance from '../utils/axiosInstance';
import NotificationBell from './NotificationBell';
import defaultUser from '../assets/images/default-user.png'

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
  const { userId, userName, userEmail, profile_image } = useSelector((state) => state.auth);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/users/logout/");
      dispatch(logout());
      toast.success("Logged out successfully");
      navigate('/');
    } catch (error) {
      console.error("Error during logout:", error);
      dispatch(logout());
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

  return (
    <header className="bg-black text-white px-3 py-4 sm:p-4 fixed top-0 left-0 right-0 z-50 shadow-md">
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
          <Link to="/" className="text-xl font-bold">Eventify</Link>
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
        <nav className={`md:flex md:space-x-6 ${isMenuOpen ? 'block' : 'hidden'} md:block absolute md:static top-16 left-0 right-0 bg-black md:bg-transparent z-40`}>
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setIsMenuOpen(false)}
              className="block py-2 px-4 md:inline-block md:p-0 hover:text-gray-300"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
          <NotificationBell />
          {userId ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center focus:outline-none"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <div className="relative w-10 h-10 overflow-hidden bg-gray-200 rounded-full cursor-pointer group">
                  <img
                    src={profile_image || defaultUser}
                    alt={userName}
                    className="w-full h-full object-cover"
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = defaultUser;
                    }}
                  />
                </div>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-1 z-50 text-gray-800">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium">{userName}</p>
                    <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      navigate("/settings");
                      setDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => {
                      navigate("/new-team");
                      setDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    About
                  </button>
                  <div className="border-t border-gray-100 my-1"></div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setDropdownOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={() => navigate("/login")}
                className="bg-transparent border border-white text-white px-2.5 py-1.5 text-sm sm:text-base sm:px-4 sm:py-2 rounded-md whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-300"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="bg-white text-black px-2.5 py-1.5 text-sm sm:text-base sm:px-4 sm:py-2 rounded-md whitespace-nowrap hover:bg-gray-200 transition-colors duration-300 font-medium"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;