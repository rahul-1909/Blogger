// API Types matching the backend models

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt?: string;
}

export interface Blog {
  id: string;
  userId: string;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  coverImage?: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author?: User;
  likeCount?: number;
  commentCount?: number;
  _count?: {
    likes: number;
    comments: number;
  };
}

export interface Comment {
  id: string;
  blogId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: User;
}

export interface Like {
  liked: boolean;
  likeCount: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface CreateBlogInput {
  title: string;
  content: string;
  isPublished?: boolean;
}

export interface UpdateBlogInput {
  title?: string;
  content?: string;
  isPublished?: boolean;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
