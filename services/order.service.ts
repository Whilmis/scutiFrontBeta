import client from '../api/client';
import { Order, PaymentMethod } from '../types';

export const OrderService = {
    // Create a new order (Buy Course)
    // Create a new order (Buy Course)
    createOrder: async (data: {
        courseId: string;
        method: PaymentMethod;
        proof?: File; // For TRANSFER
    }): Promise<Order> => {
        const formData = new FormData();
        formData.append('courseId', data.courseId);
        formData.append('method', data.method);
        if (data.proof) {
            formData.append('proof', data.proof);
        }

        const response = await client.post('/orders', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Approve an order (Creator only)
    approveOrder: async (orderId: string): Promise<Order> => {
        const response = await client.patch(`/orders/${orderId}/approve`);
        return response.data;
    },

    // Get current user's orders (Student History)
    getMyOrders: async (): Promise<Order[]> => {
        const response = await client.get('/orders/my-orders');
        return response.data;
    },

    // Get orders for a specific course (Creator Dashboard)
    getCourseOrders: async (courseId: string): Promise<Order[]> => {
        const response = await client.get(`/orders/course/${courseId}`);
        return response.data;
    }
};
