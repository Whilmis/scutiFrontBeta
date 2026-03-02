import axios from 'axios';

const API_URL = 'http://localhost:3000';

const client = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
client.interceptors.request.use(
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

// Response interceptor to handle 401 (Optional: Auto-logout)
client.interceptors.response.use(
    (response) => {
        // console.log("API Response:", response.config.url, response.status);
        return response;
    },
    (error) => {
        if (error.response) {
            console.error(`API Error on ${error.config?.url}:`, error.response.status, error.response.data);
            if (error.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user_data');
                window.location.href = '/#/login';
            }
        } else {
            console.error("Network or Setup API Error:", error.message);
        }
        return Promise.reject(error);
    }
);

export default client;
