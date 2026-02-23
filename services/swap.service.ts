import client from '../api/client';
import { SwapRequest } from '../types';

export const SwapService = {
    /**
     * Propose a new swap between a course you own and a course you want.
     */
    createSwap: async (data: {
        receiverId: string;
        offeredCourseId: string;
        requestedCourseId: string;
        message?: string;
    }): Promise<SwapRequest> => {
        const response = await client.post('/swaps', data);
        return response.data;
    },

    /**
     * Get all swaps (Inbox & Sent)
     */
    getSwaps: async (): Promise<SwapRequest[]> => {
        const response = await client.get('/swaps');
        return response.data;
    },

    /**
     * Accept a swap request (Only works if currentUser is receiver)
     */
    acceptSwap: async (swapId: string): Promise<SwapRequest> => {
        const response = await client.patch(`/swaps/${swapId}/accept`);
        return response.data;
    },

    /**
     * Reject a received swap request, or Cancel a sent swap request.
     */
    rejectSwap: async (swapId: string): Promise<SwapRequest> => {
        const response = await client.patch(`/swaps/${swapId}/reject`);
        return response.data;
    },
};
