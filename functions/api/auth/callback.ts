import { buildSessionCookie, signSessionToken } from '../../_lib/auth';
import { getSql } from '../../_lib/db';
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
  const code = url.searchParams.get('code');
  const origin = env.APP_URL || url.origin;

  if (!code) {
    return Response.redirect(`${origin}/?error=missing_code`, 302);
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SESSION_SECRET) {
    return new Response('OAuth environment variables are not configured', { status: 500 });
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${origin}/api/auth/callback`,
    }),
  });

  const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string };
  if (!tokenData.access_token) {
    return Response.redirect(`${origin}/?error=oauth_failed`, 302);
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

  const githubId = String(ghUser.id);
  const cleanUsername = ghUser.login.toLowerCase().replace(/[^a-z0-9_-]/g, '');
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
    // Ensure unique username if another user claimed the same slug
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

  return new Response(null, {
    status: 302,
    headers: {
      Location: `${origin}/dashboard`,
      'Set-Cookie': buildSessionCookie(sessionToken, isSecure),
    },
  });
};
