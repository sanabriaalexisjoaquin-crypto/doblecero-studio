import { adminDb, getUser, handle, HttpError, readJson } from '@/lib/server/core';

export const GET = handle(async (req) => {
  const user = await getUser(req);
  const snapshot = await adminDb().doc(`users/${user.uid}`).get();
  return { profile: snapshot.exists ? snapshot.data() : null };
});

export const POST = handle(async (req) => {
  const user = await getUser(req);
  const profileRef = adminDb().doc(`users/${user.uid}`);
  const profile = await adminDb().runTransaction(async (tx) => {
    const snapshot = await tx.get(profileRef);
    if (snapshot.exists) return snapshot.data();

    const nameParts = typeof user.name === 'string' ? user.name.trim().split(/\s+/).filter(Boolean) : [];
    const emailName = typeof user.email === 'string' ? user.email.split('@')[0] : '';
    const firstName = nameParts.shift() || emailName || 'Usuario';
    const lastName = nameParts.join(' ') || 'Pendiente';
    const createdProfile = {
      uid: user.uid,
      firstName,
      lastName,
      email: user.email || '',
      phone: '',
      artistName: '',
      role: user.admin === true ? 'admin' : 'client',
      createdAt: new Date().toISOString(),
    };
    tx.create(profileRef, createdProfile);
    return createdProfile;
  });
  return { profile };
});

export const PATCH = handle(async (req) => {
  const user = await getUser(req);
  const body = await readJson(req);
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
  const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const artistName = typeof body.artistName === 'string' ? body.artistName.trim() : '';

  if (firstName.length < 2 || lastName.length < 2)
    throw new HttpError(400, 'Nombre y apellido son obligatorios.');
  if (!/^\+?[0-9][0-9\s-]{7,15}$/.test(phone))
    throw new HttpError(400, 'Teléfono inválido.');
  if (artistName.length > 100)
    throw new HttpError(400, 'El nombre artístico no puede superar los 100 caracteres.');

  const profile = adminDb().doc(`users/${user.uid}`);
  await adminDb().runTransaction(async (tx) => {
    const snapshot = await tx.get(profile);
    if (snapshot.exists) {
      tx.update(profile, { firstName, lastName, phone, artistName });
      return;
    }
    tx.create(profile, {
      uid: user.uid,
      firstName,
      lastName,
      email: user.email || '',
      phone,
      artistName,
      role: user.admin === true ? 'admin' : 'client',
      createdAt: new Date().toISOString(),
    });
  });
  return { ok: true };
});
