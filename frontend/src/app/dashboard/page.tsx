'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { blogsApi, ApiError } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { motion, AnimatePresence } from 'framer-motion';
import type { Blog } from '@/types';

type TabFilter = 'all' | 'published' | 'drafts';

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

export default function DashboardPage() {
  const { token, user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabFilter>('all');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const fetchBlogs = useCallback(async () => {
    if (!token) return;
    try {
      const data = await blogsApi.getMyBlogs(token);
      setBlogs(data);
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBlogs();
    }
  }, [token, fetchBlogs]);

  const handleDelete = async (id: string) => {
    if (!token || !confirm('Are you sure you want to delete this blog?')) return;

    setDeleteId(id);
    try {
      await blogsApi.delete(id, token);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message);
      }
    } finally {
      setDeleteId(null);
    }
  };

  // Stats
  const stats = useMemo(() => {
    const published = blogs.filter((b) => b.isPublished).length;
    const drafts = blogs.length - published;
    const totalLikes = blogs.reduce((s, b) => s + (b.likeCount ?? b._count?.likes ?? 0), 0);
    const totalComments = blogs.reduce((s, b) => s + (b.commentCount ?? b._count?.comments ?? 0), 0);
    return { total: blogs.length, published, drafts, totalLikes, totalComments };
  }, [blogs]);

  // Filtered list
  const filteredBlogs = useMemo(() => {
    if (activeTab === 'published') return blogs.filter((b) => b.isPublished);
    if (activeTab === 'drafts') return blogs.filter((b) => !b.isPublished);
    return blogs;
  }, [blogs, activeTab]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const tabs: { key: TabFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All Posts', count: stats.total },
    { key: 'published', label: 'Published', count: stats.published },
    { key: 'drafts', label: 'Drafts', count: stats.drafts },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.name ? `${user.name}'s` : 'My'} Stories
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage, edit, and track your blog posts.</p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Story
        </Link>
      </motion.div>

      {isLoading ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : blogs.length === 0 ? (
        /* Empty state */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center py-20 px-6"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No stories yet</h3>
          <p className="text-sm text-gray-500 mb-8 max-w-xs mx-auto">
            Your published and draft stories will appear here. Start writing your first one!
          </p>
          <Link
            href="/dashboard/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Write Your First Story
          </Link>
        </motion.div>
      ) : (
        <>
          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8"
          >
            {[
              { label: 'Total Posts', value: stats.total, icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
              )},
              { label: 'Published', value: stats.published, icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              )},
              { label: 'Total Likes', value: stats.totalLikes, icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              )},
              { label: 'Comments', value: stats.totalComments, icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              )},
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2 text-gray-400 mb-2">
                  {stat.icon}
                  <span className="text-xs font-medium text-gray-500">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            ))}
          </motion.div>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="flex items-center gap-1 mb-6 border-b border-gray-200"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === tab.key ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {tab.count}
                </span>
                {activeTab === tab.key && (
                  <motion.div
                    layoutId="dashboard-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </motion.div>

          {/* Blog List */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-0 divide-y divide-gray-100"
            >
              {filteredBlogs.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-sm text-gray-400">
                    No {activeTab === 'published' ? 'published posts' : 'drafts'} yet.
                  </p>
                </div>
              ) : (
                filteredBlogs.map((blog, i) => {
                  const plain = stripHtml(blog.content);
                  const excerpt = blog.summary || (plain.length > 120 ? plain.substring(0, 120) + '...' : plain);
                  const wordCount = plain.split(/\s+/).filter(Boolean).length;
                  const readTime = Math.max(1, Math.ceil(wordCount / 200));
                  const likes = blog.likeCount ?? blog._count?.likes ?? 0;
                  const comments = blog.commentCount ?? blog._count?.comments ?? 0;

                  return (
                    <motion.article
                      key={blog.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.35 }}
                      className="group py-5 first:pt-0"
                    >
                      <div className="flex gap-4">
                        {/* Thumbnail */}
                        {blog.coverImage && (
                          <Link href={blog.isPublished ? `/blog/${blog.slug}` : `/dashboard/edit/${blog.id}`} className="shrink-0">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-gray-100">
                              <img src={blog.coverImage} alt="" className="w-full h-full object-cover" />
                            </div>
                          </Link>
                        )}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Title row */}
                          <div className="flex items-start justify-between gap-3 mb-1">
                            <Link
                              href={blog.isPublished ? `/blog/${blog.slug}` : `/dashboard/edit/${blog.id}`}
                              className="group/title"
                            >
                              <h2 className="text-base font-semibold text-gray-900 group-hover/title:text-gray-600 transition-colors line-clamp-1">
                                {blog.title}
                              </h2>
                            </Link>
                            <span
                              className={`shrink-0 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                                blog.isPublished
                                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                  : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                              }`}
                            >
                              {blog.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </div>

                          {/* Excerpt */}
                          <p className="text-[13px] text-gray-500 line-clamp-2 mb-2 leading-relaxed">
                            {excerpt}
                          </p>

                          {/* Meta row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <span>{formatDate(blog.createdAt)}</span>
                              <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                              <span>{readTime} min read</span>
                              {likes > 0 && (
                                <>
                                  <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                                  <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                    {likes}
                                  </span>
                                </>
                              )}
                              {comments > 0 && (
                                <>
                                  <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                                  <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    {comments}
                                  </span>
                                </>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Link
                                href={`/dashboard/edit/${blog.id}`}
                                className="text-xs text-gray-500 hover:text-gray-900 font-medium px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                              >
                                Edit
                              </Link>
                              {blog.isPublished && (
                                <Link
                                  href={`/blog/${blog.slug}`}
                                  className="text-xs text-gray-500 hover:text-gray-900 font-medium px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                                >
                                  View
                                </Link>
                              )}
                              <button
                                onClick={() => handleDelete(blog.id)}
                                disabled={deleteId === blog.id}
                                className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded-md hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                {deleteId === blog.id ? '...' : 'Delete'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
