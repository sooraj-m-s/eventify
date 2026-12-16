import { useState } from "react"
import { GoogleLogin } from "@react-oauth/google"
import { toast } from "@/utils/toast"
import { useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { setUser } from "../store/slices/authSlice"
import axiosInstance from "../utils/axiosInstance"
import PageLoader from "@/components/ui/PageLoader"


const CustomGoogleButton = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [verifying, setVerifying] = useState(false)

  const handleGoogleResponse = async (tokenResponse) => {
    if (verifying) return
    setVerifying(true)
    try {
      const response = await axiosInstance.post("/users/auth/google/", {
        id_token: tokenResponse.credential,
      })

      if (response.data.status === "exists") {
        dispatch(setUser({
                id: response.data.user_id,
                name: response.data.full_name,
                email: response.data.email,
                profile_image: response.data.profile_image,
                role: response.data.role
              }))
        toast.login()
        setTimeout(() => navigate("/"), 2000)
      } else if (response.data.status === "new") {
        toast.success("New user registered! Redirecting to complete registration...")
        setTimeout(() => navigate("/register/complete", { state: response.data.user_data }), 2000)
      }
    } catch (error) {
      console.error("Google auth error:", error)
      toast.error(error?.response?.data?.detail || "Google authentication failed")
    } finally {
      setVerifying(false)
    }
  }

  return (
    <>
      <GoogleLogin
        onSuccess={handleGoogleResponse}
        onError={() => toast.error('Google login failed')}
        useOneTap={false}
      />
      {verifying && <PageLoader fullScreen title="Signing you in…" subtitle="Verifying your Google account, please wait…" />}
    </>
  )
}

export default CustomGoogleButton