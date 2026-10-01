import { UserRole } from './types';

export interface UserSession {
  name: string;
  email: string;
  role: UserRole;
}

export function getSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  const isAuth = localStorage.getItem('gather_authenticated') === 'true';
  if (!isAuth) return null;

  return {
    name: localStorage.getItem('gather_user_name') || 'Shashank Singh',
    email: localStorage.getItem('gather_user_email') || 'shashank@gather.build',
    role: (localStorage.getItem('gather_user_role') as UserRole) || 'PARTICIPANT'
  };
}

export function setSession(user: { name: string; email: string; role: UserRole }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('gather_authenticated', 'true');
  localStorage.setItem('gather_user_name', user.name);
  localStorage.setItem('gather_user_email', user.email);
  localStorage.setItem('gather_user_role', user.role);
  window.dispatchEvent(new Event('storage'));
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('gather_authenticated');
  localStorage.removeItem('gather_user_name');
  localStorage.removeItem('gather_user_email');
  localStorage.removeItem('gather_user_role');
  window.dispatchEvent(new Event('storage'));
}
