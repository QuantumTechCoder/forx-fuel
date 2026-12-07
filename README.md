# ForxFuel

**ForxFuel** is a crypto-native creator tipping platform. Creators sign in with GitHub, customize their public `/tip/<username>` page, and accept tips across EVM networks and Solana with on-chain verification and live USD conversion.

## Features

- **One-Click GitHub OAuth** — Instant creator onboarding with signed HTTP-only sessions.
- **Custom Profile Studio** — Full layout control (Centered, Split, Bento, Minimal), custom backgrounds (solid, gradient, mesh, image), glassmorphism & typography controls, modular reorderable blocks, and scoped custom CSS.
- **Multi-Wallet Tipping** — Supports **Rabby**, **Trust Wallet**, **MetaMask**, and **Phantom** via EIP-6963 and injected providers.
- **Manual Fallback & On-Chain Verification** — If no wallet extension is detected, supporters can send to the creator's EVM or Solana address directly and submit the transaction hash.
- **Live USD Conversion** — Every verified native or stablecoin tip (ETH, SOL, BNB, POL, USDC, USDT) is converted to USD using live market prices and recorded in Neon Postgres.

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **Backend:** Cloudflare Pages Functions
- **Database:** Neon Postgres (`@neondatabase/serverless`)
- **Supported Networks:** Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Smart Chain, Solana, Algorand, Bitcoin

## Deployment

1. **Create a Neon Database** and run [`db/schema.sql`](db/schema.sql).
2. **Create a GitHub OAuth App** with callback URL `https://forx-fuel.pages.dev/api/auth/callback`.
3. **Deploy to Cloudflare Pages** with build command `npm run build` and output directory `dist`.
4. **Configure Environment Variables** in Cloudflare Pages (`DATABASE_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `SESSION_SECRET`, `APP_URL`).

