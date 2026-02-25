import client from '../api/client';

export interface AIMessage {
    role: 'user' | 'assistant';
    content: string;
}

export const AIService = {
    getGreeting: async (): Promise<{ reply: string }> => {
        const response = await client.get('/ai/greeting');
        return response.data;
    },

    chat: async (messages: AIMessage[]): Promise<{ role: string, reply: string }> => {
        const response = await client.post('/ai/chat', { messages });
        return response.data;
    }
};
