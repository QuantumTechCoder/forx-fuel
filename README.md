<div align="center">

# ⚡ ForxFuel

**Crypto-native creator tipping with fully customizable `/tip/<username>` pages and on-chain USD verification.**

[![Live App](https://img.shields.io/badge/Live-forx--fuel.pages.dev-10b981?style=for-the-badge)](https://forx-fuel.pages.dev)
[![Networks](https://img.shields.io/badge/Networks-9%20Chains-0ea5e9?style=for-the-badge)](#supported-networks--tokens)
[![Platform Fee](https://img.shields.io/badge/Platform%20Fee-0%25-8b5cf6?style=for-the-badge)](#how-it-works)
[![License: MIT](https://img.shields.io/badge/License-MIT-zinc?style=for-the-badge)](LICENSE)

**[Open ForxFuel](https://forx-fuel.pages.dev)** · **[Try Live Tip Modal](https://forx-fuel.pages.dev)**

</div>

---

## What is ForxFuel?

ForxFuel lets creators claim a custom `/tip/<username>` page in one click with GitHub and accept peer-to-peer crypto tips across EVM networks, Solana, Algorand, and Bitcoin — with zero platform cut and instant on-chain verification.

Every tip is verified directly against the network's RPC or indexer, converted to live USD at confirmation time, and displayed on the creator's supporter feed and dashboard.

---

## How It Works

### For Creators
1. **One-Click GitHub Sign-In** — Authenticate via GitHub OAuth to claim your `/tip/<username>` URL.
2. **Add Payout Addresses** — Configure your EVM, Solana, Algorand, and/or Bitcoin addresses in **Wallets & Presets**.
3. **Design Your Page** — Use the live split-pane **Profile Studio** to customize layouts, backgrounds, glassmorphism, typography, modular blocks, and scoped CSS.
4. **Share & Track** — Share `forx-fuel.pages.dev/tip/<username>` and track verified USD totals, tokens, and supporter messages in your dashboard.

### For Supporters
1. **Open `/tip/<username>`** and click **Tip me!**.
2. **Pick Network, Token & Amount** — Choose a chain, pick a native asset or stablecoin (`USDC` / `USDT`), and select a USD preset or custom amount with live token conversion.
3. **Send via Wallet or Direct Address** — Connect **Rabby**, **Trust Wallet**, **MetaMask**, or **Phantom** via EIP-6963 / injected providers, or send manually to the creator's address and paste the transaction hash.
4. **Instant On-Chain Confirmation** — ForxFuel verifies the transfer on-chain and confirms `"You tipped <username> $<amount>!"`.

---

## Supported Networks & Tokens

| Network | Native Asset | Supported Tokens | Verification Source |
| :--- | :--- | :--- | :--- |
| **Base** | `ETH` | `ETH`, `USDC` | Base JSON-RPC |
| **Ethereum** | `ETH` | `ETH`, `USDC`, `USDT` | Ethereum JSON-RPC |
| **Arbitrum** | `ETH` | `ETH`, `USDC`, `USDT` | Arbitrum JSON-RPC |
| **Optimism** | `ETH` | `ETH`, `USDC` | Optimism JSON-RPC |
| **Polygon** | `POL` | `POL`, `USDC`, `USDT` | Polygon JSON-RPC |
| **BNB Chain** | `BNB` | `BNB`, `USDT`, `USDC` | BSC JSON-RPC |
| **Solana** | `SOL` | `SOL`, `USDC`, `USDT` | Solana JSON-RPC |
| **Algorand** | `ALGO` | `ALGO`, `USDC`, `USDT` | AlgoNode Indexer |
| **Bitcoin** | `BTC` | `BTC` | Mempool.space API |

---

## Profile Studio

Creators have full visual control over their public page with a real-time preview:

- **4 Layouts:** `Centered`, `Split`, `Bento`, and `Minimal`
- **4 Background Modes:** `Mesh`, `Gradient`, `Solid`, and `Image / GIF URL`
- **Surface & Typography:** Adjustable card blur, border radius, accent/text colors, Google Fonts (`Plus Jakarta Sans`, `Inter`, `Space Grotesk`, `Outfit`, `JetBrains Mono`), and custom Tip Button styles (`Glow`, `Solid`, `Outline`, `Pill`)
- **Modular Blocks:** Toggle and reorder `Bio`, `Fuel Goal` progress bar, `Recent Supporters`, `Custom Links`, and `Pinned Note`
- **Scoped Custom CSS:** Write custom rules targeting `.forxfuel-profile-root`, `.forxfuel-card`, and `.forxfuel-tip-btn`

---

## Security & Architecture

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **Backend:** Cloudflare Pages Functions (edge-native Web Crypto & JSON-RPC)
- **Database:** Neon Serverless Postgres
- **On-Chain Integrity:** Strict recipient address matching, confirmation checks, live USD pricing via DeFiLlama (with CoinGecko fallback), and `(chain, tx_hash)` uniqueness constraints to prevent replay claims
- **Sessions & Sanitization:** HMAC-SHA256 signed `HttpOnly` session cookies and sanitized custom CSS
