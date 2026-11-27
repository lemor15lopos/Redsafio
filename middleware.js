// Protege toda la web: sin sesión válida se redirige a Discord.
// Las rutas /api/auth/* quedan libres para poder iniciar sesión.
import { getCookie, verifySession } from './lib/session.js';

export const config = {
  matcher: ['/((?!api/auth|.*\\.png$).*)'],
};

export default async function middleware(request) {
  const token = getCookie(request.headers.get('cookie'), 'session');
  const session = await verifySession(token, process.env.SESSION_SECRET);
  if (session) return; // sesión válida: sigue normal

  return Response.redirect(new URL('/api/auth/login', request.url), 302);
}
