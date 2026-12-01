import { getUser, handle, readJson, HttpError } from '@/lib/server/core';
import { changeStatus, modifyBooking } from '@/lib/server/bookings';

// PATCH { action: 'cancel' | 'complete' | 'modify', ...datos }
export const PATCH = handle(async (req, { params }) => {
  const u = await getUser(req);
  const b = await readJson(req);
  const id = params.id;
  const admin = u.admin === true;
  if (b.action === 'cancel' || b.action === 'complete') {
    const booking = await changeStatus(id, b.action, { uid: u.uid, admin });
    return { booking };
  }
  if (b.action === 'modify') {
    if (!admin) throw new HttpError(403, 'Solo el administrador puede modificar reservas.');
    const booking = await modifyBooking(id, { date: String(b.date), startMin: Number(b.startMin), hours: b.hours });
    return { booking };
  }
  throw new HttpError(400, 'Acción inválida.');
});
