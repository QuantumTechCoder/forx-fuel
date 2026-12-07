import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Github,
  Layers,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import { TipModal } from '../components/TipModal';
import type { UserProfile } from '../types';

const DEMO_PROFILE: UserProfile = {
  username: 'quantumtechcoder',
  displayName: 'QuantumTechCoder',
  avatarUrl: 'https://quantumtechcoder.is-a.dev/logo.png',
  bio: 'Building open-source Web3 tools & developer infrastructure. Fuel my late-night shipping.',
  evmAddress: '0x2cef0473f985156eDe84312Ce0BeB94B602d26E4',
  solanaAddress: 'J8Apd8yY82US1P299mMDQkVWtqcSA6ARDaRMJvE4156c',
  algorandAddress: 'WBEVZPSV7OWSOT4RMOSPQ2GDMGS34ZU7NVQFY5TDZ4CETYUMQ4VWBGQTRA',
  btcAddress: 'bc1qs2k0e4dlhj33mezlganhpcqngtp2xtfn9jd00l',
  customCss: '',
  stats: { totalUsd: 1420, tipCount: 38 },
  recentTips: [
    {
      id: 'demo-1',
      txHash: '0x123',
      chain: 'base',
      tokenSymbol: 'ETH',
      tokenAmount: 0.015,
      usdAmount: 48.5,
      senderAddress: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B',
      senderName: 'Elena',
      message: 'Love the new SDK release!',
      verifiedAt: new Date().toISOString(),
    },
  ],
  blocks: [],
  theme: {
    layout: 'centered',
    backgroundType: 'mesh',
    backgroundColor: '#09090b',
    backgroundGradient: '',
    backgroundImageUrl: '',
    cardBackground: 'rgba(24, 24, 27, 0.72)',
    cardBlur: 20,
    cardBorderColor: 'rgba(255,255,255,0.1)',
    cardRadius: 24,
    accentColor: '#10b981',
    textColor: '#f4f4f5',
    mutedTextColor: '#a1a1aa',
    fontFamily: 'Plus Jakarta Sans',
    tipButtonLabel: 'Tip me!',
    tipButtonEmoji: '⚡',
    tipButtonStyle: 'glow',
    tipPresetsUsd: [5, 15, 50],
    goalEnabled: true,
    goalTitle: 'Monthly OSS Fuel',
    goalTargetUsd: 2000,
  },
};

export const LandingPage: React.FC = () => {
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { user?: { username: string } | null }) => {
        if (d.user?.username) setLoggedInUser(d.user.username);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mesh-bg min-h-screen text-zinc-100">
      {/* Top Navbar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/25">
            <Flame className="h-5 w-5" />
          </span>
          <span>ForxFuel</span>
        </Link>

        <nav className="flex items-center gap-3">
          {loggedInUser ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <a
              href="/api/auth/github"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Github className="h-4 w-4" />
              Sign in with GitHub
            </a>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-10 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <Zap className="h-3.5 w-3.5" />
              Crypto-native creator tipping · Zero platform cut
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
              Fuel your work with{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                <span className="whitespace-nowrap">on-chain</span> tips
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Sign in with GitHub in one click, design your custom{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-zinc-200">
                /tip/you
              </code>{' '}
              page with full layout &amp; CSS freedom, and accept ETH, SOL, and stablecoins
              directly to your wallet.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {loggedInUser ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                >
                  Open Creator Studio <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href="/api/auth/github"
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-zinc-950 shadow-lg transition hover:bg-zinc-200"
                >
                  <Github className="h-5 w-5" />
                  Continue with GitHub
                </a>
              )}

              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                <Sparkles className="h-4 w-4 text-emerald-400" />
                Try Live Tip Modal
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Rabby, MetaMask, Trust &amp; Phantom
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Manual tx hash + USD conversion
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> EVM · Solana · Algorand · Bitcoin
              </span>
            </div>
          </div>

          {/* Interactive Profile Preview Card */}
          <div className="lg:col-span-5">
            <div className="animate-float-slow relative rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between text-xs text-zinc-400">
                <span className="font-mono">forx-fuel.pages.dev/tip/quantumtechcoder</span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                  Live Preview
                </span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-5 text-center">
                <img
                  src={DEMO_PROFILE.avatarUrl}
                  alt={DEMO_PROFILE.displayName}
                  className="mx-auto mb-3 h-16 w-16 rounded-2xl border border-white/15 object-cover"
                />
                <h3 className="text-lg font-bold text-white">{DEMO_PROFILE.displayName}</h3>
                <p className="mt-1 text-xs text-zinc-400">{DEMO_PROFILE.bio}</p>

                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left">
                  <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-zinc-300">
                    <span>Monthly OSS Fuel</span>
                    <span className="text-emerald-400">$1,420 / $2,000</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[71%] rounded-full bg-emerald-500" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
                >
                  ⚡ Tip me!
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <section className="mt-24 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Wallet className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Every Wallet + Manual Fallback</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Auto-detects Rabby, Trust Wallet, MetaMask, and Phantom. No extension installed?
              Supporters see your address and verify their tip by pasting the tx hash.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">On-Chain USD Verification</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Every tip is verified directly against Ethereum, Base, Arbitrum, Optimism, Polygon,
              BNB Chain, or Solana RPCs and converted to live USD automatically.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Insane Profile Studio</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Switch layouts, dial in glassmorphism, reorder modular blocks, pick custom fonts,
              and write scoped custom CSS with a real-time live preview.
            </p>
          </div>
        </section>
      </main>

      <TipModal
        profile={DEMO_PROFILE}
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />
    </div>
  );
};
