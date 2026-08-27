import React from 'react';

export function ThreadListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-3.5 rounded-xl border border-white/5 bg-surface-200/50 skeleton-shimmer space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-32 bg-white/10 rounded-md" />
            <div className="h-3 w-12 bg-white/10 rounded-md" />
          </div>
          <div className="h-4 w-4/5 bg-white/15 rounded-md" />
          <div className="h-3 w-full bg-white/5 rounded-md" />
          <div className="flex gap-2 pt-1">
            <div className="h-4 w-14 bg-white/10 rounded-full" />
            <div className="h-4 w-12 bg-white/10 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessageViewSkeleton() {
  return (
    <div className="p-6 space-y-6 skeleton-shimmer h-full">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="space-y-2">
          <div className="h-6 w-72 bg-white/15 rounded-md" />
          <div className="h-4 w-40 bg-white/10 rounded-md" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-24 bg-white/10 rounded-lg" />
          <div className="h-8 w-8 bg-white/10 rounded-lg" />
        </div>
      </div>
      <div className="space-y-3 pt-4">
        <div className="h-4 w-full bg-white/10 rounded-md" />
        <div className="h-4 w-5/6 bg-white/10 rounded-md" />
        <div className="h-4 w-4/6 bg-white/10 rounded-md" />
        <div className="h-4 w-3/4 bg-white/10 rounded-md" />
      </div>
      <div className="h-36 w-full bg-white/5 rounded-xl border border-white/5 mt-8" />
    </div>
  );
}
