'use client';

import { useState, useEffect, useCallback } from 'react';
import { blogsApi, likesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { BlogCard } from '@/components/blog';
import { LoadingSpinner, EmptyState } from '@/components/ui';
import { motion } from 'framer-motion';
import type { Blog, PaginatedResponse } from '@/types';

export default function FeedPage() {
  const { token, isAuthenticated } = useAuth();
  const [data, setData] = useState<PaginatedResponse<Blog> | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchFeed = useCallback(async (pageNum: number) => {
    setIsLoading(true);
    try {
      const result = await blogsApi.getFeed(pageNum, 10);
      setData(result);

      // Fetch like status for each blog if user is authenticated
      if (isAuthenticated && token && result.data.length > 0) {
        const statusPromises = result.data.map(async (blog) => {
          try {
            const status = await likesApi.checkStatus(blog.id, token);
            return { id: blog.id, liked: status.liked };
          } catch {
            return { id: blog.id, liked: false };
          }
        });
        const statuses = await Promise.all(statusPromises);
        const map: Record<string, boolean> = {};
        statuses.forEach((s) => { map[s.id] = s.liked; });
        setLikedMap(map);
      }
    } catch (err) {
      console.error('Failed to fetch feed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    fetchFeed(page);
  }, [page, fetchFeed]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Public Feed</h1>
        <p className="text-sm text-gray-500 mb-8">Discover stories, ideas, and expertise from writers.</p>
      </motion.div>

      {isLoading ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Be the first to publish a blog post!"
        />
      ) : (
        <>
          <div className="divide-y divide-gray-100">
            {data.data.map((blog, i) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4, ease: 'easeOut' }}
              >
                <BlogCard
                  blog={blog}
                  initialLiked={likedMap[blog.id] ?? false}
                />
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!data.meta.hasPreviousPage}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {data.meta.page} of {data.meta.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!data.meta.hasNextPage}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
