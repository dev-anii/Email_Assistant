import React, { useState } from 'react';
import {
  Star,
  Mail,
  Archive,
  Trash2,
  Sparkles,
  Reply,
} from 'lucide-react';
import { PriorityBadge, CategoryBadge } from '../AI/PriorityBadge';
import ReplyComposer from '../AI/ReplyComposer';
import { MessageViewSkeleton } from '../Common/LoadingSkeleton';
import { useEmailStore } from '../../store/emailStore';

export default function MessageView({ onToggleAiDrawer, isAiDrawerOpen }) {
  const {
    activeThreadMessages,
    isLoadingMessages,
    updateMessageStatus,
    activeThreadId,
  } = useEmailStore();

  const [isReplying, setIsReplying] = useState(false);

  if (isLoadingMessages) {
    return <MessageViewSkeleton />;
  }

  if (!activeThreadMessages || activeThreadMessages.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
        <div className="w-16 h-16 rounded-2xl bg-surface-200/50 border border-white/10 flex items-center justify-center mb-4">
          <Mail className="w-8 h-8 text-slate-600" />
        </div>
        <h3 className="text-sm font-bold text-slate-300">Select a conversation</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-1">
          Choose an email thread from the list to read messages, inspect AI extracted actions, or draft smart responses.
        </p>
      </div>
    );
  }

  // The latest message in the thread
  const latestMessage = activeThreadMessages[activeThreadMessages.length - 1];
  const primarySubject = latestMessage?.subject || '(No Subject)';
  const aiMeta = latestMessage?.aiMetadata || {};

  const handleToggleStar = () => {
    updateMessageStatus(latestMessage.messageId, { isStarred: !latestMessage.isStarred });
  };

  const handleToggleRead = () => {
    updateMessageStatus(latestMessage.messageId, { isRead: !latestMessage.isRead });
  };

  const handleArchive = () => {
    updateMessageStatus(latestMessage.messageId, { isArchived: true, labels: ['ARCHIVE'] });
  };

  const handleTrash = () => {
    updateMessageStatus(latestMessage.messageId, { isTrash: true, labels: ['TRASH'] });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface-100/40">
      {/* Action Toolbar */}
      <div className="p-3 px-6 border-b border-white/10 flex items-center justify-between bg-surface-100/80 backdrop-blur-md shrink-0">
        {/* Quick Flags */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleToggleStar}
            className={`p-2 rounded-xl border transition-all ${
              latestMessage.isStarred
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                : 'border-white/5 hover:bg-white/5 text-slate-400 hover:text-white'
            }`}
            title="Star message"
          >
            <Star className={`w-4 h-4 ${latestMessage.isStarred ? 'fill-amber-400' : ''}`} />
          </button>

          <button
            onClick={handleToggleRead}
            className="p-2 rounded-xl border border-white/5 hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title={latestMessage.isRead ? 'Mark as unread' : 'Mark as read'}
          >
            <Mail className="w-4 h-4" />
          </button>

          <button
            onClick={handleArchive}
            className="p-2 rounded-xl border border-white/5 hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Archive"
          >
            <Archive className="w-4 h-4" />
          </button>

          <button
            onClick={handleTrash}
            className="p-2 rounded-xl border border-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-all"
            title="Move to Trash"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* AI Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsReplying(!isReplying)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all"
          >
            <Reply className="w-3.5 h-3.5" />
            <span>AI Reply</span>
          </button>

          <button
            onClick={onToggleAiDrawer}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isAiDrawerOpen
                ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20'
                : 'bg-surface-200/90 text-purple-300 border-purple-500/30 hover:bg-surface-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Insights</span>
          </button>
        </div>
      </div>

      {/* Main Message Body & Thread History */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Header Subject & AI Badges */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-bold text-white tracking-tight leading-snug">
              {primarySubject}
            </h1>
            <div className="flex items-center gap-2 shrink-0">
              {aiMeta.priority && <PriorityBadge priority={aiMeta.priority} />}
              {aiMeta.category && <CategoryBadge category={aiMeta.category} />}
            </div>
          </div>

          {/* Quick AI Summary Snippet if available */}
          {aiMeta.summary && (
            <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 leading-relaxed flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold text-indigo-100">AI Thread Summary: </strong>
                <span>{aiMeta.summary}</span>
              </div>
            </div>
          )}
        </div>

        {/* Thread Messages Cards */}
        <div className="space-y-4">
          {activeThreadMessages.map((msg, index) => {
            const isLast = index === activeThreadMessages.length - 1;
            const senderName = msg.from?.name || msg.from?.address || 'Unknown';
            const senderEmail = msg.from?.address;
            const recipientStr = (msg.to || []).map((t) => t.name || t.address).join(', ');

            return (
              <div
                key={msg._id || msg.messageId || index}
                className={`rounded-2xl border transition-all ${
                  isLast
                    ? 'bg-surface-200/60 border-white/10 shadow-lg'
                    : 'bg-surface-200/30 border-white/5 opacity-85'
                }`}
              >
                {/* Sender Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white shadow-md">
                      {senderName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{senderName}</span>
                        {senderEmail && (
                          <span className="text-[11px] text-slate-400">&lt;{senderEmail}&gt;</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        To: {recipientStr || 'me'}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono">
                    {msg.internalDate ? new Date(msg.internalDate).toLocaleString() : ''}
                  </div>
                </div>

                {/* Content Payload */}
                <div className="p-5 text-xs text-slate-200 leading-relaxed font-normal">
                  {msg.bodyHtml ? (
                    <div
                      className="prose prose-invert prose-xs max-w-none break-words text-slate-200"
                      dangerouslySetInnerHTML={{ __html: msg.bodyHtml }}
                    />
                  ) : (
                    <p className="whitespace-pre-line text-slate-200">{msg.bodyText || msg.snippet}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline AI Reply Composer */}
        {isReplying && (
          <div className="pt-2">
            <ReplyComposer
              threadId={activeThreadId}
              messages={activeThreadMessages}
              originalSubject={primarySubject}
              replyTo={latestMessage?.from?.address}
              onClose={() => setIsReplying(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
