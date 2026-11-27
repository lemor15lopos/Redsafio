// Borra la sesión y vuelve a la portada (que te mandará a iniciar sesión de nuevo)
export const config = { runtime: 'edge' };

export default function handler() {
  const headers = new Headers({ Location: '/' });
  headers.append('Set-Cookie', 'session=; Path=/; HttpOnly; Secure; Max-Age=0');
  return new Response(null, { status: 302, headers });
}
