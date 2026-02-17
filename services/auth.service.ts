import client from '../api/client';

export const authService = {
    register: async (email: string, password: string, fullName: string) => {
        const response = await client.post('/auth/register', { email, password, fullName });
        return response.data;
    },
    login: async (email: string, password: string) => {
        const response = await client.post('/auth/login', { email, password });
        console.log("Auth Service Login Response:", response.data);
        return response.data;
    },
    getMe: async () => {
        const response = await client.get('/auth/me');
        return response.data;
    },
};
