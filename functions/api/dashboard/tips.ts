import { getSessionUser, jsonResponse } from '../../_lib/auth';
import { getSql } from '../../_lib/db';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const session = await getSessionUser(request, env);
  if (!session) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const sql = getSql(env);
  const [statsRows, tipRows] = await Promise.all([
    sql`
      SELECT COALESCE(SUM(usd_amount), 0)::float AS total_usd,
             COUNT(*)::int AS tip_count,
             COALESCE(MAX(usd_amount), 0)::float AS largest_usd
      FROM tips
      WHERE recipient_id = ${session.userId}
    `,
    sql`
      SELECT id, tx_hash, chain, token_symbol, token_amount::float AS token_amount,
             usd_amount::float AS usd_amount, sender_address, sender_name, message, verified_at
      FROM tips
      WHERE recipient_id = ${session.userId}
      ORDER BY verified_at DESC
      LIMIT 100
    `,
  ]);

  return jsonResponse({
    stats: {
      totalUsd: statsRows[0]?.total_usd ?? 0,
      tipCount: statsRows[0]?.tip_count ?? 0,
      largestUsd: statsRows[0]?.largest_usd ?? 0,
    },
    tips: tipRows.map((t) => ({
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
  });
};
