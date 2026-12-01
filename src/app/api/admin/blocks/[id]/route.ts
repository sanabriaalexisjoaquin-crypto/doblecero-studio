import { adminDb, handle, requireAdmin } from '@/lib/server/core';

export const DELETE = handle(async (req, { params }) => {
  await requireAdmin(req);
  await adminDb().doc(`blockedSlots/${params.id}`).delete();
  return { ok: true };
});
