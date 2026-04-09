import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: '/api', // Proxied to backend via Vite
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optionally add interceptors for auth tokens
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
