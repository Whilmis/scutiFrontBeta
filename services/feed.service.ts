import client from '../api/client';
import { FeedPost } from '../types';

export const FeedService = {
    getFeed: async (type: 'global' | 'following' = 'global', filters?: any): Promise<FeedPost[]> => {
        const response = await client.get('/feed', { params: { type, ...filters } });
        return response.data;
    },

    createPost: async (data: { content: string; mediaUrl?: string; type?: 'TEXT' | 'IMAGE' | 'VIDEO' }): Promise<FeedPost> => {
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
