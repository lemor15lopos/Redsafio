# RedSafio: web con inicio de sesión de Discord

## 1. Crear la aplicación en Discord
1. Entra en https://discord.com/developers/applications y pulsa **New Application**.
2. En **OAuth2**, copia el **Client ID** y pulsa **Reset Secret** para obtener el **Client Secret**.
3. En **OAuth2 → Redirects**, añade:
   - `https://TU-PROYECTO.vercel.app/api/auth/callback`
   - Si usas dominio propio, añade también `https://tu-dominio.com/api/auth/callback`.
4. Para el ID del servidor: activa el **Modo desarrollador** en Discord (Ajustes → Avanzado) y haz clic derecho en el servidor → **Copiar ID**.
5. Para el ID del rol (opcional): en Ajustes del servidor → Roles, clic derecho en el rol → **Copiar ID**.

## 2. Subir a Vercel
1. Sube esta carpeta a un repositorio de GitHub (o usa `vercel` desde la terminal).
2. En Vercel: **Add New → Project** e importa el repositorio. No hace falta configurar build.

## 3. Variables de entorno (Settings → Environment Variables)
| Variable | Valor |
|---|---|
| `DISCORD_CLIENT_ID` | Client ID de la aplicación |
| `DISCORD_CLIENT_SECRET` | Client Secret (no lo compartas) |
| `DISCORD_GUILD_ID` | ID de tu servidor de Discord |
| `DISCORD_ROLE_ID` | ID del rol requerido (déjalo vacío para exigir solo ser miembro) |
| `SESSION_SECRET` | Texto aleatorio largo. Genera uno con `openssl rand -hex 32` |
| `PUBLIC_URL` | `https://TU-PROYECTO.vercel.app` (o tu dominio propio, sin barra final) |

Después de añadirlas, haz **Redeploy** para que se apliquen.

## 4. Probar
Abre la web: debería llevarte a Discord, y después a la portada si cumples los requisitos. Si no, verás la pantalla de acceso denegado.

## Notas
- Los datos de sesión van en una cookie firmada (HttpOnly). El Client Secret solo se usa en el servidor.
- Para cerrar sesión: `/api/auth/logout`.
