import { buildSessionCookie, getSessionUser, jsonResponse, signSessionToken } from '../../_lib/auth';
import { getSql } from '../../_lib/db';
import { sanitizeCustomCss } from '../../_lib/defaults';
import type { Env } from '../../_lib/types';

interface UpdateProfileBody {
  username?: string;
  displayName?: string;
  bio?: string;
  evmAddress?: string;
  solanaAddress?: string;
  algorandAddress?: string;
  btcAddress?: string;
  theme?: Record<string, unknown>;
  blocks?: unknown[];
  customCss?: string;
}

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const session = await getSessionUser(request, env);
  if (!session) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body: UpdateProfileBody;
  try {
    body = (await request.json()) as UpdateProfileBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const sql = getSql(env);

  const nextUsername = body.username
    ? body.username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '')
    : session.username;

  if (!nextUsername || nextUsername.length < 2 || nextUsername.length > 32) {
    return jsonResponse({ error: 'Username must be 2–32 characters (a-z, 0-9, -, _)' }, 400);
  }

  if (nextUsername !== session.username) {
    const taken = await sql`
      SELECT id FROM users WHERE LOWER(username) = ${nextUsername} AND id != ${session.userId} LIMIT 1
    `;
    if (taken.length > 0) {
      return jsonResponse({ error: 'Username is already taken' }, 409);
    }
  }

  const evmAddress = (body.evmAddress ?? '').trim();
  if (evmAddress && !/^0x[a-fA-F0-9]{40}$/.test(evmAddress)) {
    return jsonResponse({ error: 'Invalid EVM wallet address (must be 0x + 40 hex chars)' }, 400);
  }

  const solanaAddress = (body.solanaAddress ?? '').trim();
  if (solanaAddress && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(solanaAddress)) {
    return jsonResponse({ error: 'Invalid Solana wallet address' }, 400);
  }

  const algorandAddress = (body.algorandAddress ?? '').trim().toUpperCase();
  if (algorandAddress && !/^[A-Z2-7]{58}$/.test(algorandAddress)) {
    return jsonResponse({ error: 'Invalid Algorand wallet address (must be 58 base32 chars)' }, 400);
  }

  const btcAddress = (body.btcAddress ?? '').trim();
  if (btcAddress && !/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(btcAddress)) {
    return jsonResponse({ error: 'Invalid Bitcoin wallet address' }, 400);
  }

  const displayName = (body.displayName ?? nextUsername).trim().slice(0, 64);
  const bio = (body.bio ?? '').trim().slice(0, 500);
  const sanitizedCss = sanitizeCustomCss(body.customCss ?? '');

  await sql`
    UPDATE users
    SET username = ${nextUsername},
        display_name = ${displayName},
        bio = ${bio},
        evm_address = ${evmAddress},
        solana_address = ${solanaAddress},
        algorand_address = ${algorandAddress},
        btc_address = ${btcAddress},
        updated_at = NOW()
    WHERE id = ${session.userId}
  `;

  if (body.theme || body.blocks || body.customCss !== undefined) {
    await sql`
      INSERT INTO profile_configs (user_id, theme_json, blocks_json, custom_css, updated_at)
      VALUES (
        ${session.userId},
        ${JSON.stringify(body.theme ?? {})}::jsonb,
        ${JSON.stringify(body.blocks ?? [])}::jsonb,
        ${sanitizedCss},
        NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        theme_json = COALESCE(${body.theme ? JSON.stringify(body.theme) : null}::jsonb, profile_configs.theme_json),
        blocks_json = COALESCE(${body.blocks ? JSON.stringify(body.blocks) : null}::jsonb, profile_configs.blocks_json),
        custom_css = ${sanitizedCss},
        updated_at = NOW()
    `;
  }

  const extraHeaders: Record<string, string> = {};
  if (nextUsername !== session.username) {
    const token = await signSessionToken({ userId: session.userId, username: nextUsername }, env);
    const isSecure = new URL(request.url).protocol === 'https:';
    extraHeaders['Set-Cookie'] = buildSessionCookie(token, isSecure);
  }

  return jsonResponse({ ok: true, username: nextUsername }, 200, extraHeaders);
};
