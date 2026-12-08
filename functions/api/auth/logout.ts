import { clearSessionCookie, getIsSecure, jsonResponse } from '../../_lib/auth';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const isSecure = getIsSecure(request, env);
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': clearSessionCookie(isSecure) }
  );
};
