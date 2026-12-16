import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react'
import { toast } from "@/utils/toast"
import { useDispatch } from "react-redux"
import { setUser } from "../../store/slices/authSlice"
import { adminLogin } from "@/api/admin"
import Spinner from "@/components/ui/Spinner"


const AdminLogin = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await adminLogin(email, password);
      dispatch(setUser({
        id: response.data.user_id,
        name: response.data.full_name,
        profile_image: response.data.profile_image,
        email: response.data.email,
        role: response.data.role
      }))
      toast.login("Welcome back! Redirecting to the admin dashboard…")
      navigate("/admin/dashboard")
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your credentials.")
    } finally {
      setLoading(false)
    }
  }
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16 dark:bg-[#0a0a0b]">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#141416]">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-500 text-white shadow-[0_0_24px_rgba(14,165,233,0.45)]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Log in to Admin panel</h1>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Restricted area for Eventify administrators</p>
          </div>

          {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl border border-gray-300 bg-white py-3 px-3.5 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-gray-300 bg-white py-3 px-3.5 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 pr-11"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-500 text-white font-semibold py-3 rounded-xl hover:bg-sky-400 shadow-[0_0_24px_rgba(14,165,233,0.35)] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-70"
            >
              {loading ? <span className="inline-flex items-center justify-center gap-2"><Spinner size="sm" />Logging in…</span> : "Login"}
            </button>
          </form>

          <div className="mt-6 border-t border-gray-200 pt-5 text-center dark:border-white/10">
            <p className="text-sm text-gray-500 dark:text-gray-400">Not an administrator?</p>
            <Link
              to="/login"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:border-sky-500 hover:text-sky-600 dark:border-white/15 dark:text-gray-200 dark:hover:border-sky-500 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Go to User Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin