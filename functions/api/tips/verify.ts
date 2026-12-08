import { jsonResponse } from '../../_lib/auth';
import { CHAINS } from '../../_lib/chains';
import { getSql } from '../../_lib/db';
import type { Env, SupportedChain } from '../../_lib/types';
import { verifyAndPriceTip } from '../../_lib/verifyTx';

interface VerifyBody {
  username: string;
  txHash: string;
  chain: SupportedChain;
  senderName?: string;
  message?: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: VerifyBody;
  try {
    body = (await request.json()) as VerifyBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const username = (body.username || '').trim().toLowerCase();
  const rawTxHash = (body.txHash || '').trim();
  const chain = body.chain;

  if (!username || !rawTxHash || !chain || !CHAINS[chain]) {
    return jsonResponse({ error: 'username, chain, and txHash are required' }, 400);
  }

  const txHash =
    CHAINS[chain].kind === 'evm' || CHAINS[chain].kind === 'bitcoin'
      ? rawTxHash.toLowerCase()
      : rawTxHash;

  const sql = getSql(env);

  // Prevent replay of already recorded txHash on this chain
  const existing = await sql`
    SELECT id FROM tips WHERE chain = ${chain} AND LOWER(tx_hash) = ${txHash.toLowerCase()} LIMIT 1
  `;
  if (existing.length > 0) {
    return jsonResponse({ error: 'This transaction hash has already been claimed' }, 409);
  }

  const users = await sql`
    SELECT id, username, evm_address, solana_address, algorand_address, btc_address
    FROM users
    WHERE LOWER(username) = ${username}
    LIMIT 1
  `;
  if (users.length === 0) {
    return jsonResponse({ error: 'Creator not found' }, 404);
  }

  const recipient = users[0];

  try {
    const verified = await verifyAndPriceTip({
      chain,
      txHash,
      evmAddress: (recipient.evm_address as string) || '',
      solanaAddress: (recipient.solana_address as string) || '',
      algorandAddress: (recipient.algorand_address as string) || '',
      btcAddress: (recipient.btc_address as string) || '',
    });

    const senderName = (body.senderName || '').trim().slice(0, 48);
    const message = (body.message || '').trim().slice(0, 280);

    await sql`
      INSERT INTO tips (
        recipient_id, tx_hash, chain, token_symbol, token_amount, usd_amount,
        sender_address, sender_name, message
      )
      VALUES (
        ${recipient.id},
        ${verified.txHash},
        ${verified.chain},
        ${verified.tokenSymbol},
        ${verified.tokenAmount},
        ${verified.usdAmount},
        ${verified.senderAddress},
        ${senderName},
        ${message}
      )
    `;

    return jsonResponse({
      ok: true,
      recipientUsername: recipient.username,
      chain: verified.chain,
      txHash: verified.txHash,
      tokenSymbol: verified.tokenSymbol,
      tokenAmount: verified.tokenAmount,
      usdAmount: verified.usdAmount,
      explorerUrl: `${CHAINS[verified.chain].explorerTxBase}${verified.txHash}`,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Transaction verification failed';
    return jsonResponse({ error: msg }, 400);
  }
};
