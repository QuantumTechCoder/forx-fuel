import { jsonResponse } from '../_lib/auth';
import type { Env } from '../_lib/types';

const COINS = [
  'coingecko:ethereum',
  'coingecko:solana',
  'coingecko:binancecoin',
  'coingecko:polygon-ecosystem-token',
  'coingecko:algorand',
  'coingecko:bitcoin',
  'coingecko:usd-coin',
  'coingecko:tether',
];

export const onRequestGet: PagesFunction<Env> = async () => {
  try {
    const res = await fetch(
      `https://coins.llama.fi/prices/current/${COINS.map(encodeURIComponent).join(',')}`
    );
    if (!res.ok) {
      throw new Error('Price feed unavailable');
    }
    const data = (await res.json()) as {
      coins?: Record<string, { price?: number }>;
    };
    const c = data.coins || {};
    return jsonResponse(
      {
        prices: {
          ETH: c['coingecko:ethereum']?.price ?? 0,
          SOL: c['coingecko:solana']?.price ?? 0,
          BNB: c['coingecko:binancecoin']?.price ?? 0,
          POL: c['coingecko:polygon-ecosystem-token']?.price ?? 0,
          ALGO: c['coingecko:algorand']?.price ?? 0,
          BTC: c['coingecko:bitcoin']?.price ?? 0,
          USDC: c['coingecko:usd-coin']?.price ?? 1,
          USDT: c['coingecko:tether']?.price ?? 1,
        },
      },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    );
  } catch {
    return jsonResponse({
      prices: { ETH: 0, SOL: 0, BNB: 0, POL: 0, USDC: 1, USDT: 1 },
    });
  }
};
