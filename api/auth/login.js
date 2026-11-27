// Paso 1: redirige al usuario a la pantalla de autorización de Discord
export const config = { runtime: 'edge' };

export default async function handler(req) {
  const base = process.env.PUBLIC_URL || new URL(req.url).origin;
  const state = crypto.randomUUID();

  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    redirect_uri: `${base}/api/auth/callback`,
    response_type: 'code',
    scope: 'identify guilds.members.read',
    state,
  });

  const headers = new Headers({ Location: `https://discord.com/oauth2/authorize?${params}` });
  headers.append(
    'Set-Cookie',
    `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  return new Response(null, { status: 302, headers });
}
