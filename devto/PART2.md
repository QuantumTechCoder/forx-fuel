---
title: "Show DEV: Building ForxFuel (Part 2) — Adding Algorand, Bitcoin & Multi-Token Tipping 🪙"
published: false
description: "Expanding ForxFuel to 9 blockchains with Algorand AlgoNode verification, Bitcoin Mempool.space checks, and per-network ERC-20 token selection."
tags: showdev, web3, bitcoin, algorand
series: Building ForxFuel
cover_image: https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/cover.png
---

> 🌐 **Live App:** [forx-fuel.pages.dev](https://forx-fuel.pages.dev)  
> 💻 **GitHub Repo:** [github.com/QuantumTechCoder/forx-fuel](https://github.com/QuantumTechCoder/forx-fuel) — **If you find this project useful, please leave a ⭐ on GitHub!**

In **Part 1**, we built **ForxFuel** so anyone with a crypto wallet can tip creators directly — no PayPal or credit cards required, and **0% platform fees**! ⚡

Once EVM and Solana tipping went live, two huge requests popped up right away:
1. Support for **Algorand** and **Bitcoin (BTC)**! 🪙₿
2. The ability to pick **which token** to send on a network (like `USDC` or `USDT` on Base or Ethereum instead of only native `ETH`)! 💵

---

## 💵 Per-Network Token Selection & ERC-20 Transfers

Every network in `src/lib/chains.ts` now declares its supported assets (`ETH`, `USDC`, `USDT`, `POL`, `BNB`, `SOL`, `ALGO`, `BTC`).

When a supporter picks `USDC` on Base, Ethereum, Arbitrum, Optimism, or Polygon, `TipModal` calculates the live token amount and encodes an ERC-20 `transfer(address,uint256)` call (`0xa9059cbb` + padded recipient + padded base-unit amount) directly through the connected wallet extension:

![TipModal Token Selector on Base](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-token-selector.png)

On the backend, `/api/tips/verify` checks either the native transaction `value` or ERC-20 `Transfer(from, to, value)` event logs in the receipt — making sure the funds actually arrived at the creator's address before converting to live USD! ✅

---

## 🟢 Adding Algorand (ALGO, USDC, USDT)

Algorand settles in seconds with tiny fees. On the backend, `verifyAlgorandTip()` queries the public **AlgoNode Mainnet Indexer** (`/v2/transactions/<txid>`):
- Confirms `confirmed-round > 0` ✅
- Checks `payment-transaction.receiver` for native `ALGO` (6 decimals) 🪙
- Checks `asset-transfer-transaction.receiver` for Algorand ASAs (`USDC` asset `31566704` and `USDT` asset `312769`) 💵

![TipModal on Algorand Network](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-algorand.png)

---

## 🟠 Adding Bitcoin (BTC)

For Bitcoin, `verifyBitcoinTip()` queries `https://mempool.space/api/tx/<txid>`:
- Requires `status.confirmed === true` to protect creators from unconfirmed RBF double-spends 🛡️
- Sums all `vout` outputs matching the creator's `btcAddress` (`bc1...`, `1...`, or `3...`), converts satoshis (`1e8`) to BTC, and prices it in live USD 💵
- On the frontend, ForxFuel also detects `window.trustwallet.bitcoin` and `window.phantom.bitcoin` when available, with instant fallback to direct address copy + txid verification! ⚡

![TipModal on Bitcoin Network](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-bitcoin.png)

In **Part 3**, we hunt down a real production **Cloudflare Error 1101** during GitHub OAuth, craft a custom SVG brand logo & favicon, and run automated browser QA! 🔥
