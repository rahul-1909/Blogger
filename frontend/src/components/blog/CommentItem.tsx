'use client';

import type { Comment } from '@/types';

interface CommentItemProps {
  comment: Comment;
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Generate a soft pastel hue from a name
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 45%, 55%)`;
}

export function CommentItem({ comment }: CommentItemProps) {
  const name = comment.user.name || comment.user.email;
  const initial = name.charAt(0).toUpperCase();
  const bg = avatarColor(name);

  return (
    <div className="group flex gap-3.5 py-5 border-b border-gray-100 last:border-b-0">
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm"
        style={{ backgroundColor: bg }}
      >
        <span className="text-xs font-bold text-white leading-none">
          {initial}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="text-sm font-semibold text-gray-900">
            {name}
          </span>
          <span className="text-xs text-gray-400 font-normal">{timeAgo(comment.createdAt)}</span>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
      </div>
    </div>
  );
}
