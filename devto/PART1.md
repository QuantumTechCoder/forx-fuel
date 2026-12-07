---
title: "Show DEV: Building ForxFuel (Part 1) — Crypto-Native Creator Tipping ⚡"
published: false
description: "Ever wanted to tip a creator, only to find PayPal or credit cards? ForxFuel lets supporters tip directly in crypto with 0% platform fees."
tags: showdev, web3, react, cloudflare
series: Building ForxFuel
cover_image: https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/cover.png
---

> 🌐 **Live App:** [forx-fuel.pages.dev](https://forx-fuel.pages.dev)  
> 💻 **GitHub Repo:** [github.com/QuantumTechCoder/forx-fuel](https://github.com/QuantumTechCoder/forx-fuel) — **If you like what we're building, drop a ⭐ on the repo!**

Ever wanted to tip an awesome creator? 🙌

You visit their donation page, only to discover that they only accept tips through Ko-fi, PayPal, credit cards, or other traditional payment methods. 💳

But what if you **only have a crypto wallet**? 🦊  
What if you'd rather send a few dollars in crypto **directly**? ⚡

Well, that's **the exact** problem **[ForxFuel](https://forx-fuel.pages.dev)** solves — alongside **0% platform fees**! 💎

![ForxFuel Landing Page and Live Preview Card](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part1-landing-hero.png)

---

## 🛠️ Architecture at a Glance

We wanted an edge-native stack that's blazingly fast and dead simple to run:

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS ⚡
- **Backend:** Cloudflare Pages Functions (`/functions/api/**`) ☁️
- **Database:** Neon Serverless Postgres (`@neondatabase/serverless` over HTTP) 🐘
- **Auth:** GitHub OAuth 2.0 + Web Crypto HMAC-SHA256 signed `HttpOnly` cookies 🔐

Every `/api/*` endpoint runs right on Cloudflare's edge and queries Neon over HTTP — zero cold-start TCP pool headaches.

---

## 🎨 One-Click Onboarding & Full Profile Studio

Creators sign in with one click using GitHub. On first login, `/api/auth/callback` creates the user record and seeds a customizable `profile_configs` row in Neon:

- **4 Layouts:** `Centered`, `Split`, `Bento`, and `Minimal` 🧩
- **Background Modes:** `Mesh`, `Gradient`, `Solid`, and `Image / GIF URL` 🌈
- **Glassmorphism & Typography:** Adjustable card blur, border radius, accent colors, and Google Fonts (`Plus Jakarta Sans`, `Inter`, `Space Grotesk`, `Outfit`, `JetBrains Mono`) ✨
- **Modular Blocks:** Toggle and reorder `Bio`, `Fuel Goal`, `Recent Supporters`, `Custom Links`, and `Pinned Note` 🧱
- **Scoped Custom CSS:** Full styling freedom inside `.forxfuel-profile-root`, sanitized server-side before saving 💻

![ForxFuel Core Features](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part1-features.png)

---

## 🦊 Multi-Wallet Discovery (EIP-6963 + Manual Fallback)

When a supporter clicks **Tip me!** on `/tip/<username>`, ForxFuel runs EIP-6963 provider discovery alongside `window.ethereum` and `window.solana` to auto-detect **Rabby**, **Trust Wallet**, **MetaMask**, and **Phantom**.

No browser wallet extension installed? No problem — the modal automatically switches to **Manual Tip Mode**:
1. Displays the creator's payout address with one-click copy 📋
2. Lets the supporter send from any mobile or hardware wallet 📱
3. Verifies the transaction hash directly on-chain, converts the tip to live USD via DeFiLlama, and blocks replay claims using `UNIQUE (chain, tx_hash)` in Neon ✅

In **Part 2**, we level up to **9 blockchains** by adding **Algorand**, **Bitcoin**, and **per-network token selection** (`ETH`, `USDC`, `USDT`, `SOL`, `ALGO`, `BTC`)! 🚀
