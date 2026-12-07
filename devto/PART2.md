---
title: "Building ForxFuel (Part 2): Adding Algorand, Bitcoin & Multi-Token ERC-20 Tipping"
published: false
description: "Expanding ForxFuel to 9 blockchains with Algorand AlgoNode verification, Bitcoin Mempool.space checks, and per-network ERC-20 token selection."
tags: web3, bitcoin, algorand, ethereum
series: Building ForxFuel
cover_image: https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/cover.png
---

In Part 1, we launched ForxFuel with EVM networks and Solana. Supporters quickly asked for two things:
1. Support for **Algorand** and **Bitcoin (BTC)**.
2. The ability to choose **which token** to send on a given network (for example, `USDC` or `USDT` instead of only `ETH` on Base or Ethereum).

---

## Per-Network Token Selection & ERC-20 Transfers

Each network in `src/lib/chains.ts` now declares its supported assets (`ETH`, `USDC`, `USDT`, `POL`, `BNB`, `SOL`, `ALGO`, `BTC`).

When a supporter picks `USDC` on Base, Ethereum, Arbitrum, Optimism, or Polygon, `TipModal` calculates the live token amount in `USDC` and encodes an ERC-20 `transfer(address,uint256)` call (`0xa9059cbb` + 32-byte padded recipient + 32-byte padded base-unit amount) directly through the user's connected wallet extension:

![TipModal Token Selector on Base](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-token-selector.png)

On the backend, `/api/tips/verify` inspects either the native transaction `value` or ERC-20 `Transfer(from, to, value)` event logs in the receipt, ensuring the transfer actually landed at the creator's configured payout address before converting to USD.

---

## Adding Algorand (ALGO, USDC, USDT)

Algorand transactions settle fast with near-zero fees. On the backend, `verifyAlgorandTip()` queries the public **AlgoNode Mainnet Indexer** (`/v2/transactions/<txid>`):
- Confirms `confirmed-round > 0`.
- Checks `payment-transaction.receiver` for native `ALGO` (6 decimals).
- Checks `asset-transfer-transaction.receiver` for Algorand ASAs (`USDC` asset `31566704` and `USDT` asset `312769`).

![TipModal on Algorand Network](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-algorand.png)

---

## Adding Bitcoin (BTC)

For Bitcoin, `verifyBitcoinTip()` queries `https://mempool.space/api/tx/<txid>`:
- Requires `status.confirmed === true` to protect creators against unconfirmed RBF (Replace-By-Fee) double-spends.
- Sums all `vout` outputs matching the creator's `btcAddress` (`bc1...`, `1...`, or `3...`), converts satoshis (`1e8`) to BTC, and prices it in live USD.
- On the frontend, ForxFuel also detects `window.trustwallet.bitcoin` and `window.phantom.bitcoin` when available, with instant fallback to direct address copy + txid verification.

![TipModal on Bitcoin Network](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part2-bitcoin.png)

In **Part 3**, we debug a real production **Cloudflare Error 1101** during GitHub OAuth, design a custom SVG brand logo & favicon, and run automated browser QA.
