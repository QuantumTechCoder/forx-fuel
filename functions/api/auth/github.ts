import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.GITHUB_CLIENT_ID) {
    return new Response('GITHUB_CLIENT_ID is not configured', { status: 500 });
  }

  const url = new URL(request.url);
  const origin = (env.APP_URL || url.origin).trim().replace(/\/+$/, '');
  const redirectUri = `${origin}/api/auth/callback`;
  const state = crypto.randomUUID();

  const ghUrl = new URL('https://github.com/login/oauth/authorize');
  ghUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID.trim());
  ghUrl.searchParams.set('redirect_uri', redirectUri);
  ghUrl.searchParams.set('scope', 'read:user user:email');
  ghUrl.searchParams.set('state', state);

  const isSecure = origin.startsWith('https://');
  const stateCookie = [
    `forxfuel_oauth_state=${encodeURIComponent(state)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=600',
    ...(isSecure ? ['Secure'] : []),
  ].join('; ');

  return new Response(null, {
    status: 302,
    headers: {
      Location: ghUrl.toString(),
      'Set-Cookie': stateCookie,
    },
  });
};
