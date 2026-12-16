import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from '@/utils/toast';
import PageLoader from '@/components/ui/PageLoader';


const UserProtectedRoute = ({ children }) => {
  const { userRole, loading } = useSelector((state) => state.auth)
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen"><PageLoader title="Loading Eventify…" /></div>;
  }
  if (!userRole) {
    if (location.pathname !== '/') {
      toast.error("You're not authorized to access this page. Please login.");
      return <Navigate to="/unauthorized" replace />
    }
  }

  return children
};


const OrganizerProtectedRoute = ({ children }) => {
  const { userRole, loading } = useSelector((state) => state.auth)
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen"><PageLoader title="Loading Eventify…" /></div>;
  }
  if (userRole !== 'organizer') {
    if (location.pathname !== '/') {
      toast.error("You're not authorized to access this page. Organizer privileges required.")
      return <Navigate to="/unauthorized" replace />
    }
  }

  return children
};


const AdminProtectedRoute = ({ children }) => {
  const { userRole, loading } = useSelector((state) => state.auth)
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen"><PageLoader title="Loading Eventify…" /></div>;
  }
  if (userRole !== 'admin') {
    if (location.pathname !== '/') {
      toast.error("You're not authorized to access this page. Admin privileges required.")
      return <Navigate to="/unauthorized" replace />
    }
  }

  return children
};

export { UserProtectedRoute, OrganizerProtectedRoute, AdminProtectedRoute };