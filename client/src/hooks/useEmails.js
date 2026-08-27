import { useEmailStore } from '../store/emailStore';

export function useEmails() {
  const store = useEmailStore();
  return store;
}
