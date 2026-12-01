import { auth } from './firebase';

export async function api<T = any>(path: string, opts: { method?: string; body?: any } = {}): Promise<T> {
  const u = auth.currentUser;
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
