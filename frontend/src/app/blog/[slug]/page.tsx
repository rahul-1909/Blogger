'use client';

import { useState, useEffect, use, useMemo } from 'react';
import { blogsApi, likesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { LikeButton } from '@/components/blog';
import { CommentSection } from '@/components/blog';
import { LoadingSpinner } from '@/components/ui';
import type { Blog, Comment } from '@/types';
import Link from 'next/link';
import { motion } from 'framer-motion';

/** Strip all inline text-align:justify from Quill HTML */
function sanitizeContent(html: string): string {
  return html.replace(/text-align\s*:\s*justify/gi, 'text-align: left');
}

export default function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { token, isAuthenticated } = useAuth();
  const [blog, setBlog] = useState<(Blog & { comments?: Comment[] }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const data = await blogsApi.getBySlug(slug);
        setBlog(data);
      } catch {
        setError('Blog not found');
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlog();
  }, [slug]);

  useEffect(() => {
    if (!isAuthenticated || !token || !blog) return;
    const checkLike = async () => {
      try {
        const status = await likesApi.checkStatus(blog.id, token);
        setLiked(status.liked);
      } catch { /* ignore */ }
    };
    checkLike();
  }, [blog, token, isAuthenticated]);

  const safeContent = useMemo(() => {
    if (!blog) return '';
    return sanitizeContent(blog.content);
  }, [blog]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Blog Not Found</h1>
        <p className="text-gray-500 text-sm mb-6">This article doesn&apos;t exist or has been removed.</p>
        <Link
          href="/feed"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
        >
          Browse Articles
        </Link>
      </div>
    );
  }

  const likeCount = blog.likeCount ?? blog._count?.likes ?? 0;
  const commentCount = blog.commentCount ?? blog._count?.comments ?? 0;

  const plainText = blog.content.replace(/<[^>]*>/g, '');
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const authorName = blog.author ? blog.author.name || blog.author.email : 'Anonymous';
  const authorInitial = authorName.charAt(0).toUpperCase();

  const publishDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-white">
      {/* ===== Top navigation bar ===== */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100"
      >
        <div className="max-w-[860px] mx-auto px-5 h-12 flex items-center justify-between">
          <Link
            href="/feed"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Feed
          </Link>
          <div className="flex items-center gap-1">
            <LikeButton blogId={blog.id} initialLiked={liked} initialCount={likeCount} variant="minimal" />
            <a
              href="#comments"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
              </svg>
              {commentCount}
            </a>
          </div>
        </div>
      </motion.div>

      {/* ===== Article ===== */}
      <div className="max-w-[680px] mx-auto px-5">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        >
          {/* ---- Title ---- */}
          <header className="mt-14">
            <h1 className="text-3xl sm:text-[42px] font-extrabold text-gray-950 leading-[1.15] tracking-[-0.02em] mb-6">
              {blog.title}
            </h1>

            {blog.summary && (
              <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-8 font-normal">
                {blog.summary}
              </p>
            )}

            {/* Author row */}
            <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
              <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center text-sm font-bold text-white shrink-0 ring-2 ring-white shadow-sm">
                {authorInitial}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-gray-900 truncate">
                  {authorName}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <time>{publishDate}</time>
                  <span className="text-gray-300">&middot;</span>
                  <span>{readTime} min read</span>
                  <span className="text-gray-300">&middot;</span>
                  <span>{wordCount.toLocaleString()} words</span>
                </div>
              </div>
            </div>

            {/* Engagement bar */}
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <LikeButton blogId={blog.id} initialLiked={liked} initialCount={likeCount} />
                <a
                  href="#comments"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                  </svg>
                  <span className="font-medium">{commentCount}</span>
                </a>
              </div>
              <button
                onClick={() => { if (navigator.share) navigator.share({ title: blog.title, url: window.location.href }); else navigator.clipboard.writeText(window.location.href); }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                title="Share"
              >
                <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
                </svg>
              </button>
            </div>
          </header>

          {/* ---- Content ---- */}
          <div
            className="prose prose-lg max-w-none mt-10 mb-16
              prose-headings:text-gray-950 prose-headings:font-bold prose-headings:tracking-tight prose-headings:mt-12 prose-headings:mb-4
              prose-p:text-gray-700 prose-p:leading-[1.8] prose-p:mb-6 prose-p:text-[17px]
              prose-a:text-gray-900 prose-a:underline prose-a:decoration-gray-300 hover:prose-a:decoration-gray-500 prose-a:underline-offset-2
              prose-img:rounded-xl prose-img:my-8 prose-img:shadow-sm
              prose-blockquote:border-l-[3px] prose-blockquote:border-gray-900 prose-blockquote:pl-6 prose-blockquote:text-gray-600 prose-blockquote:not-italic prose-blockquote:text-[17px]
              prose-strong:text-gray-900 prose-strong:font-semibold
              prose-code:text-sm prose-code:text-gray-800 prose-code:bg-gray-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-normal
              prose-pre:bg-gray-950 prose-pre:text-gray-100 prose-pre:rounded-xl prose-pre:text-sm prose-pre:shadow-lg
              prose-li:text-gray-700 prose-li:leading-[1.8] prose-li:text-[17px]
              prose-hr:border-gray-200
              prose-h2:text-2xl prose-h3:text-xl"
            style={{ wordBreak: 'normal', overflowWrap: 'break-word' }}
            dangerouslySetInnerHTML={{ __html: safeContent }}
          />

          {/* ---- End-of-article divider ---- */}
          <div className="flex items-center justify-center gap-3 mb-12">
            <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
            <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
            <span className="block w-1.5 h-1.5 rounded-full bg-gray-300" />
          </div>

          {/* ---- Author card ---- */}
          <div className="flex items-start gap-4 p-6 rounded-2xl bg-gray-50 border border-gray-100 mb-12">
            <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center text-base font-bold text-white shrink-0">
              {authorInitial}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Written by</p>
              <p className="text-base font-semibold text-gray-900">{authorName}</p>
              <p className="text-sm text-gray-500 mt-1">
                Published on {publishDate} &middot; {readTime} min read
              </p>
            </div>
          </div>

          {/* ---- Bottom actions ---- */}
          <div className="flex items-center justify-between py-5 border-t border-b border-gray-100 mb-12">
            <div className="flex items-center gap-3">
              <LikeButton blogId={blog.id} initialLiked={liked} initialCount={likeCount} />
              <a
                href="#comments"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                </svg>
                <span className="font-medium">{commentCount}</span>
              </a>
            </div>
            <button
              onClick={() => { if (navigator.share) navigator.share({ title: blog.title, url: window.location.href }); else { navigator.clipboard.writeText(window.location.href); } }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
              </svg>
              Share
            </button>
          </div>
        </motion.article>

        {/* ===== Comments ===== */}
        <motion.section
          id="comments"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
          className="pb-20"
        >
          <CommentSection
            blogId={blog.id}
            initialComments={blog.comments || []}
          />
        </motion.section>
      </div>
    </div>
  );
}
