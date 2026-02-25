import { fetchApi } from './client';
import type { Comment } from '@/types';

export const commentsApi = {
  getByBlog: (blogId: string) =>
    fetchApi<Comment[]>(`/blogs/${blogId}/comments`),

  create: (blogId: string, content: string, token: string) =>
    fetchApi<Comment>(`/blogs/${blogId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
      token,
    }),
};
