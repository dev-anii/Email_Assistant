import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useEmailStore } from '../store/emailStore';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const socketRef = useRef(null);
  const { user, token } = useAuthStore();
  const { fetchThreads, fetchThreadMessages, activeThreadId } = useEmailStore();

  useEffect(() => {
    if (!token && !user) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      if (user?._id) {
        socket.emit('join:user', user._id);
      }
    });

    socket.on('email:updated', (data) => {
      // Re-fetch or refresh active thread
      fetchThreads();
      if (activeThreadId && data.threadId === activeThreadId) {
        fetchThreadMessages(activeThreadId);
      }
    });

    socket.on('email:sent', () => {
      fetchThreads();
    });

    return () => {
      socket.disconnect();
    };
  }, [token, user, fetchThreads, fetchThreadMessages, activeThreadId]);

  return socketRef.current;
}
