import { CHAINS, type ChainConfig } from './chains';
import type { SupportedChain } from './types';

const ERC20_TRANSFER_TOPIC =
  '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

export interface VerifiedTipResult {
  chain: SupportedChain;
  txHash: string;
  tokenSymbol: string;
  tokenAmount: number;
  usdAmount: number;
  senderAddress: string;
}

function formatUnits(raw: bigint, decimals: number): number {
  const divisor = 10n ** BigInt(decimals);
  const whole = raw / divisor;
  const frac = raw % divisor;
  const fracStr = frac.toString().padStart(decimals, '0').slice(0, 8);
  return parseFloat(`${whole.toString()}.${fracStr}`);
}

async function rpcCall<T>(
  rpcUrls: string | string[],
  method: string,
  params: unknown[]
): Promise<T> {
  const urls = Array.isArray(rpcUrls) ? rpcUrls : [rpcUrls];
  let lastError: Error | null = null;

  for (const rpcUrl of urls) {
    try {
      const res = await fetch(rpcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'ForxFuel/1.0',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      if (!res.ok) {
        lastError = new Error(`RPC HTTP error (${res.status})`);
        continue;
      }
      const data = (await res.json()) as { result?: T; error?: { message?: string } };
      if (data.error) {
        lastError = new Error(data.error.message || 'RPC returned an error');
        continue;
      }
      return data.result as T;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('RPC fetch failed');
    }
  }

  throw lastError || new Error('All RPC endpoints failed');
}

export async function fetchUsdPrice(llamaId: string, coingeckoId?: string): Promise<number> {
  try {
    const res = await fetch(`https://coins.llama.fi/prices/current/${encodeURIComponent(llamaId)}`);
    if (res.ok) {
      const data = (await res.json()) as {
        coins?: Record<string, { price?: number }>;
      };
      const price = data.coins?.[llamaId]?.price;
      if (typeof price === 'number' && price > 0) return price;
    }
  } catch {
    // fallback below
  }

  if (coingeckoId) {
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coingeckoId)}&vs_currencies=usd`
      );
      if (res.ok) {
        const data = (await res.json()) as Record<string, { usd?: number }>;
        const price = data[coingeckoId]?.usd;
        if (typeof price === 'number' && price > 0) return price;
      }
    } catch {
      // handled below
    }
  }

  if (llamaId.includes('usd-coin') || llamaId.includes('tether')) {
    return 1;
  }

  throw new Error('Unable to fetch live USD price for token');
}

interface EvmTx {
  from: string;
  to: string | null;
  value: string;
}

interface EvmLog {
  address: string;
  topics: string[];
  data: string;
}

interface EvmReceipt {
  status: string;
  from: string;
  to: string | null;
  logs: EvmLog[];
}

async function verifyEvmTip(
  chainCfg: ChainConfig,
  txHash: string,
  recipientAddress: string
): Promise<{ tokenSymbol: string; tokenAmount: number; senderAddress: string; llamaId: string; coingeckoId?: string }> {
  const normalizedRecipient = recipientAddress.trim().toLowerCase();
  if (!/^0x[a-f0-9]{40}$/.test(normalizedRecipient)) {
    throw new Error('Creator has not configured a valid EVM payout address');
  }

  const endpoints = chainCfg.rpcUrls && chainCfg.rpcUrls.length > 0 ? chainCfg.rpcUrls : [chainCfg.rpcUrl];
  const [tx, receipt] = await Promise.all([
    rpcCall<EvmTx | null>(endpoints, 'eth_getTransactionByHash', [txHash]),
    rpcCall<EvmReceipt | null>(endpoints, 'eth_getTransactionReceipt', [txHash]),
  ]);

  if (!tx || !receipt) {
    throw new Error('Transaction not found or still pending on-chain. Wait a few seconds and try again.');
  }

  if (receipt.status !== '0x1') {
    throw new Error('Transaction failed on-chain');
  }

  const senderAddress = tx.from || receipt.from || '';

  // 1. Check native transfer directly to recipient
  if (tx.to && tx.to.toLowerCase() === normalizedRecipient && tx.value && BigInt(tx.value) > 0n) {
    const amount = formatUnits(BigInt(tx.value), chainCfg.nativeDecimals);
    return {
      tokenSymbol: chainCfg.nativeSymbol,
      tokenAmount: amount,
      senderAddress,
      llamaId: chainCfg.nativeLlamaId,
      coingeckoId: chainCfg.nativeCoingeckoId,
    };
  }

  // 2. Check supported ERC-20 Transfer logs to recipient
  const paddedRecipient = '0x000000000000000000000000' + normalizedRecipient.slice(2);
  for (const log of receipt.logs || []) {
    if (
      log.topics?.[0]?.toLowerCase() === ERC20_TRANSFER_TOPIC &&
      log.topics?.[2]?.toLowerCase() === paddedRecipient
    ) {
      const token = chainCfg.tokens.find((t) => t.address.toLowerCase() === log.address.toLowerCase());
      if (token) {
        const rawAmount = BigInt(log.data || '0x0');
        if (rawAmount > 0n) {
          return {
            tokenSymbol: token.symbol,
            tokenAmount: formatUnits(rawAmount, token.decimals),
            senderAddress,
            llamaId: token.llamaId,
          };
        }
      }
    }
  }

  throw new Error(
    `Transaction does not transfer ${chainCfg.nativeSymbol} or supported stablecoins to this creator's ${chainCfg.name} address`
  );
}

interface SolanaTxResult {
  meta: {
    err: unknown;
    preBalances: number[];
    postBalances: number[];
    preTokenBalances?: Array<{
      accountIndex: number;
      mint: string;
      owner?: string;
      uiTokenAmount: { uiAmount: number | null; amount: string; decimals: number };
    }>;
    postTokenBalances?: Array<{
      accountIndex: number;
      mint: string;
      owner?: string;
      uiTokenAmount: { uiAmount: number | null; amount: string; decimals: number };
    }>;
  } | null;
  transaction: {
    message: {
      accountKeys: Array<{ pubkey: string } | string>;
    };
  };
}

async function verifySolanaTip(
  chainCfg: ChainConfig,
  txHash: string,
  recipientAddress: string
): Promise<{ tokenSymbol: string; tokenAmount: number; senderAddress: string; llamaId: string; coingeckoId?: string }> {
  const trimmedRecipient = recipientAddress.trim();
  if (!trimmedRecipient || trimmedRecipient.length < 32) {
    throw new Error('Creator has not configured a valid Solana payout address');
  }

  const result = await rpcCall<SolanaTxResult | null>(chainCfg.rpcUrl, 'getTransaction', [
    txHash,
    { encoding: 'jsonParsed', commitment: 'finalized', maxSupportedTransactionVersion: 0 },
  ]);

  if (!result || !result.meta) {
    throw new Error('Solana transaction not found or not yet finalized. Please retry in a few seconds.');
  }

  if (result.meta.err !== null) {
    throw new Error('Solana transaction failed on-chain');
  }

  const keys = result.transaction.message.accountKeys.map((k) =>
    typeof k === 'string' ? k : k.pubkey
  );
  const senderAddress = keys[0] || '';
  const recipientIdx = keys.findIndex((k) => k === trimmedRecipient);

  // 1. Check native SOL delta
  if (recipientIdx >= 0) {
    const pre = BigInt(result.meta.preBalances[recipientIdx] ?? 0);
    const post = BigInt(result.meta.postBalances[recipientIdx] ?? 0);
    if (post > pre) {
      const amount = formatUnits(post - pre, chainCfg.nativeDecimals);
      return {
        tokenSymbol: chainCfg.nativeSymbol,
        tokenAmount: amount,
        senderAddress,
        llamaId: chainCfg.nativeLlamaId,
        coingeckoId: chainCfg.nativeCoingeckoId,
      };
    }
  }

  // 2. Check SPL token delta for supported mints
  const postTokens = result.meta.postTokenBalances || [];
  const preTokens = result.meta.preTokenBalances || [];
  for (const postTok of postTokens) {
    if (postTok.owner !== trimmedRecipient) continue;
    const token = chainCfg.tokens.find((t) => t.address === postTok.mint);
    if (!token) continue;

    const preTok = preTokens.find((p) => p.accountIndex === postTok.accountIndex);
    const preRaw = BigInt(preTok?.uiTokenAmount?.amount || '0');
    const postRaw = BigInt(postTok.uiTokenAmount?.amount || '0');
    if (postRaw > preRaw) {
      return {
        tokenSymbol: token.symbol,
        tokenAmount: formatUnits(postRaw - preRaw, token.decimals),
        senderAddress,
        llamaId: token.llamaId,
      };
    }
  }

  throw new Error('Solana transaction did not transfer SOL or USDC/USDT to this creator');
}

interface AlgorandTxResponse {
  transaction?: {
    sender?: string;
    'confirmed-round'?: number;
    'payment-transaction'?: {
      receiver?: string;
      amount?: number;
    };
    'asset-transfer-transaction'?: {
      'asset-id'?: number;
      receiver?: string;
      amount?: number;
    };
  };
}

async function verifyAlgorandTip(
  chainCfg: ChainConfig,
  txHash: string,
  recipientAddress: string
): Promise<{ tokenSymbol: string; tokenAmount: number; senderAddress: string; llamaId: string; coingeckoId?: string }> {
  const trimmedRecipient = recipientAddress.trim().toUpperCase();
  if (!/^[A-Z2-7]{58}$/.test(trimmedRecipient)) {
    throw new Error('Creator has not configured a valid Algorand payout address');
  }

  const res = await fetch(`${chainCfg.rpcUrl}${encodeURIComponent(txHash)}`);
  if (!res.ok) {
    throw new Error('Algorand transaction not found. Wait a few seconds and try again.');
  }

  const data = (await res.json()) as AlgorandTxResponse;
  const tx = data.transaction;
  if (!tx || !tx['confirmed-round']) {
    throw new Error('Algorand transaction not confirmed yet');
  }

  const senderAddress = tx.sender || '';
  const payment = tx['payment-transaction'];
  if (payment && payment.receiver?.toUpperCase() === trimmedRecipient && (payment.amount ?? 0) > 0) {
    return {
      tokenSymbol: chainCfg.nativeSymbol,
      tokenAmount: formatUnits(BigInt(payment.amount!), chainCfg.nativeDecimals),
      senderAddress,
      llamaId: chainCfg.nativeLlamaId,
      coingeckoId: chainCfg.nativeCoingeckoId,
    };
  }

  const assetTx = tx['asset-transfer-transaction'];
  if (assetTx && assetTx.receiver?.toUpperCase() === trimmedRecipient && (assetTx.amount ?? 0) > 0) {
    const token = chainCfg.tokens.find((t) => t.address === String(assetTx['asset-id']));
    if (token) {
      return {
        tokenSymbol: token.symbol,
        tokenAmount: formatUnits(BigInt(assetTx.amount!), token.decimals),
        senderAddress,
        llamaId: token.llamaId,
      };
    }
  }

  throw new Error('Algorand transaction did not transfer ALGO or USDC/USDT to this creator');
}

interface BitcoinTxResponse {
  txid?: string;
  vin?: Array<{ prevout?: { scriptpubkey_address?: string } }>;
  vout?: Array<{ scriptpubkey_address?: string; value?: number }>;
  status?: { confirmed?: boolean };
}

async function verifyBitcoinTip(
  chainCfg: ChainConfig,
  txHash: string,
  recipientAddress: string
): Promise<{ tokenSymbol: string; tokenAmount: number; senderAddress: string; llamaId: string; coingeckoId?: string }> {
  const trimmedRecipient = recipientAddress.trim();
  if (!/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(trimmedRecipient)) {
    throw new Error('Creator has not configured a valid Bitcoin payout address');
  }

  const res = await fetch(`${chainCfg.rpcUrl}${encodeURIComponent(txHash)}`);
  if (!res.ok) {
    throw new Error('Bitcoin transaction not found. Wait a moment and try again.');
  }

  const tx = (await res.json()) as BitcoinTxResponse;
  if (!tx.status?.confirmed) {
    throw new Error('Bitcoin transaction is not confirmed yet. Wait for 1 confirmation and retry.');
  }

  let totalSatoshis = 0n;
  for (const out of tx.vout || []) {
    if (out.scriptpubkey_address === trimmedRecipient && typeof out.value === 'number' && out.value > 0) {
      totalSatoshis += BigInt(out.value);
    }
  }

  if (totalSatoshis <= 0n) {
    throw new Error('Bitcoin transaction did not send BTC to this creator');
  }

  const senderAddress = tx.vin?.[0]?.prevout?.scriptpubkey_address || '';
  return {
    tokenSymbol: chainCfg.nativeSymbol,
    tokenAmount: formatUnits(totalSatoshis, chainCfg.nativeDecimals),
    senderAddress,
    llamaId: chainCfg.nativeLlamaId,
    coingeckoId: chainCfg.nativeCoingeckoId,
  };
}

export async function verifyAndPriceTip(params: {
  chain: SupportedChain;
  txHash: string;
  evmAddress: string;
  solanaAddress: string;
  algorandAddress: string;
  btcAddress: string;
}): Promise<VerifiedTipResult> {
  const chainCfg = CHAINS[params.chain];
  if (!chainCfg) {
    throw new Error('Unsupported blockchain network');
  }

  const rawHash = params.txHash.trim();
  const txHash =
    chainCfg.kind === 'evm' || chainCfg.kind === 'bitcoin'
      ? rawHash.toLowerCase()
      : rawHash;
  let parsed: {
    tokenSymbol: string;
    tokenAmount: number;
    senderAddress: string;
    llamaId: string;
    coingeckoId?: string;
  };

  if (chainCfg.kind === 'evm') {
    parsed = await verifyEvmTip(chainCfg, txHash, params.evmAddress);
  } else if (chainCfg.kind === 'solana') {
    parsed = await verifySolanaTip(chainCfg, txHash, params.solanaAddress);
  } else if (chainCfg.kind === 'algorand') {
    parsed = await verifyAlgorandTip(chainCfg, txHash, params.algorandAddress);
  } else {
    parsed = await verifyBitcoinTip(chainCfg, txHash, params.btcAddress);
  }

  const usdPrice = await fetchUsdPrice(parsed.llamaId, parsed.coingeckoId);
  const usdAmount = Math.round(parsed.tokenAmount * usdPrice * 100) / 100;

  if (usdAmount <= 0) {
    throw new Error('Tip amount must be greater than $0.00');
  }

  return {
    chain: params.chain,
    txHash,
    tokenSymbol: parsed.tokenSymbol,
    tokenAmount: parsed.tokenAmount,
    usdAmount,
    senderAddress: parsed.senderAddress,
  };
}
