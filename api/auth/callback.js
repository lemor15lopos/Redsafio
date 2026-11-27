// Paso 2: Discord devuelve un código; lo cambiamos por un token, comprobamos
// que el usuario está en el servidor (y tiene el rol, si lo configuras) y creamos la sesión.
import { getCookie, signSession } from '../../lib/session.js';

export const config = { runtime: 'edge' };

function denied(message) {
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Acceso denegado | RedSafio</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050505;color:#f7eaea;font-family:system-ui,sans-serif;text-align:center;padding:24px}
h1{color:#ff1e2d;font-size:2rem;margin-bottom:12px}
p{color:#b99a9a;max-width:460px;line-height:1.6}
a{display:inline-block;margin-top:22px;padding:12px 24px;border-radius:10px;background:#ff1e2d;color:#fff;text-decoration:none;font-weight:700}
</style></head><body><div>
<h1>Acceso denegado</h1><p>${message}</p>
<a href="/api/auth/login">Intentar de nuevo</a>
</div></body></html>`;
  return new Response(html, { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export default async function handler(req) {
  const url = new URL(req.url);
  const base = process.env.PUBLIC_URL || url.origin;
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = getCookie(req.headers.get('cookie'), 'oauth_state');

  if (!code || !state || !savedState || state !== savedState) {
    return denied('La sesión de inicio no es válida. Vuelve a intentarlo.');
  }

  // Intercambio del código por un token de acceso (aquí sí se usa el secreto)
  const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${base}/api/auth/callback`,
    }),
  });
  if (!tokenRes.ok) return denied('No se pudo verificar tu cuenta de Discord.');
  const { access_token } = await tokenRes.json();
  const auth = { Authorization: `Bearer ${access_token}` };

  const userRes = await fetch('https://discord.com/api/users/@me', { headers: auth });
  if (!userRes.ok) return denied('No se pudo leer tu perfil de Discord.');
  const user = await userRes.json();

  // Comprueba que el usuario es miembro del servidor de Discord
  const memberRes = await fetch(
    `https://discord.com/api/users/@me/guilds/${process.env.DISCORD_GUILD_ID}/member`,
    { headers: auth }
  );
  if (!memberRes.ok) {
    return denied('No estás en el servidor de Discord de RedSafio. Únete primero y vuelve a intentarlo.');
  }
  const member = await memberRes.json();

  // Comprueba el rol requerido (opcional)
  const requiredRole = process.env.DISCORD_ROLE_ID;
  if (requiredRole && !(member.roles || []).includes(requiredRole)) {
    return denied('Necesitas el rol requerido en Discord para entrar.');
  }

  const token = await signSession(
    {
      id: user.id,
      name: member.nick || user.global_name || user.username,
      avatar: user.avatar,
    },
    process.env.SESSION_SECRET,
    60 * 60 * 24 * 7 // 7 días
  );

  const headers = new Headers({ Location: '/' });
  headers.append('Set-Cookie', `session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
  headers.append('Set-Cookie', 'oauth_state=; Path=/; HttpOnly; Secure; Max-Age=0');
  return new Response(null, { status: 302, headers });
}
