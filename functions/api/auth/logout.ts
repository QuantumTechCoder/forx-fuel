import { clearSessionCookie, jsonResponse } from '../../_lib/auth';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  const isSecure = new URL(request.url).protocol === 'https:';
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': clearSessionCookie(isSecure) }
  );
};
