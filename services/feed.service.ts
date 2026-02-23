import client from '../api/client';
import { Post } from '../types';

export const FeedService = {
    getFeed: async (type: 'global' | 'following' = 'global', filters?: any): Promise<Post[]> => {
        const response = await client.get('/feed', { params: { type, ...filters } });
        return response.data;
    },

    createPost: async (data: any): Promise<Post> => {
        // If data is already FormData, send it directly
        if (data instanceof FormData) {
            const response = await client.post('/feed', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        }

        // Otherwise send as JSON (legacy support or text-only)
        const response = await client.post('/feed', data);
        return response.data;
    },

    likePost: async (postId: string) => {
        const response = await client.post(`/feed/${postId}/like`);
        return response.data;
    },

    unlikePost: async (postId: string) => {
        const response = await client.delete(`/feed/${postId}/like`);
        return response.data;
    },

    commentPost: async (postId: string, content: string) => {
        const response = await client.post(`/feed/${postId}/comments`, { content });
        return response.data;
    }
};
