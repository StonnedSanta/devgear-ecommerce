import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

API.interceptors.response.use(response => response, error => {
    const sent = error.config?.headers?.Authorization;
    const current = localStorage.getItem('token');
    if (error.response?.status === 401 && current && sent === `Bearer ${current}` && !error.config?.url?.startsWith('/auth/')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('devgear:session-expired'));
    }
    return Promise.reject(error);
});

export default API;