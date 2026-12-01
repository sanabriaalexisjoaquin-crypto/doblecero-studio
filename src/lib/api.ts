import { auth } from './firebase';
import type { User } from 'firebase/auth';

export async function api<T = any>(path: string, opts: { method?: string; body?: any; user?: User | null } = {}): Promise<T> {
  const u = opts.user === undefined ? auth.currentUser : opts.user;
  const token = u ? await u.getIdToken() : null;
  const r = await fetch(path, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Error inesperado'), { data: j, status: r.status });
  return j;
}
