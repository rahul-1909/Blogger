'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { commentsApi, ApiError } from '@/lib/api';
import { CommentItem } from './CommentItem';
import type { Comment } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

interface CommentSectionProps {
  blogId: string;
  initialComments: Comment[];
}

export function CommentSection({ blogId, initialComments }: CommentSectionProps) {
  const { token, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!token || !content.trim()) return;

      setIsSubmitting(true);
      setError(null);

      try {
        const newComment = await commentsApi.create(blogId, content.trim(), token);
        setComments((prev) => [newComment, ...prev]);
        setContent('');
        setIsFocused(false);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to post comment');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [blogId, token, content],
  );

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-3 mb-8">
        <h3 className="text-xl font-bold text-gray-900">
          Responses
        </h3>
        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-full">
          {comments.length}
        </span>
      </div>

      {/* Comment form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-10">
          <div
            className={`rounded-xl border-2 transition-all duration-200 ${
              isFocused
                ? 'border-gray-900 shadow-lg shadow-gray-900/5'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => !content.trim() && setIsFocused(false)}
              placeholder="What are your thoughts?"
              rows={isFocused ? 4 : 2}
              className="w-full px-5 py-4 bg-transparent border-0 focus:ring-0 focus:outline-none resize-none text-sm text-gray-900 placeholder:text-gray-400 leading-relaxed"
              disabled={isSubmitting}
            />
            <AnimatePresence>
              {isFocused && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-between px-5 py-3 bg-gray-50 rounded-b-xl border-t border-gray-100"
                >
                  {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
                  <div className="flex-1" />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setContent(''); setIsFocused(false); }}
                      className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !content.trim()}
                      className="px-5 py-2 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Posting...' : 'Respond'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      ) : (
        <div className="mb-10 p-5 rounded-xl bg-gray-50 border border-gray-200 text-center">
          <svg className="w-8 h-8 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
          </svg>
          <p className="text-sm text-gray-500">
            <a href="/login" className="font-semibold text-gray-900 hover:underline">Sign in</a>{' '}
            to join the conversation.
          </p>
        </div>
      )}

      {/* Comments list */}
      <div>
        {comments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-500">No responses yet</p>
            <p className="text-xs text-gray-400 mt-1">Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-0">
            {comments.map((comment, i) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
              >
                <CommentItem comment={comment} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
