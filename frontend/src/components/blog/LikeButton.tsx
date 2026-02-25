'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { likesApi, ApiError } from '@/lib/api';

interface LikeButtonProps {
  blogId: string;
  initialLiked?: boolean;
  initialCount: number;
  variant?: 'default' | 'minimal';
}

export function LikeButton({ blogId, initialLiked = false, initialCount, variant = 'default' }: LikeButtonProps) {
  const { token, isAuthenticated } = useAuth();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isLoading, setIsLoading] = useState(false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setLiked(initialLiked);
  }, [initialLiked]);

  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  const handleToggle = useCallback(async () => {
    if (!isAuthenticated || !token) return;
    if (isLoading) return;

    const previousLiked = liked;
    const previousCount = count;
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);
    if (!liked) setAnimate(true);

    setIsLoading(true);
    try {
      const result = liked
        ? await likesApi.unlike(blogId, token)
        : await likesApi.like(blogId, token);

      setLiked(result.liked);
      setCount(result.likeCount);
    } catch (error) {
      setLiked(previousLiked);
      setCount(previousCount);
      if (error instanceof ApiError && error.status === 409) {
        setLiked(true);
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => setAnimate(false), 300);
    }
  }, [blogId, token, isAuthenticated, liked, count, isLoading]);

  if (variant === 'minimal') {
    return (
      <button
        onClick={handleToggle}
        disabled={!isAuthenticated || isLoading}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full transition-all ${
          liked
            ? 'text-red-500 hover:bg-red-50'
            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
        } ${!isAuthenticated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        title={!isAuthenticated ? 'Login to like' : liked ? 'Unlike' : 'Like'}
      >
        <svg
          className={`w-4 h-4 transition-transform ${animate ? 'scale-125' : 'scale-100'} ${liked ? 'fill-red-500 text-red-500' : 'fill-none text-current'}`}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        {count}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={!isAuthenticated || isLoading}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
        liked
          ? 'text-red-500 hover:bg-red-50'
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      } ${!isAuthenticated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${
        isLoading ? 'opacity-70' : ''
      }`}
      title={!isAuthenticated ? 'Login to like this post' : liked ? 'Unlike' : 'Like'}
    >
      <svg
        className={`w-5 h-5 transition-transform duration-200 ${animate ? 'scale-125' : 'scale-100'} ${liked ? 'fill-red-500 text-red-500' : 'fill-none text-gray-400'}`}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span>{count}</span>
    </button>
  );
}
