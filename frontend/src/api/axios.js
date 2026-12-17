import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
    withCredentials: true,

    headers: {
        'Content-Type': 'application/json'
    }
});

API.interceptors.response.use(
    (response) => response,

    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.startsWith('/auth/')
        ) {
            window.dispatchEvent(
                new Event('devgear:session-expired')
            );
        }

        return Promise.reject(error);
    }
);

export default API;
