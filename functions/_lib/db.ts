import { neon } from '@neondatabase/serverless';
import type { Env } from './types';

export function getSql(env: Env) {
  const rawUrl = (env.DATABASE_URL || '').trim().replace(/^['"]|['"]$/g, '');
  if (!rawUrl) {
    throw new Error('DATABASE_URL is not configured');
  }
  return neon(rawUrl);
}

export async function ensureSchema(sql: ReturnType<typeof getSql>) {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      github_id TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      avatar_url TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      evm_address TEXT NOT NULL DEFAULT '',
      solana_address TEXT NOT NULL DEFAULT '',
      algorand_address TEXT NOT NULL DEFAULT '',
      btc_address TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS algorand_address TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS btc_address TEXT NOT NULL DEFAULT ''`;

  await sql`
    CREATE TABLE IF NOT EXISTS profile_configs (
      user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      theme_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      blocks_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      custom_css TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tips (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tx_hash TEXT NOT NULL,
      chain TEXT NOT NULL,
      token_symbol TEXT NOT NULL,
      token_amount NUMERIC(30, 10) NOT NULL,
      usd_amount NUMERIC(18, 2) NOT NULL,
      sender_address TEXT NOT NULL DEFAULT '',
      sender_name TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (chain, tx_hash)
    )
  `;
}
