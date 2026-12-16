import axios from 'axios';
import store from '../store/store';
import { logout } from '../store/slices/authSlice';
import { toast } from '@/utils/toast';


const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];

// Function to process the failed requests queue
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const detail = error?.response?.data?.detail;

    // Handle 429 Throttle Error
    if (status === 429) {
      const waitTime = detail?.match(/available in (\d+) seconds/)?.[1];
      const waitMessage = waitTime
        ? `Please wait ${Math.ceil(waitTime / 60)} minute${waitTime >= 120 ? 's' : ''} and try again.`
        : 'Please wait a bit and try again.';
      toast.error(`You're making too many requests! ${waitMessage}`);
      return Promise.reject(error);
    }

    // Skip token refresh for auth endpoints
    const authEndpoints = ['/users/login/', '/users/register/', '/users/refresh-token/'];
    if (authEndpoints.some(endpoint => originalRequest.url.includes(endpoint))) {
      return Promise.reject(error);
    }

    // Existing 401/403 Handling
    if (status === 401 || status === 403) {
      if (detail === "User is blocked.") {
        toast.error("Your account has been blocked.");
        store.dispatch(logout());
      } else if (detail === "Token has been blacklisted.") {
        toast.warning("Session expired. Please log in again.");
        store.dispatch(logout());
      } else if (detail === "Authentication credentials were not provided.") {
        toast.warning("Something went wrong. Please log in again.");
        store.dispatch(logout());
      }
    }
    
    if (
      (originalRequest.url === "/users/refresh-token/" && (error.response?.status === 401 || error.response?.status === 403)) || originalRequest._retry
    ) {
      return Promise.reject(error)
    }
    if (error.response?.status !== 401 && error.response?.status !== 403) {
      return Promise.reject(error)
    }
    originalRequest._retry = true;
    
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(() => {
          return axiosInstance(originalRequest);
        })
        .catch(err => {
          return Promise.reject(err);
        });
    }
    isRefreshing = true;

    // Attempt to refresh token
    try {
      await axiosInstance.post('/users/refresh-token/');
      processQueue(null);
      isRefreshing = false;
      
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      isRefreshing = false;
      store.dispatch(logout());
      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;