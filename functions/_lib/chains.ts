import type { SupportedChain } from './types';

export interface TokenSpec {
  symbol: string;
  decimals: number;
  address: string; // lowercase for EVM, base58 mint for Solana
  llamaId: string;
}

export interface ChainConfig {
  id: SupportedChain;
  name: string;
  kind: 'evm' | 'solana' | 'algorand' | 'bitcoin';
  chainId?: number;
  rpcUrl: string;
  rpcUrls?: string[];
  explorerTxBase: string;
  nativeSymbol: string;
  nativeDecimals: number;
  nativeLlamaId: string;
  nativeCoingeckoId: string;
  tokens: TokenSpec[];
}

export const CHAINS: Record<SupportedChain, ChainConfig> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    kind: 'evm',
    chainId: 1,
    rpcUrl: 'https://eth.llamarpc.com',
    rpcUrls: [
      'https://eth.llamarpc.com',
      'https://1rpc.io/eth',
      'https://cloudflare-eth.com',
    ],
    explorerTxBase: 'https://etherscan.io/tx/',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:ethereum',
    nativeCoingeckoId: 'ethereum',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
        llamaId: 'coingecko:usd-coin',
      },
      {
        symbol: 'USDT',
        decimals: 6,
        address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
        llamaId: 'coingecko:tether',
      },
    ],
  },
  base: {
    id: 'base',
    name: 'Base',
    kind: 'evm',
    chainId: 8453,
    rpcUrl: 'https://mainnet.base.org',
    rpcUrls: [
      'https://mainnet.base.org',
      'https://1rpc.io/base',
      'https://base.llamarpc.com',
    ],
    explorerTxBase: 'https://basescan.org/tx/',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:ethereum',
    nativeCoingeckoId: 'ethereum',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
        llamaId: 'coingecko:usd-coin',
      },
    ],
  },
  arbitrum: {
    id: 'arbitrum',
    name: 'Arbitrum',
    kind: 'evm',
    chainId: 42161,
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    rpcUrls: [
      'https://arb1.arbitrum.io/rpc',
      'https://1rpc.io/arb',
      'https://arbitrum.llamarpc.com',
    ],
    explorerTxBase: 'https://arbiscan.io/tx/',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:ethereum',
    nativeCoingeckoId: 'ethereum',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '0xaf88d065e77c8cc2239327c5edb3a432268e5831',
        llamaId: 'coingecko:usd-coin',
      },
      {
        symbol: 'USDT',
        decimals: 6,
        address: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9',
        llamaId: 'coingecko:tether',
      },
    ],
  },
  optimism: {
    id: 'optimism',
    name: 'Optimism',
    kind: 'evm',
    chainId: 10,
    rpcUrl: 'https://mainnet.optimism.io',
    rpcUrls: [
      'https://mainnet.optimism.io',
      'https://1rpc.io/op',
      'https://optimism.llamarpc.com',
    ],
    explorerTxBase: 'https://optimistic.etherscan.io/tx/',
    nativeSymbol: 'ETH',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:ethereum',
    nativeCoingeckoId: 'ethereum',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '0x0b2c639c533813f4aa9d7837caf62653d097ff85',
        llamaId: 'coingecko:usd-coin',
      },
    ],
  },
  polygon: {
    id: 'polygon',
    name: 'Polygon',
    kind: 'evm',
    chainId: 137,
    rpcUrl: 'https://polygon-rpc.com',
    rpcUrls: [
      'https://polygon-rpc.com',
      'https://1rpc.io/matic',
      'https://polygon.llamarpc.com',
    ],
    explorerTxBase: 'https://polygonscan.com/tx/',
    nativeSymbol: 'POL',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:polygon-ecosystem-token',
    nativeCoingeckoId: 'polygon-ecosystem-token',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359',
        llamaId: 'coingecko:usd-coin',
      },
      {
        symbol: 'USDT',
        decimals: 6,
        address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f',
        llamaId: 'coingecko:tether',
      },
    ],
  },
  bsc: {
    id: 'bsc',
    name: 'BNB Chain',
    kind: 'evm',
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed.binance.org',
    rpcUrls: [
      'https://bsc-dataseed.binance.org',
      'https://1rpc.io/bnb',
      'https://bsc.llamarpc.com',
    ],
    explorerTxBase: 'https://bscscan.com/tx/',
    nativeSymbol: 'BNB',
    nativeDecimals: 18,
    nativeLlamaId: 'coingecko:binancecoin',
    nativeCoingeckoId: 'binancecoin',
    tokens: [
      {
        symbol: 'USDT',
        decimals: 18,
        address: '0x55d398326f99059ff775485246999027b3197955',
        llamaId: 'coingecko:tether',
      },
      {
        symbol: 'USDC',
        decimals: 18,
        address: '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d',
        llamaId: 'coingecko:usd-coin',
      },
    ],
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    kind: 'solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerTxBase: 'https://solscan.io/tx/',
    nativeSymbol: 'SOL',
    nativeDecimals: 9,
    nativeLlamaId: 'coingecko:solana',
    nativeCoingeckoId: 'solana',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        llamaId: 'coingecko:usd-coin',
      },
      {
        symbol: 'USDT',
        decimals: 6,
        address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
        llamaId: 'coingecko:tether',
      },
    ],
  },
  algorand: {
    id: 'algorand',
    name: 'Algorand',
    kind: 'algorand',
    rpcUrl: 'https://mainnet-idx.algonode.cloud/v2/transactions/',
    explorerTxBase: 'https://allo.info/tx/',
    nativeSymbol: 'ALGO',
    nativeDecimals: 6,
    nativeLlamaId: 'coingecko:algorand',
    nativeCoingeckoId: 'algorand',
    tokens: [
      {
        symbol: 'USDC',
        decimals: 6,
        address: '31566704',
        llamaId: 'coingecko:usd-coin',
      },
      {
        symbol: 'USDT',
        decimals: 6,
        address: '312769',
        llamaId: 'coingecko:tether',
      },
    ],
  },
  bitcoin: {
    id: 'bitcoin',
    name: 'Bitcoin',
    kind: 'bitcoin',
    rpcUrl: 'https://mempool.space/api/tx/',
    explorerTxBase: 'https://mempool.space/tx/',
    nativeSymbol: 'BTC',
    nativeDecimals: 8,
    nativeLlamaId: 'coingecko:bitcoin',
    nativeCoingeckoId: 'bitcoin',
    tokens: [],
  },
};
