import { create } from 'zustand';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('emailai_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useEmailStore = create((set, get) => ({
  threads: [],
  activeThreadId: null,
  activeThreadMessages: [],
  selectedMessage: null,
  activeFolder: 'INBOX',
  searchQuery: '',
  priorityFilter: '',
  categoryFilter: '',
  unreadOnlyFilter: false,
  
  isLoadingThreads: false,
  isLoadingMessages: false,
  isSyncing: false,
  isGeneratingAI: false,
  isAiDrawerOpen: false,
  isReplyComposerOpen: false,
  
  pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
  syncStatus: null,

  setFolder: (folder) => {
    set({ activeFolder: folder, activeThreadId: null, activeThreadMessages: [] });
    get().fetchThreads({ folder, page: 1 });
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
    get().fetchThreads({ search: searchQuery, page: 1 });
  },

  setPriorityFilter: (priorityFilter) => {
    set({ priorityFilter });
    get().fetchThreads({ priority: priorityFilter, page: 1 });
  },

  setCategoryFilter: (categoryFilter) => {
    set({ categoryFilter });
    get().fetchThreads({ category: categoryFilter, page: 1 });
  },

  toggleUnreadOnly: () => {
    const newVal = !get().unreadOnlyFilter;
    set({ unreadOnlyFilter: newVal });
    get().fetchThreads({ unreadOnly: newVal, page: 1 });
  },

  setAiDrawerOpen: (isOpen) => set({ isAiDrawerOpen: isOpen }),
  setReplyComposerOpen: (isOpen) => set({ isReplyComposerOpen: isOpen }),

  fetchThreads: async (params = {}) => {
    try {
      set({ isLoadingThreads: true });
      const current = get();

      const queryParams = {
        folder: params.folder !== undefined ? params.folder : current.activeFolder,
        search: params.search !== undefined ? params.search : current.searchQuery,
        priority: params.priority !== undefined ? params.priority : current.priorityFilter,
        category: params.category !== undefined ? params.category : current.categoryFilter,
        unreadOnly: params.unreadOnly !== undefined ? params.unreadOnly : current.unreadOnlyFilter,
        page: params.page || 1,
        limit: params.limit || 20,
      };

      const res = await axios.get(`${API_BASE}/api/emails`, {
        params: queryParams,
        headers: getAuthHeaders(),
        withCredentials: true,
      });

      if (res.data.success) {
        const { threads, pagination } = res.data.data;
        set({
          threads,
          pagination,
          isLoadingThreads: false,
          // Auto select first thread if none selected
          activeThreadId: current.activeThreadId || (threads.length > 0 ? threads[0].threadId : null),
        });

        if (!current.activeThreadId && threads.length > 0) {
          get().fetchThreadMessages(threads[0].threadId);
        }
      }
    } catch (err) {
      console.error('Failed to fetch email threads', err);
      set({ isLoadingThreads: false });
    }
  },

  fetchThreadMessages: async (threadId) => {
    if (!threadId) return;
    try {
      set({ isLoadingMessages: true, activeThreadId: threadId });
      const res = await axios.get(`${API_BASE}/api/emails/threads/${threadId}`, {
        headers: getAuthHeaders(),
        withCredentials: true,
      });

      if (res.data.success) {
        const messages = res.data.data.messages || [];
        set({
          activeThreadMessages: messages,
          selectedMessage: messages[messages.length - 1] || null,
          isLoadingMessages: false,
        });

        // Mark as read automatically
        const unreadMsg = messages.find((m) => !m.isRead);
        if (unreadMsg) {
          get().updateMessageStatus(unreadMsg.messageId, { isRead: true });
        }
      }
    } catch (err) {
      console.error('Failed to fetch thread messages', err);
      set({ isLoadingMessages: false });
    }
  },

  updateMessageStatus: async (messageId, updates) => {
    // Optimistic UI update
    set((state) => ({
      threads: state.threads.map((t) => (t.messageId === messageId ? { ...t, ...updates } : t)),
      activeThreadMessages: state.activeThreadMessages.map((m) =>
        m.messageId === messageId ? { ...m, ...updates } : m
      ),
    }));

    try {
      await axios.patch(`${API_BASE}/api/emails/${messageId}/status`, updates, {
        headers: getAuthHeaders(),
        withCredentials: true,
      });
    } catch (err) {
      console.error('Failed to update status remotely', err);
    }
  },

  triggerSync: async () => {
    try {
      set({ isSyncing: true });
      await axios.post(`${API_BASE}/api/emails/sync`, {}, {
        headers: getAuthHeaders(),
        withCredentials: true,
      });
      // Re-fetch after triggering
      setTimeout(() => {
        get().fetchThreads();
        set({ isSyncing: false });
      }, 1200);
    } catch (err) {
      console.error('Sync failed', err);
      set({ isSyncing: false });
    }
  },

  sendEmail: async (emailPayload) => {
    try {
      const res = await axios.post(`${API_BASE}/api/emails/send`, emailPayload, {
        headers: getAuthHeaders(),
        withCredentials: true,
      });

      if (res.data.success) {
        const sent = res.data.data;
        // If it was in the active thread, append to messages
        if (emailPayload.threadId && emailPayload.threadId === get().activeThreadId) {
          set((state) => ({
            activeThreadMessages: [...state.activeThreadMessages, sent],
          }));
        }
        return { success: true, data: sent };
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message;
      return { success: false, error: msg };
    }
  },
}));
