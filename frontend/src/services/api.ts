import axios from 'axios';
import { systemLog } from '../utils/logger';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  systemLog(`[HTTP] => ${config.method?.toUpperCase()} ${config.url}`, 'system', 'info');
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    const isRegisterRequest = error.config?.url?.includes('/auth/register');

    if (error.response?.status) {
      systemLog(`[HTTP] <= ERROR ${error.response.status} on ${error.config?.url}`, 'system', 'error');
    }

    if (error.response?.status === 401 && !isLoginRequest && !isRegisterRequest) {
      console.warn('Session expired or unauthorized. Cleaning up...');
      
      // Clear token and redirect to login
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
