---
title: "Show DEV: Building ForxFuel (Part 3) — Fixing Cloudflare Error 1101 & Custom SVG Branding 🚀"
published: false
description: "How we squashed an edge Worker 1101 exception on GitHub OAuth callback, built a custom vector logo/favicon, and verified everything in-browser."
tags: showdev, cloudflare, debugging, typescript
series: Building ForxFuel
cover_image: https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/cover.png
---

> 🌐 **Live App:** [forx-fuel.pages.dev](https://forx-fuel.pages.dev)  
> 💻 **GitHub Repo:** [github.com/QuantumTechCoder/forx-fuel](https://github.com/QuantumTechCoder/forx-fuel) — **Support the project by leaving a ⭐ on the repo!**

Shipping to production always finds the edge cases local dev hides! 😅 Right after wiring up our Cloudflare Pages secrets and testing one-click GitHub OAuth on `forx-fuel.pages.dev`, `/api/auth/callback` hit **Cloudflare Error 1101: Worker threw exception**. 💥

---

## 🔍 Root-Causing & Fixing Cloudflare Error 1101

An opaque `1101` means an unhandled exception escaped the Pages Function before returning a `Response`. Auditing `functions/api/auth/callback.ts` and `functions/_lib/db.ts` uncovered three classic edge traps:

1. **Missing Schema / Column Migrations in Neon:** If a fresh Neon database didn't have `users`, `profile_configs`, `tips`, or the newly added `algorand_address` / `btc_address` columns, the very first query threw a Postgres error. 🐘
2. **Environment Variable Formatting:** Pasting `DATABASE_URL` or `APP_URL` with surrounding quotes or a trailing slash (`https://forx-fuel.pages.dev/`) broke connection strings or OAuth redirect URIs. 🔗
3. **No Top-Level `try / catch`:** Any GitHub API error or Neon error crashed the Worker instead of returning a readable `500` diagnostic response. 🛡️

### ✨ The Fix
- Added `ensureSchema(sql)` in `functions/_lib/db.ts` using `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` so Neon is always in sync on auth callback. ✅
- Sanitized `DATABASE_URL` (stripping accidental quotes/whitespace) and `APP_URL` (stripping trailing slashes). 🧹
- Wrapped `callback.ts`, `me.ts`, and `profile/[username].ts` in structured `try / catch` blocks with explicit `User-Agent` headers for GitHub API calls. 🚀

![ForxFuel Custom Brand Header and Error Fallback](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part3-brand-logo.png)

---

## 🎨 Custom Geometric Logo & Favicon

Generic icon-pack icons don't build brand identity. We replaced the placeholder icon with a custom vector **ForxFuel** emblem:
- Added `public/favicon.svg` and wired `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` in `index.html` ✨
- Built a reusable `<ForxLogo />` React component (`src/components/ForxLogo.tsx`) used consistently across the landing navbar, dashboard sidebar, and `/tip/<username>` footer badge ⚡

![ForxFuel Landing Page with Custom Branding](https://raw.githubusercontent.com/QuantumTechCoder/forx-fuel/main/devto/images/part1-landing-hero.png)

---

## 🧪 End-to-End Browser QA

Before pushing to production, we ran automated browser QA across `1600x900` and mobile viewports:
- Verified live USD-to-token conversion across all **9 networks** (with client-side DeFiLlama fallback) 💎
- Verified safe JSON error handling in `TipModal` when testing invalid/unverified transaction hashes 🛡️
- Verified `npm run typecheck`, `npm run build`, and `wrangler pages functions build` all pass cleanly ✅

Try **ForxFuel** live at **[forx-fuel.pages.dev](https://forx-fuel.pages.dev)** and check out the source at **[github.com/QuantumTechCoder/forx-fuel](https://github.com/QuantumTechCoder/forx-fuel)**! ⚡🚀
