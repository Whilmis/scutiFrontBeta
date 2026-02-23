import client from '../api/client';

export interface UpdateProfilePayload {
    headline?: string;
    bio?: string;
    yearsOfExp?: number;
    websiteUrl?: string; // URL can be empty string
    exchangeModes?: string[];
}

export interface SkillPayload {
    skillId?: string; // If selecting existing skill
    name?: string;    // If creating new skill
    category?: 'PROGRAMMING' | 'DESIGN' | 'DATA_SCIENCE' | 'MARKETING' | 'BUSINESS' | 'WELLNESS' | 'TECHNOLOGY' | 'LANGUAGE' | 'OTHER';
    level: number;    // 1 to 5
    intention: 'TEACH' | 'LEARN' | null;
}

export const userService = {
    updateProfile: async (data: UpdateProfilePayload) => {
        const response = await client.patch('/users/onboarding/profile', data);
        return response.data;
    },
    addSkills: async (skills: SkillPayload[]) => {
        const response = await client.post('/users/onboarding/skills', { skills });
        return response.data;
    },
    updateAvatar: async (file: File) => {
        const formData = new FormData();
        formData.append('avatar', file);
        const response = await client.patch('/users/profile/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getProfile: async () => {
        const response = await client.get('/users/me');
        return response.data;
    },

    getUser: async (userId: string) => {
        const response = await client.get(`/users/${userId}`);
        return response.data;
    },

    // --- Social ---
    followUser: async (userId: string) => {
        const response = await client.post(`/users/${userId}/follow`);
        return response.data;
    },
    unfollowUser: async (userId: string) => {
        const response = await client.delete(`/users/${userId}/follow`);
        return response.data;
    },
    getNetwork: async (userId: string) => {
        const response = await client.get(`/users/${userId}/network`);
        return response.data;
    },
    getActivity: async (userId: string) => {
        const response = await client.get(`/users/${userId}/activity`);
        return response.data;
    }
};
