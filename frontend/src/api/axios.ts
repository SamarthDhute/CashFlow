import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a response interceptor to normalize errors
api.interceptors.response.use(
  response => response,
  error => {
    // Transform error to a consistent shape
    const message = error.response?.data?.message || error.message || 'Unexpected error';
    return Promise.reject({
      status: error.response?.status,
      message,
    });
  }
);

export default api;
