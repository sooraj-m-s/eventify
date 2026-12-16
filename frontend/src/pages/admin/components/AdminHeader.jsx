import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "@/utils/toast";
import { logout } from "../../../store/slices/authSlice";
import axiosInstance from "../../../utils/axiosInstance";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";


const AdminHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate()
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  const menuRef = useRef(null);

  // Ignore repeat clicks while the logout request is in flight.
  const loggingOutRef = useRef(false);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [isMenuOpen]);

  const handleLogout = async () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    try {
      await axiosInstance.post("/users/logout/")
      dispatch(logout());
      toast.logout();
      navigate('/')
    }  catch (error) {
      console.error("Error during logout:", error)
      dispatch(logout())
      navigate('/')
    } finally {
      loggingOutRef.current = false;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-gray-200 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0a0a0b]/90">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/admin/dashboard" aria-label="Eventify admin home">
          <BrandLogo label="EVENTIFY" tag="Admin" labelClassName="text-lg tracking-widest sm:text-xl" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {isAuthenticated && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white p-1 pr-2 transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                aria-label="Admin menu"
                aria-expanded={isMenuOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform dark:text-gray-400 ${isMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl dark:border-white/10 dark:bg-[#141416]">
                  <div className="border-b border-gray-100 px-4 py-2.5 dark:border-white/10">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Administrator</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Eventify control panel</p>
                  </div>
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
