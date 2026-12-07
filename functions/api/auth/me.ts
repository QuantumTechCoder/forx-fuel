import { getSessionUser, jsonResponse } from '../../_lib/auth';
import { getSql } from '../../_lib/db';
import { DEFAULT_BLOCKS, DEFAULT_THEME } from '../../_lib/defaults';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const session = await getSessionUser(request, env);
    if (!session) {
      return jsonResponse({ user: null }, 200);
    }

    const sql = getSql(env);
    const rows = await sql`
      SELECT u.id, u.username, u.display_name, u.avatar_url, u.bio,
             u.evm_address, u.solana_address, u.algorand_address, u.btc_address,
             p.theme_json, p.blocks_json, p.custom_css
      FROM users u
      LEFT JOIN profile_configs p ON p.user_id = u.id
      WHERE u.id = ${session.userId}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return jsonResponse({ user: null }, 200);
    }

    const row = rows[0];
    return jsonResponse({
      user: {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        avatarUrl: row.avatar_url,
        bio: row.bio,
        evmAddress: row.evm_address,
        solanaAddress: row.solana_address,
        algorandAddress: row.algorand_address,
        btcAddress: row.btc_address,
        theme: { ...DEFAULT_THEME, ...((row.theme_json as Record<string, unknown>) || {}) },
        blocks: Array.isArray(row.blocks_json) ? row.blocks_json : DEFAULT_BLOCKS,
        customCss: row.custom_css || '',
      },
    });
  } catch (err) {
    return jsonResponse({ user: null, error: err instanceof Error ? err.message : 'Server error' }, 200);
  }
};
