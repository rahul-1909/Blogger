import { fetchApi } from './client';
import type { Blog, CreateBlogInput, UpdateBlogInput, PaginatedResponse } from '@/types';

export const blogsApi = {
  // Private (authenticated) endpoints
  getMyBlogs: (token: string) =>
    fetchApi<Blog[]>('/blogs', { token }),

  getMyBlog: (id: string, token: string) =>
    fetchApi<Blog>(`/blogs/${id}`, { token }),

  create: (data: CreateBlogInput, token: string) =>
    fetchApi<Blog>('/blogs', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (id: string, data: UpdateBlogInput, token: string) =>
    fetchApi<Blog>(`/blogs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    }),

  delete: (id: string, token: string) =>
    fetchApi<{ message: string }>(`/blogs/${id}`, {
      method: 'DELETE',
      token,
    }),

  // Public endpoints
  getFeed: (page = 1, limit = 10) =>
    fetchApi<PaginatedResponse<Blog>>(`/public/feed?page=${page}&limit=${limit}`),

  getBySlug: (slug: string) =>
    fetchApi<Blog>(`/public/blogs/${slug}`),
};
