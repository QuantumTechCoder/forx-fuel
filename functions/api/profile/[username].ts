import { jsonResponse } from '../../_lib/auth';
import { getSql } from '../../_lib/db';
import { DEFAULT_BLOCKS, DEFAULT_THEME } from '../../_lib/defaults';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  try {
    const username = String(params.username || '').trim().toLowerCase();
    if (!username) {
      return jsonResponse({ error: 'Username is required' }, 400);
    }

    const sql = getSql(env);
    const rows = await sql`
      SELECT u.id, u.username, u.display_name, u.avatar_url, u.bio,
             u.evm_address, u.solana_address, u.algorand_address, u.btc_address,
             p.theme_json, p.blocks_json, p.custom_css
      FROM users u
      LEFT JOIN profile_configs p ON p.user_id = u.id
      WHERE LOWER(u.username) = ${username}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return jsonResponse({ error: 'Creator not found' }, 404);
    }

    const user = rows[0];
    const [statsRows, recentTips] = await Promise.all([
      sql`
        SELECT COALESCE(SUM(usd_amount), 0)::float AS total_usd,
               COUNT(*)::int AS tip_count
        FROM tips
        WHERE recipient_id = ${user.id}
      `,
      sql`
        SELECT id, tx_hash, chain, token_symbol, token_amount::float AS token_amount,
               usd_amount::float AS usd_amount, sender_address, sender_name, message, verified_at
        FROM tips
        WHERE recipient_id = ${user.id}
        ORDER BY verified_at DESC
        LIMIT 12
      `,
    ]);

    return jsonResponse({
      profile: {
        username: user.username,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        bio: user.bio,
        evmAddress: user.evm_address,
        solanaAddress: user.solana_address,
        algorandAddress: user.algorand_address,
        btcAddress: user.btc_address,
        theme: { ...DEFAULT_THEME, ...((user.theme_json as Record<string, unknown>) || {}) },
        blocks: Array.isArray(user.blocks_json) ? user.blocks_json : DEFAULT_BLOCKS,
        customCss: user.custom_css || '',
        stats: {
          totalUsd: statsRows[0]?.total_usd ?? 0,
          tipCount: statsRows[0]?.tip_count ?? 0,
        },
        recentTips: recentTips.map((t) => ({
          id: t.id,
          txHash: t.tx_hash,
          chain: t.chain,
          tokenSymbol: t.token_symbol,
          tokenAmount: t.token_amount,
          usdAmount: t.usd_amount,
          senderAddress: t.sender_address,
          senderName: t.sender_name,
          message: t.message,
          verifiedAt: t.verified_at,
        })),
      },
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
};
