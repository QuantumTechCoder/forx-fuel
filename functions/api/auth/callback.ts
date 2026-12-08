import { buildSessionCookie, getCookieValue, signSessionToken } from '../../_lib/auth';
import { ensureSchema, getSql } from '../../_lib/db';
import { DEFAULT_BLOCKS, DEFAULT_THEME } from '../../_lib/defaults';
import type { Env } from '../../_lib/types';

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const origin = (env.APP_URL || url.origin).trim().replace(/\/+$/, '');

  try {
    const code = url.searchParams.get('code');
    const returnedState = url.searchParams.get('state');
    const expectedState = getCookieValue(request, 'forxfuel_oauth_state');

    if (!code) {
      return Response.redirect(`${origin}/?error=missing_code`, 302);
    }

    if (!returnedState || !expectedState || returnedState !== expectedState) {
      return Response.redirect(`${origin}/?error=invalid_oauth_state`, 302);
    }

    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SESSION_SECRET) {
      return new Response(
        'Missing required environment variables: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, or SESSION_SECRET',
        { status: 500 }
      );
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'ForxFuel-App',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID.trim(),
        client_secret: env.GITHUB_CLIENT_SECRET.trim(),
        code,
        redirect_uri: `${origin}/api/auth/callback`,
      }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text();
      return new Response(`GitHub token exchange failed (${tokenRes.status}): ${errBody}`, {
        status: 502,
      });
    }

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };
    if (!tokenData.access_token) {
      return Response.redirect(
        `${origin}/?error=${encodeURIComponent(tokenData.error || 'oauth_failed')}`,
        302
      );
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ForxFuel-App',
      },
    });

    if (!userRes.ok) {
      return Response.redirect(`${origin}/?error=github_user_failed`, 302);
    }

    const ghUser = (await userRes.json()) as GitHubUser;
    const sql = getSql(env);
    await ensureSchema(sql);

    const githubId = String(ghUser.id);
    const cleanUsername = ghUser.login.toLowerCase().replace(/[^a-z0-9_-]/g, '') || `user${githubId.slice(-4)}`;
    const displayName = ghUser.name || ghUser.login;
    const avatarUrl = ghUser.avatar_url || '';
    const bio = ghUser.bio || '';

    const existing = await sql`
      SELECT id, username FROM users WHERE github_id = ${githubId} LIMIT 1
    `;

    let userId: string;
    let username: string;

    if (existing.length > 0) {
      userId = existing[0].id as string;
      username = existing[0].username as string;
      await sql`
        UPDATE users
        SET avatar_url = CASE WHEN avatar_url = '' THEN ${avatarUrl} ELSE avatar_url END,
            updated_at = NOW()
        WHERE id = ${userId}
      `;
    } else {
      const collision = await sql`
        SELECT id FROM users WHERE LOWER(username) = ${cleanUsername} LIMIT 1
      `;
      const finalUsername =
        collision.length > 0 ? `${cleanUsername}-${githubId.slice(-4)}` : cleanUsername;

      const inserted = await sql`
        INSERT INTO users (github_id, username, display_name, avatar_url, bio)
        VALUES (${githubId}, ${finalUsername}, ${displayName}, ${avatarUrl}, ${bio})
        RETURNING id, username
      `;
      userId = inserted[0].id as string;
      username = inserted[0].username as string;

      const defaultBlocks = DEFAULT_BLOCKS.map((b) =>
        b.id === 'links'
          ? { ...b, items: [{ label: 'GitHub', url: `https://github.com/${ghUser.login}` }] }
          : b
      );

      await sql`
        INSERT INTO profile_configs (user_id, theme_json, blocks_json, custom_css)
        VALUES (${userId}, ${JSON.stringify(DEFAULT_THEME)}::jsonb, ${JSON.stringify(defaultBlocks)}::jsonb, '')
        ON CONFLICT (user_id) DO NOTHING
      `;
    }

    const sessionToken = await signSessionToken({ userId, username }, env);
    const isSecure = origin.startsWith('https://');
    const clearStateCookie = [
      'forxfuel_oauth_state=',
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      'Max-Age=0',
      ...(isSecure ? ['Secure'] : []),
    ].join('; ');

    const headers = new Headers();
    headers.set('Location', `${origin}/dashboard`);
    headers.append('Set-Cookie', buildSessionCookie(sessionToken, isSecure));
    headers.append('Set-Cookie', clearStateCookie);

    return new Response(null, {
      status: 302,
      headers,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`ForxFuel Auth Callback Error: ${message}`, {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
};
