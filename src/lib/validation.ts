export interface RegisterValues { firstName: string; lastName: string; email: string; phone: string; artistName: string; password: string; confirm: string }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s-]{7,15}$/;
export function validateRegister(v: RegisterValues) {
  const e: Partial<Record<keyof RegisterValues, string>> = {};
  if (v.firstName.trim().length < 2) e.firstName = 'Ingresá tu nombre.';
  if (v.lastName.trim().length < 2) e.lastName = 'Ingresá tu apellido.';
  if (!EMAIL.test(v.email.trim())) e.email = 'Correo electrónico inválido.';
  if (!PHONE.test(v.phone.trim())) e.phone = 'Teléfono inválido (8 a 16 dígitos).';
  if (v.password.length < 8 || !/[a-z]/.test(v.password) || !/[A-Z]/.test(v.password) || !/[0-9]/.test(v.password))
    e.password = 'Mínimo 8 caracteres, con mayúscula, minúscula y número.';
  if (v.confirm !== v.password) e.confirm = 'Las contraseñas no coinciden.';
  return e;
}
export function authError(code: string) {
  const m: Record<string, string> = {
    'auth/email-already-in-use': 'Ese correo ya está registrado.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/wrong-password': 'Correo o contraseña incorrectos.',
    'auth/user-not-found': 'Correo o contraseña incorrectos.',
    'auth/too-many-requests': 'Demasiados intentos. Probá de nuevo en unos minutos.',
    'auth/network-request-failed': 'Error de conexión. Revisá tu internet.',
    'auth/weak-password': 'La contraseña es demasiado débil.',
    'auth/invalid-email': 'Correo electrónico inválido.',
    'auth/operation-not-allowed': 'Este método de inicio de sesión está desactivado. Habilitalo en Firebase Authentication.',
    'auth/unauthorized-domain': 'Este dominio no está autorizado en Firebase Authentication. Agregalo en Dominios autorizados.',
    'auth/invalid-api-key': 'La configuración de Firebase no es válida. Revisá la app web seleccionada en Firebase.',
    'auth/configuration-not-found': 'Firebase Authentication no está configurado para este proyecto.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes y volvé a intentar.',
    'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar el acceso.',
    'auth/cancelled-popup-request': 'Ya hay un acceso a Google abierto. Cerralo y volvé a intentar.',
    'auth/account-exists-with-different-credential': 'Ya existe una cuenta con ese correo. Iniciá sesión con el método que usaste al registrarte.',
  };
  return m[code] || (code ? `No se pudo autenticar (${code}). Revisá la configuración de Firebase.` : 'Ocurrió un error. Intentá nuevamente.');
}
