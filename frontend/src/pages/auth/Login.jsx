import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { toast } from "@/utils/toast"
import { Eye, EyeOff } from "lucide-react"
import { useDispatch } from "react-redux"
import { setUser } from "../../store/slices/authSlice"
import AuthLayout from "@/components/AuthLayout"
import image from "../../assets/login/img-1.jpeg"
import CustomGoogleButton from "../../components/CustomGoogleButton"
import { loginUser } from "@/api/user"
import Spinner from "@/components/ui/Spinner"


const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      })
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const validateForm = () => {
    let isValid = true
    const newErrors = {}

    // Email validation
    if (!formData.email.trim()) {
      toast.error("Email is required")
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error("Email address is invalid")
      isValid = false
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required"
      toast.error("Password is required")
      isValid = false
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
      toast.error("Password must be at least 8 characters")
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const response = await loginUser(formData)
      dispatch(setUser({
        id: response.data.user_id,
        name: response.data.full_name,
        email: response.data.email,
        profile_image: response.data.profile_image,
        role: response.data.role
      }))
      toast.login("Welcome back! Redirecting to home…")
      navigate("/")
    } catch (error) {
      if (error.response?.data?.detail?.detail) {
        toast.error(error.response.data.detail.detail)
      } else {
        toast.error("Login failed")
      }
      console.error("Error:", error.response)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout image={image} title="Welcome Back" subtitle="Sign in to continue to your account">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                type="text"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full p-3 border rounded-xl border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full p-3 border rounded-xl border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 pr-10"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-500" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-500" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center"></div>
              <div className="text-sm">
                <Link to="/forgot_password" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-xl text-white font-semibold ${
                loading ? "bg-sky-500/60 cursor-not-allowed" : "bg-sky-500 hover:bg-sky-400 shadow-[0_0_24px_rgba(14,165,233,0.35)]"
              } transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            >
              {loading ? <span className="inline-flex items-center justify-center gap-2"><Spinner size="sm" />Logging in…</span> : "Sign in"}
            </button>

            <div className="text-center mt-4">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign up
                </Link>
              </p>
            </div>
            <CustomGoogleButton />
          </form>
    </AuthLayout>
  )
}

export default Login