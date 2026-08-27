import React from 'react';
import { Star } from 'lucide-react';
import { PriorityBadge, CategoryBadge } from '../AI/PriorityBadge';
import { useEmailStore } from '../../store/emailStore';

export default function ThreadItem({ thread, isActive, onClick }) {
  const { updateMessageStatus } = useEmailStore();

  const handleStarToggle = (e) => {
    e.stopPropagation();
    updateMessageStatus(thread.messageId, { isStarred: !thread.isStarred });
  };

  const senderName = thread.from?.name || thread.from?.address || 'Unknown';
  const dateStr = thread.internalDate
    ? new Date(thread.internalDate).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : '';

  const isUnread = !thread.isRead;

  return (
    <div
      onClick={onClick}
      className={`p-3.5 border-b border-white/5 cursor-pointer transition-all relative select-none ${
        isActive
          ? 'bg-indigo-600/15 border-l-4 border-l-indigo-500 shadow-inner'
          : isUnread
          ? 'bg-surface-200/80 hover:bg-surface-300/80 font-medium'
          : 'bg-surface-100/40 hover:bg-surface-200/60 opacity-85'
      }`}
    >
      {/* Top Row: Sender & Date & Star */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 truncate">
          {/* Unread blue dot */}
          {isUnread && (
            <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 shadow-sm shadow-indigo-500" />
          )}
          <span
            className={`text-xs truncate ${
              isUnread ? 'font-bold text-white' : 'font-medium text-slate-300'
            }`}
          >
            {senderName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] text-slate-400 font-mono">{dateStr}</span>
          <button
            onClick={handleStarToggle}
            className="p-0.5 rounded hover:bg-white/10 text-slate-500 hover:text-amber-400 transition-colors"
          >
            <Star
              className={`w-3.5 h-3.5 ${
                thread.isStarred ? 'text-amber-400 fill-amber-400' : 'text-slate-500'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Subject Line */}
      <div
        className={`text-xs mb-1 truncate ${
          isUnread ? 'font-semibold text-slate-100' : 'text-slate-300'
        }`}
      >
        {thread.subject || '(No Subject)'}
      </div>

      {/* Snippet */}
      <p className="text-[11px] text-slate-400 line-clamp-1 mb-2 font-normal leading-relaxed">
        {thread.snippet || 'No message content'}
      </p>

      {/* AI Metadata Badges */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {thread.aiMetadata?.priority && (
          <PriorityBadge priority={thread.aiMetadata.priority} />
        )}
        {thread.aiMetadata?.category && (
          <CategoryBadge category={thread.aiMetadata.category} />
        )}
        {thread.aiMetadata?.actionItems?.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
            {thread.aiMetadata.actionItems.length} Task{thread.aiMetadata.actionItems.length > 1 ? 's' : ''}
          </span>
        )}
      </div>
    </div>
  );
}
