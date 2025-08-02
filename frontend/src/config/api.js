// API configuration for the frontend
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_LOGIN: `${API_BASE_URL}/api/auth/login`,
  AUTH_REGISTER: `${API_BASE_URL}/api/auth/register`,
  AUTH_ME: `${API_BASE_URL}/api/auth/me`,
  
  // Papers endpoints
  PAPERS: `${API_BASE_URL}/api/papers`,
  PAPERS_STATS: `${API_BASE_URL}/api/papers/stats`,
  
  // Upload endpoints
  UPLOAD_PAPER: `${API_BASE_URL}/api/upload/paper`,
  
  // Search endpoints
  SEARCH: `${API_BASE_URL}/api/search`,
  SEARCH_SEMANTIC: `${API_BASE_URL}/api/search/semantic`,
  
  // Citations endpoints
  CITATIONS: `${API_BASE_URL}/api/citations`,
  
  // Analytics endpoints
  ANALYTICS: `${API_BASE_URL}/api/analytics`,
};

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if unauthorized
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export { apiClient };
export default API_BASE_URL;
