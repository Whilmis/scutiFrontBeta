import client from '../api/client';

export interface Skill {
    id: string;
    name: string;
    categoryId: string;
    // UI specific fields (not from API, but populated locally)
    level?: number;
    intention?: 'learn' | 'teach' | null;
}

export interface Category {
    id: string;
    title: string;
    icon: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    skills: Skill[];
}

export const CategoryService = {
    getAll: async (query?: string) => {
        const params = query ? { q: query } : {};
        const response = await client.get<Category[]>('/categories', { params });
        return response.data;
    },
    create: async (data: Partial<Category>) => {
        const response = await client.post<Category>('/categories', data);
        return response.data;
    }
};

export const SkillService = {
    search: async (query: string) => {
        const response = await client.get<Skill[]>('/skills', { params: { q: query } });
        return response.data;
    },
    create: async (data: { name: string; categoryId: string }) => {
        const response = await client.post<Skill>('/skills', data);
        return response.data;
    }
};
