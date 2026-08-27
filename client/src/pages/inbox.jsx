import React, { useState, useEffect } from 'react';
import ProtectedRoute from '../components/Common/ProtectedRoute';
import Navbar from '../components/AppShell/Navbar';
import Sidebar from '../components/AppShell/Sidebar';
import SearchBar from '../components/Inbox/SearchBar';
import ThreadList from '../components/Inbox/ThreadList';
import MessageView from '../components/Inbox/MessageView';
import SummaryDrawer from '../components/AI/SummaryDrawer';
import { useEmailStore } from '../store/emailStore';
import { useSocket } from '../hooks/useSocket';

export default function InboxPage() {
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const { fetchThreads, activeThreadId, activeThreadMessages } = useEmailStore();

  // Connect socket for live streaming
  useSocket();

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  return (
    <ProtectedRoute>
      <div className="h-screen flex flex-col bg-background text-slate-100 overflow-hidden">
        {/* Top App Header */}
        <Navbar />

        {/* 3-Pane Email Operations Client */}
        <div className="flex-1 flex overflow-hidden">
          {/* Pane 1: Sidebar Navigation */}
          <Sidebar />

          {/* Pane 2: Thread List & Search */}
          <div className="w-80 md:w-96 border-r border-white/10 flex flex-col bg-surface-100/40 backdrop-blur-md overflow-hidden shrink-0">
            <SearchBar />
            <div className="flex-1 overflow-y-auto">
              <ThreadList />
            </div>
          </div>

          {/* Pane 3: Full Reading & AI Actions View */}
          <div className="flex-1 flex overflow-hidden relative">
            <div className="flex-1 flex flex-col overflow-hidden">
              <MessageView
                onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
                isAiDrawerOpen={isAiDrawerOpen}
              />
            </div>

            {/* Collapsible AI Intelligence Drawer */}
            {isAiDrawerOpen && (
              <SummaryDrawer
                threadId={activeThreadId}
                messages={activeThreadMessages}
                onClose={() => setIsAiDrawerOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
