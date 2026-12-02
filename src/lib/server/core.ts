import 'server-only';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';

export class HttpError extends Error {
  constructor(public status: number, message: string, public extra?: Record<string, any>) { super(message); }
}

function app() {
  if (getApps().length) return getApps()[0];
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: key } = process.env;
  if (!projectId || !clientEmail || !key)
    throw new HttpError(500, 'Falta configurar Firebase Admin: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL y FIREBASE_PRIVATE_KEY.');
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey: key.replace(/\\n/g, '\n') }) });
}
export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());

export function handle(fn: (req: Request, ctx: any) => Promise<any>) {
  return async (req: Request, ctx: any) => {
    try { return NextResponse.json(await fn(req, ctx)); }
    catch (e: any) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message, ...(e.extra || {}) }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
    }
  };
}

/** Verifica el ID token de Firebase enviado en Authorization: Bearer <token>. */
export async function getUser(req: Request) {
  const h = req.headers.get('authorization');
  if (!h?.startsWith('Bearer ')) throw new HttpError(401, 'Tenés que iniciar sesión.');
  const firebaseAuth = adminAuth();
  try { return await firebaseAuth.verifyIdToken(h.slice(7)); }
  catch (err) {
    const code = err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
      ? err.code
      : null;
    if (!code) throw err;
    console.error('Firebase ID token verification failed:', code);
    if (code === 'auth/id-token-expired')
      throw new HttpError(401, 'Tu sesión venció. Volvé a iniciar sesión.', { firebaseCode: code });
    if (!code.startsWith('auth/')) throw err;
    throw new HttpError(401, `No se pudo validar tu sesión (${code}). Volvé a iniciar sesión.`);
  }
}
/** El rol se verifica con Custom Claims firmadas por Firebase, nunca con datos del navegador. */
export async function requireAdmin(req: Request) {
  const u = await getUser(req);
  if (u.admin !== true) throw new HttpError(403, 'Acceso solo para administradores.');
  return u;
}
export async function readJson(req: Request) {
  try { return await req.json(); } catch { throw new HttpError(400, 'Cuerpo de la solicitud inválido.'); }
}
