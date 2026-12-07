import type { SupportedChain } from '../types';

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
  },
];

export const CHAIN_MAP: Record<SupportedChain, FrontendChainMeta> = CHAIN_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SupportedChain, FrontendChainMeta>
);
