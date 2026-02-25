'use client';

import Link from 'next/link';
import { useState, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { likesApi, commentsApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import type { Blog } from '@/types';

interface BlogCardProps {
  blog: Blog;
  showAuthor?: boolean;
  initialLiked?: boolean;
}

/** Strip HTML tags for plain-text excerpt */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

export function BlogCard({ blog, showAuthor = true, initialLiked = false }: BlogCardProps) {
  const { token, isAuthenticated } = useAuth();
  const initialLikeCount = blog.likeCount ?? blog._count?.likes ?? 0;
  const initialCommentCount = blog.commentCount ?? blog._count?.comments ?? 0;
  const thumbnail = blog.coverImage ?? null;

  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [commentCount, setCommentCount] = useState(initialCommentCount);
  const [isLiking, setIsLiking] = useState(false);

  // Inline comment state
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);

  const handleLike = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || !token || isLiking) return;

    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);

    setIsLiking(true);
    try {
      const result = liked
        ? await likesApi.unlike(blog.id, token)
        : await likesApi.like(blog.id, token);
      setLiked(result.liked);
      setLikeCount(result.likeCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  }, [blog.id, token, isAuthenticated, liked, likeCount, isLiking]);

  const handleCommentToggle = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    setShowCommentInput((prev) => !prev);
    setCommentSuccess(false);
  }, [isAuthenticated]);

  const handleCommentSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token || !commentText.trim() || isCommenting) return;

    setIsCommenting(true);
    try {
      await commentsApi.create(blog.id, commentText.trim(), token);
      setCommentText('');
      setCommentCount((c) => c + 1);
      setCommentSuccess(true);
      setTimeout(() => {
        setShowCommentInput(false);
        setCommentSuccess(false);
      }, 1500);
    } catch {
      // silently fail
    } finally {
      setIsCommenting(false);
    }
  }, [blog.id, token, commentText, isCommenting]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const plainText = stripHtml(blog.content);
  const excerpt =
    blog.summary ||
    (plainText.length > 360
      ? plainText.substring(0, 360) + '...'
      : plainText);

  // Reading time estimate (~200 wpm)
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <article className="py-6">
      <Link href={`/blog/${blog.slug}`} className="group block">
        <div className="flex gap-5">
          {/* Left: text content */}
          <div className="flex-1 min-w-0 flex flex-col">
            {/* Author + date */}
            <div className="flex items-center gap-1.5 mb-2">
              {showAuthor && blog.author && (
                <>
                  <div className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center text-[10px] font-semibold text-white shrink-0">
                    {(blog.author.name || blog.author.email).charAt(0).toUpperCase()}
                  </div>
                  <span className="text-[13px] font-medium text-gray-800">
                    {blog.author.name || blog.author.email}
                  </span>
                  <span className="text-gray-300">·</span>
                </>
              )}
              <span className="text-[13px] text-gray-500">{formatDate(blog.createdAt)}</span>
              {!blog.isPublished && (
                <span className="text-[11px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded font-medium ml-1">
                  Draft
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="text-[17px] sm:text-lg font-bold text-gray-900 group-hover:text-gray-700 leading-snug line-clamp-2 mb-1">
              {blog.title}
            </h2>

            {/* Excerpt */}
            <p className="text-[14px] text-gray-500 leading-relaxed line-clamp-4">
              {excerpt}
            </p>
          </div>

          {/* Right: thumbnail */}
          {thumbnail && (
            <div className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-md overflow-hidden bg-gray-100 self-center">
              <img
                src={thumbnail}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </Link>

      {/* Interactive footer — outside the Link */}
      <div className="flex items-center gap-4 mt-3 text-[13px] text-gray-400">
        <span>{readTime} min read</span>

        {/* Like button */}
        <button
          onClick={handleLike}
          disabled={!isAuthenticated || isLiking}
          className={`flex items-center gap-1 transition-colors cursor-pointer ${
            liked ? 'text-red-500' : 'hover:text-red-400'
          } ${!isAuthenticated ? 'opacity-50 cursor-default' : ''}`}
          title={!isAuthenticated ? 'Login to like' : liked ? 'Unlike' : 'Like'}
        >
          <svg
            className={`w-4 h-4 transition-colors ${liked ? 'fill-red-500 text-red-500' : 'fill-none'}`}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <motion.span
            key={likeCount}
            initial={{ scale: 1.3, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            className={liked ? 'text-red-500 font-medium' : ''}
          >
            {likeCount}
          </motion.span>
        </button>

        {/* Comment button */}
        <button
          onClick={handleCommentToggle}
          className={`flex items-center gap-1 transition-colors cursor-pointer hover:text-gray-900 ${
            showCommentInput ? 'text-gray-900' : ''
          } ${!isAuthenticated ? 'opacity-50 cursor-default' : ''}`}
          title={!isAuthenticated ? 'Login to comment' : 'Add a comment'}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span>{commentCount}</span>
        </button>
      </div>

      {/* Inline comment input */}
      <AnimatePresence>
        {showCommentInput && isAuthenticated && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            onSubmit={handleCommentSubmit}
            onClick={(e) => e.stopPropagation()}
            className="mt-3 flex gap-2 overflow-hidden"
          >
            {commentSuccess ? (
              <p className="text-sm text-green-600 font-medium py-1.5">Comment posted!</p>
            ) : (
              <>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-gray-900/20 focus:border-gray-400 bg-white"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || isCommenting}
                  className="text-sm font-medium text-white bg-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {isCommenting ? '...' : 'Post'}
                </button>
              </>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </article>
  );
}
