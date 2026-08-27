import React from 'react';
import ThreadItem from './ThreadItem';
import { ThreadListSkeleton } from '../Common/LoadingSkeleton';
import { useEmailStore } from '../../store/emailStore';
import { Inbox } from 'lucide-react';

export default function ThreadList() {
  const {
    threads,
    activeThreadId,
    fetchThreadMessages,
    isLoadingThreads,
    activeFolder,
  } = useEmailStore();

  if (isLoadingThreads) {
    return <ThreadListSkeleton count={7} />;
  }

  if (!threads || threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-64 text-slate-400">
        <div className="w-12 h-12 rounded-2xl bg-surface-200/80 border border-white/10 flex items-center justify-center mb-3">
          <Inbox className="w-6 h-6 text-slate-500" />
        </div>
        <p className="text-xs font-semibold text-slate-300">No emails found</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">
          Your {activeFolder.toLowerCase()} mailbox is currently empty or no items match your filter.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-white/5 overflow-y-auto h-full">
      {threads.map((thread) => (
        <ThreadItem
          key={thread._id || thread.messageId}
          thread={thread}
          isActive={thread.threadId === activeThreadId}
          onClick={() => fetchThreadMessages(thread.threadId)}
        />
      ))}
    </div>
  );
}
