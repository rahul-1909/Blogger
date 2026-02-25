import { fetchApi } from './client';
import type { Like } from '@/types';

export const likesApi = {
  like: (blogId: string, token: string) =>
    fetchApi<Like>(`/blogs/${blogId}/like`, {
      method: 'POST',
      token,
    }),

  unlike: (blogId: string, token: string) =>
    fetchApi<Like>(`/blogs/${blogId}/like`, {
      method: 'DELETE',
      token,
    }),

  checkStatus: (blogId: string, token: string) =>
    fetchApi<{ liked: boolean }>(`/blogs/${blogId}/like/status`, {
      token,
    }),
};
