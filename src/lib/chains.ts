import type { SupportedChain } from '../types';

export interface FrontendTokenSpec {
  symbol: string;
  decimals: number;
  address?: string; // undefined for native coin
  isNative?: boolean;
}

export interface FrontendChainMeta {
  id: SupportedChain;
  name: string;
  kind: 'evm' | 'solana' | 'algorand' | 'bitcoin';
  chainIdHex?: string;
  chainIdNum?: number;
  nativeSymbol: string;
  nativeName: string;
  nativeDecimals: number;
  rpcUrl: string;
  explorerTxBase: string;
  badgeColor: string;
  tokens: FrontendTokenSpec[];
}

export const CHAIN_LIST: FrontendChainMeta[] = [
  {
    id: 'base',
    name: 'Base',
    kind: 'evm',
    chainIdHex: '0x2105',
    chainIdNum: 8453,
    nativeSymbol: 'ETH',
    nativeName: 'Ethereum',
    nativeDecimals: 18,
    rpcUrl: 'https://base-rpc.publicnode.com',
    explorerTxBase: 'https://basescan.org/tx/',
    badgeColor: '#0052FF',
    tokens: [
      { symbol: 'ETH', decimals: 18, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' },
    ],
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    kind: 'evm',
    chainIdHex: '0x1',
    chainIdNum: 1,
    nativeSymbol: 'ETH',
    nativeName: 'Ethereum',
    nativeDecimals: 18,
    rpcUrl: 'https://ethereum-rpc.publicnode.com',
    explorerTxBase: 'https://etherscan.io/tx/',
    badgeColor: '#627EEA',
    tokens: [
      { symbol: 'ETH', decimals: 18, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' },
      { symbol: 'USDT', decimals: 6, address: '0xdac17f958d2ee523a2206206994597c13d831ec7' },
    ],
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum',
    kind: 'evm',
    chainIdHex: '0xa4b1',
    chainIdNum: 42161,
    nativeSymbol: 'ETH',
    nativeName: 'Ethereum',
    nativeDecimals: 18,
    rpcUrl: 'https://arbitrum-one-rpc.publicnode.com',
    explorerTxBase: 'https://arbiscan.io/tx/',
    badgeColor: '#28A0F0',
    tokens: [
      { symbol: 'ETH', decimals: 18, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '0xaf88d065e77c8cc2239327c5edb3a432268e5831' },
      { symbol: 'USDT', decimals: 6, address: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9' },
    ],
  },
  {
    id: 'optimism',
    name: 'Optimism',
    kind: 'evm',
    chainIdHex: '0xa',
    chainIdNum: 10,
    nativeSymbol: 'ETH',
    nativeName: 'Ethereum',
    nativeDecimals: 18,
    rpcUrl: 'https://optimism-rpc.publicnode.com',
    explorerTxBase: 'https://optimistic.etherscan.io/tx/',
    badgeColor: '#FF0420',
    tokens: [
      { symbol: 'ETH', decimals: 18, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '0x0b2c639c533813f4aa9d7837caf62653d097ff85' },
    ],
  },
  {
    id: 'polygon',
    name: 'Polygon',
    kind: 'evm',
    chainIdHex: '0x89',
    chainIdNum: 137,
    nativeSymbol: 'POL',
    nativeName: 'POL',
    nativeDecimals: 18,
    rpcUrl: 'https://polygon-bor-rpc.publicnode.com',
    explorerTxBase: 'https://polygonscan.com/tx/',
    badgeColor: '#8247E5',
    tokens: [
      { symbol: 'POL', decimals: 18, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359' },
      { symbol: 'USDT', decimals: 6, address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f' },
    ],
  },
  {
    id: 'bsc',
    name: 'BNB Chain',
    kind: 'evm',
    chainIdHex: '0x38',
    chainIdNum: 56,
    nativeSymbol: 'BNB',
    nativeName: 'BNB',
    nativeDecimals: 18,
    rpcUrl: 'https://bsc-rpc.publicnode.com',
    explorerTxBase: 'https://bscscan.com/tx/',
    badgeColor: '#F3BA2F',
    tokens: [
      { symbol: 'BNB', decimals: 18, isNative: true },
      { symbol: 'USDT', decimals: 18, address: '0x55d398326f99059ff775485246999027b3197955' },
      { symbol: 'USDC', decimals: 18, address: '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d' },
    ],
  },
  {
    id: 'solana',
    name: 'Solana',
    kind: 'solana',
    nativeSymbol: 'SOL',
    nativeName: 'Solana',
    nativeDecimals: 9,
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerTxBase: 'https://solscan.io/tx/',
    badgeColor: '#14F195',
    tokens: [
      { symbol: 'SOL', decimals: 9, isNative: true },
      { symbol: 'USDC', decimals: 6, address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
      { symbol: 'USDT', decimals: 6, address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB' },
    ],
  },
  {
    id: 'algorand',
    name: 'Algorand',
    kind: 'algorand',
    nativeSymbol: 'ALGO',
    nativeName: 'Algorand',
    nativeDecimals: 6,
    rpcUrl: 'https://mainnet-idx.algonode.cloud/v2/transactions/',
    explorerTxBase: 'https://allo.info/tx/',
    badgeColor: '#00D4AA',
    tokens: [
      { symbol: 'ALGO', decimals: 6, isNative: true },
      { symbol: 'USDC', decimals: 6, address: '31566704' },
      { symbol: 'USDT', decimals: 6, address: '312769' },
    ],
  },
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    kind: 'bitcoin',
    nativeSymbol: 'BTC',
    nativeName: 'Bitcoin',
    nativeDecimals: 8,
    rpcUrl: 'https://mempool.space/api/tx/',
    explorerTxBase: 'https://mempool.space/tx/',
    badgeColor: '#F7931A',
    tokens: [
      { symbol: 'BTC', decimals: 8, isNative: true },
    ],
  },
];

export const CHAIN_MAP: Record<SupportedChain, FrontendChainMeta> = CHAIN_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SupportedChain, FrontendChainMeta>
);
