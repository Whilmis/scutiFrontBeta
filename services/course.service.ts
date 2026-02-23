import client from '../api/client';

export enum CourseFormat {
    SELF_PACED = 'SELF_PACED',
    LIVE = 'LIVE',
    IN_PERSON = 'IN_PERSON',
    HYBRID = 'HYBRID'
}

export const CourseService = {
    // --- Step 1: Info ---
    createDraft: async (data: {
        title: string;
        categoryId: string; // UUID
        skillId: string;    // UUID
        level: string;
        type?: CourseFormat;
        description?: string;
        learningOutcomes?: string[];
    }) => {
        // POST /courses
        const response = await client.post('/courses', data);
        return response.data; // Returns created Course object with ID
    },

    updateCourse: async (courseId: string, data: Partial<any>) => {
        // PATCH /courses/:id
        const response = await client.patch(`/courses/${courseId}`, data);
        return response.data;
    },

    // --- Step 2: Curriculum ---
    addSection: async (courseId: string, title: string, order: number) => {
        // POST /courses/:id/sections
        const response = await client.post(`/courses/${courseId}/sections`, { title, order });
        return response.data;
    },

    addLesson: async (sectionId: string, data: {
        title: string;
        order: number;
        type?: 'VIDEO' | 'LIVE' | 'WORKSHOP' | 'TEXT';
        videoUrl?: string;
        duration?: number;
        summary?: string;
        startDate?: string;
        meetingUrl?: string;
        address?: string;
        latitude?: number;
        longitude?: number;
        isPublished?: boolean;
        keyPoints?: string[];
    }) => {
        // POST /courses/sections/:id/lessons
        const response = await client.post(`/courses/sections/${sectionId}/lessons`, data);
        return response.data;
    },

    uploadVideo: async (lessonId: string, file: File) => {
        // PATCH /courses/lessons/:id/video
        const formData = new FormData();
        formData.append('video', file);
        const response = await client.patch(`/courses/lessons/${lessonId}/video`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    uploadMaterial: async (lessonId: string, file: File) => {
        // POST /courses/lessons/:id/materials
        const formData = new FormData();
        formData.append('material', file);
        const response = await client.post(`/courses/lessons/${lessonId}/materials`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    deleteSection: async (sectionId: string) => {
        // DELETE /courses/sections/:id
        const response = await client.delete(`/courses/sections/${sectionId}`);
        return response.data;
    },

    deleteLesson: async (lessonId: string) => {
        // DELETE /courses/lessons/:id
        const response = await client.delete(`/courses/lessons/${lessonId}`);
        return response.data;
    },

    getLesson: async (lessonId: string) => {
        const response = await client.get(`/courses/lessons/${lessonId}`);
        return response.data;
    },

    updateLesson: async (lessonId: string, data: Partial<any>) => {
        // PATCH /courses/lessons/:id
        const response = await client.patch(`/courses/lessons/${lessonId}`, data);
        return response.data;
    },

    uploadCover: async (courseId: string, file: File) => {
        // PATCH /courses/:id/cover
        const formData = new FormData();
        formData.append('cover', file);
        const response = await client.patch(`/courses/${courseId}/cover`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // --- Step 3: Logistics ---
    updateLogistics: async (courseId: string, data: {
        price?: number;
        currency?: string;
        isSwapOpen?: boolean;
        frequency?: string;
        deliveryMode?: 'ONLINE' | 'IN_PERSON' | 'HYBRID';
        scheduleType?: string;
        startDate?: string;
        // Location
        address?: string;
        latitude?: number;
        longitude?: number;
        meetingUrl?: string;
    }) => {
        // PATCH /courses/:id
        const response = await client.patch(`/courses/${courseId}`, data);
        return response.data;
    },

    // --- Step 4: Publish ---
    publish: async (courseId: string) => {
        return client.post(`/courses/${courseId}/publish`);
    },

    // Helper to get course details
    getCourse: async (courseId: string) => {
        const response = await client.get(`/courses/${courseId}`);
        return response.data;
    },

    // --- Search ---
    searchCourses: async (filters: {
        q?: string;
        categoryId?: string;
        skillId?: string;
        level?: string;
        mode?: string;
        minPrice?: number;
        maxPrice?: number;
        lat?: number;
        lng?: number;
        radius?: number;
        sort?: string;
        page?: number;
        limit?: number;
    }) => {
        const response = await client.get('/courses/search', { params: filters });
        return response.data;
    },

    // --- My Courses ---
    getEnrolledCourses: async () => {
        try {
            // Priority 1: New Users Endpoint (Cleaner)
            const response = await client.get('/api/users/me/enrollments');
            return response.data;
        } catch (error) {
            console.warn("Failed to fetch from /api/users/me/enrollments, trying fallback...");
            try {
                // Priority 2: Original Endpoint with /api
                const response = await client.get('/api/courses/enrolled');
                return response.data;
            } catch (err2) {
                console.warn("Failed to fetch from /api/courses/enrolled, trying without /api...");
                // Priority 3: Legacy Endpoint without /api (if prefix missing)
                const response = await client.get('/courses/enrolled');
                return response.data;
            }
        }
    },

    getTeachingCourses: async () => {
        const response = await client.get('/courses');
        return response.data;
    },

    // --- Global Calendar ---
    getCalendarEvents: async () => {
        const response = await client.get('/calendar');
        return response.data;
    }
};
