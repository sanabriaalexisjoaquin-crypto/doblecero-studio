import { handle, readJson, requireAdmin } from '@/lib/server/core';
import { createBlock } from '@/lib/server/bookings';

export const POST = handle(async (req) => {
  await requireAdmin(req);
  const b = await readJson(req);
  return { block: await createBlock({ date: String(b.date), wholeDay: !!b.wholeDay, startMin: b.startMin, endMin: b.endMin, reason: b.reason, force: !!b.force }) };
});
