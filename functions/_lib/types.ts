export interface Env {
  DATABASE_URL: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  SESSION_SECRET: string;
  APP_URL?: string;
}

export type SupportedChain =
  | 'ethereum'
  | 'base'
  | 'arbitrum'
  | 'optimism'
  | 'polygon'
  | 'bsc'
  | 'solana'
  | 'algorand'
  | 'bitcoin';

export interface SessionPayload {
  userId: string;
  username: string;
  exp: number;
}
