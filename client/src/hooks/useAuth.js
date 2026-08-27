import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { user, token, integration, isAuthenticated, isLoading, error, initAuth, loginDemo, logout, updatePreferences } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return {
    user,
    token,
    integration,
    isAuthenticated,
    isLoading,
    error,
    loginDemo,
    logout,
    updatePreferences,
  };
}
