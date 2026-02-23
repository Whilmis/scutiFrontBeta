import client from '../api/client';
import { Conversation, Message } from '../types';

export const ChatService = {
    getConversations: async (): Promise<Conversation[]> => {
        const response = await client.get('/chat');
        return response.data;
    },

    startConversation: async (recipientId: string, courseId?: string): Promise<Conversation> => {
        const response = await client.post('/chat', { recipientId, courseId });
        return response.data;
    },

    getMessages: async (conversationId: string): Promise<Message[]> => {
        const response = await client.get(`/chat/${conversationId}/messages`);
        return response.data;
    },

    uploadImage: async (file: File): Promise<{ imageUrl: string }> => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await client.post('/chat/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    sendMessage: async (conversationId: string, content?: string, imageUrl?: string): Promise<Message> => {
        const payload: any = {};
        if (content) payload.content = content;
        if (imageUrl) payload.imageUrl = imageUrl;
        const response = await client.post(`/chat/${conversationId}/messages`, payload);
        return response.data;
    },

    markAsRead: async (conversationId: string): Promise<{ message: string }> => {
        const response = await client.patch(`/chat/${conversationId}/read`);
        return response.data;
    }
};
