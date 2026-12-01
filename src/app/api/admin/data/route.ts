import { adminDb, handle, requireAdmin } from '@/lib/server/core';

export const dynamic = 'force-dynamic';

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const db = adminDb();
  const [b, k, u] = await Promise.all([db.collection('bookings').get(), db.collection('blockedSlots').get(), db.collection('users').get()]);
  return {
    bookings: b.docs.map((d) => d.data()),
    blocks: k.docs.map((d) => d.data()),
    clients: u.docs.map((d) => d.data()).filter((x) => x.role !== 'admin'), // sin contraseñas: nunca se guardan
  };
});
