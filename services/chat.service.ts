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

    sendMessage: async (conversationId: string, content: string): Promise<Message> => {
        const response = await client.post(`/chat/${conversationId}/messages`, { content });
        return response.data;
    }
};
