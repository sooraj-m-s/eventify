import { Route, Routes } from "react-router-dom"
import Footer from "@/components/Footer"
import Header from "@/components/Header"
import { OrganizerProtectedRoute } from "@/components/ProtectedRoute"
import OrganizerEventManagement from "@/pages/organizer/OrganizerEventManagement"
import OrganizerProfile from "@/pages/organizer/OrganizerProfile"
import OrganizerBookings from "@/pages/organizer/OrganizerBookings"
import NotFound from "@/pages/NotFound"
import OrganizerWallet from "@/pages/organizer/OrganizerWallet"
import OrganizerDashboard from "@/pages/organizer/OrganizerDashboard"
import OrganizerSidebar from "@/pages/organizer/components/OrganizerSidebar"
import Settings from "@/pages/user/Settings"
import ChatbotWidget from "@/components/chatbot/ChatbotWidget"


const OrganizerRoutes = () => {
    return (
        <>
            <Header />
            <div className='pt-16'>
                <Routes>
                    <Route path="dashboard" element={<OrganizerProtectedRoute><OrganizerDashboard /></OrganizerProtectedRoute>} /> 
                    <Route path="profile" element={<OrganizerProtectedRoute><OrganizerProfile /></OrganizerProtectedRoute>} />
                    <Route path="events" element={<OrganizerProtectedRoute><OrganizerEventManagement /></OrganizerProtectedRoute>} />
                    <Route path="bookings" element={<OrganizerProtectedRoute><OrganizerBookings /></OrganizerProtectedRoute>} />
                    <Route path="wallet" element={<OrganizerProtectedRoute><OrganizerWallet /></OrganizerProtectedRoute>} />
                    <Route path="settings" element={<OrganizerProtectedRoute><Settings Sidebar={OrganizerSidebar} /></OrganizerProtectedRoute>} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </div>
            <Footer />
            <ChatbotWidget />

        </>
    )
}

export default OrganizerRoutes