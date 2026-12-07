---
title: "Building ForxFuel (Part 1): Crypto-Native Creator Tipping on Cloudflare Pages & Neon"
published: false
description: "How we architected ForxFuel with React 19, Vite, Cloudflare Pages Functions, Neon Postgres, GitHub OAuth, and EIP-6963 multi-wallet tipping."
tags: web3, react, cloudflare, typescript
series: Building ForxFuel
cover_image: https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/cover.png
---

Most creator tipping platforms take a platform cut, lock payouts behind traditional payment rails, and force creators into rigid page templates.

**ForxFuel** ([forx-fuel.pages.dev](https://forx-fuel.pages.dev)) takes a different approach: 100% peer-to-peer crypto tipping with zero platform fees, one-click GitHub OAuth, a full visual **Profile Studio**, and on-chain verification with live USD conversion.

![ForxFuel Landing Page and Live Preview Card](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part1-landing-hero.png)

---

## Architecture at a Glance

We wanted an edge-native stack with zero cold-start pain and minimal operational overhead:

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS
- **Backend:** Cloudflare Pages Functions (`/functions/api/**`)
- **Database:** Neon Serverless Postgres (`@neondatabase/serverless` over HTTP)
- **Auth:** GitHub OAuth 2.0 + Web Crypto HMAC-SHA256 signed `HttpOnly` cookies

Every `/api/*` endpoint runs directly on Cloudflare's edge network, querying Neon via `neon(env.DATABASE_URL)` without needing a persistent TCP pool.

---

## Creator Onboarding & Profile Studio

Creators sign in with one click using GitHub. On first login, `/api/auth/callback` creates the user record and seeds a default `profile_configs` row in Neon:

- **4 Layouts:** `Centered`, `Split`, `Bento`, and `Minimal`
- **Background Modes:** `Mesh`, `Gradient`, `Solid`, and `Image / GIF URL`
- **Glassmorphism & Typography:** Adjustable blur radius, border radius, accent colors, and Google Fonts (`Plus Jakarta Sans`, `Inter`, `Space Grotesk`, `Outfit`, `JetBrains Mono`)
- **Modular Blocks:** Toggle and reorder `Bio`, `Fuel Goal`, `Recent Supporters`, `Custom Links`, and `Pinned Note`
- **Scoped Custom CSS:** Full styling freedom inside `.forxfuel-profile-root`, sanitized server-side before saving

![ForxFuel Core Features](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part1-features.png)

---

## Multi-Wallet Discovery (EIP-6963 + Fallback)

When a supporter clicks **Tip me!** on `/tip/<username>`, ForxFuel runs EIP-6963 provider discovery alongside legacy `window.ethereum` and `window.solana` checks to detect **Rabby**, **Trust Wallet**, **MetaMask**, and **Phantom**.

If no browser wallet extension is detected, the modal automatically switches to **Manual Tip Mode**:
1. Displays the creator's payout address with one-click copy.
2. Lets the supporter send from any mobile or hardware wallet.
3. Accepts the transaction hash, verifies it on-chain against the network's JSON-RPC, converts the amount to USD via DeFiLlama, and prevents replay claims using a `UNIQUE (chain, tx_hash)` constraint in Neon.

In **Part 2**, we expand beyond EVM and Solana to add **Algorand**, **Bitcoin**, and **per-network token selection** (`ETH`, `USDC`, `USDT`, `SOL`, `ALGO`, `BTC`).
