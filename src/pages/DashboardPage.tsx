import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Flame,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Palette,
  Plus,
  Save,
  Settings,
  Trash2,
  Wallet,
} from 'lucide-react';
import { ProfileRenderer } from '../components/ProfileRenderer';
import { CHAIN_MAP } from '../lib/chains';
import type {
  BackgroundType,
  ProfileBlock,
  ProfileLayout,
  TipButtonStyle,
  TipRecord,
  UserProfile,
} from '../types';

type MenuTab = 'overview' | 'studio' | 'wallets' | 'tips' | 'settings';

const FONTS = [
  'Plus Jakarta Sans',
  'Inter',
  'Space Grotesk',
  'Outfit',
  'JetBrains Mono',
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<MenuTab>('overview');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tips, setTips] = useState<TipRecord[]>([]);
  const [stats, setStats] = useState({ totalUsd: 0, tipCount: 0, largestUsd: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const meRes = await fetch('/api/auth/me');
      const meData = (await meRes.json()) as { user: UserProfile | null };
      if (!meData.user) {
        navigate('/');
        return;
      }

      const tipsRes = await fetch('/api/dashboard/tips');
      if (tipsRes.ok) {
        const tipsData = (await tipsRes.json()) as {
          stats: { totalUsd: number; tipCount: number; largestUsd: number };
          tips: TipRecord[];
        };
        setStats(tipsData.stats);
        setTips(tipsData.tips);
        setProfile({
          ...meData.user,
          stats: { totalUsd: tipsData.stats.totalUsd, tipCount: tipsData.stats.tipCount },
          recentTips: tipsData.tips,
        });
      } else {
        setProfile(meData.user);
      }
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setErrorMsg(null);
    setSaveNotice(null);

    try {
      const res = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: profile.username,
          displayName: profile.displayName,
          bio: profile.bio,
          evmAddress: profile.evmAddress,
          solanaAddress: profile.solanaAddress,
          algorandAddress: profile.algorandAddress,
          btcAddress: profile.btcAddress,
          theme: profile.theme,
          blocks: profile.blocks,
          customCss: profile.customCss,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; username?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to save changes');
      } else {
        setSaveNotice('Saved!');
        setTimeout(() => setSaveNotice(null), 2200);
      }
    } catch {
      setErrorMsg('Network error while saving');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    navigate('/');
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    if (!profile) return;
    const next = [...profile.blocks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setProfile({ ...profile, blocks: next });
  };

  const updateBlock = (index: number, patch: Partial<ProfileBlock>) => {
    if (!profile) return;
    const next = profile.blocks.map((b, i) => (i === index ? { ...b, ...patch } : b));
    setProfile({ ...profile, blocks: next });
  };

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/tip/${profile.username}`;

  const copyPublicUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const navItems: { id: MenuTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'studio', label: 'Profile Studio', icon: <Palette className="h-4 w-4" /> },
    { id: 'wallets', label: 'Wallets & Presets', icon: <Wallet className="h-4 w-4" /> },
    { id: 'tips', label: 'Tips History', icon: <History className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100 lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-white/10 bg-zinc-950/90 p-4 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="mb-6 flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
              <Flame className="h-4 w-4" />
            </span>
            ForxFuel
          </Link>
        </div>

        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-1 lg:flex-col">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                tab === item.id
                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-4 hidden border-t border-white/10 pt-4 lg:block">
          <div className="mb-3 flex items-center gap-2.5 px-2">
            {profile.avatarUrl && (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-9 w-9 rounded-xl object-cover"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{profile.displayName}</p>
              <p className="truncate text-xs text-zinc-500">@{profile.username}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-400 hover:bg-white/5 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {/* Top Action Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
              <span className="font-mono">/tip/{profile.username}</span>
              <button
                type="button"
                onClick={copyPublicUrl}
                className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-zinc-300 hover:bg-white/10"
              >
                {copiedUrl ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copiedUrl ? 'Copied' : 'Copy link'}
              </button>
              <Link
                to={`/tip/${profile.username}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {errorMsg && <span className="text-xs font-medium text-rose-400">{errorMsg}</span>}
            {saveNotice && <span className="text-xs font-semibold text-emerald-400">{saveNotice}</span>}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          </div>
        </div>

        {/* TAB: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {!profile.evmAddress &&
              !profile.solanaAddress &&
              !profile.algorandAddress &&
              !profile.btcAddress && (
              <div className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                <span>Add your EVM or Solana wallet address so supporters can tip you.</span>
                <button
                  type="button"
                  onClick={() => setTab('wallets')}
                  className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950"
                >
                  Configure Wallets
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Total Received
                </p>
                <p className="mt-2 text-3xl font-extrabold text-emerald-400">
                  ${stats.totalUsd.toFixed(2)}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Verified Tips
                </p>
                <p className="mt-2 text-3xl font-extrabold text-white">{stats.tipCount}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Largest Tip
                </p>
                <p className="mt-2 text-3xl font-extrabold text-white">
                  ${stats.largestUsd.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-400">
                Recent Supporters
              </h2>
              {tips.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  No tips yet. Share your link <span className="font-mono text-zinc-300">{publicUrl}</span> to start receiving crypto tips!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {tips.slice(0, 6).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {t.senderName ||
                            (t.senderAddress
                              ? `${t.senderAddress.slice(0, 6)}...${t.senderAddress.slice(-4)}`
                              : 'Anonymous')}
                        </p>
                        {t.message && <p className="text-xs text-zinc-400">{t.message}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-400">${t.usdAmount.toFixed(2)}</p>
                        <p className="text-xs text-zinc-500">
                          {t.tokenAmount} {t.tokenSymbol} · {CHAIN_MAP[t.chain]?.name || t.chain}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: PROFILE STUDIO */}
        {tab === 'studio' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Editor Controls */}
            <div className="space-y-6 xl:col-span-5">
              {/* Layout & Background */}
              <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                  Layout &amp; Background
                </h3>

                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Page Layout</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['centered', 'split', 'bento', 'minimal'] as ProfileLayout[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() =>
                          setProfile({ ...profile, theme: { ...profile.theme, layout: l } })
                        }
                        className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                          profile.theme.layout === l
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Background Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['mesh', 'gradient', 'solid', 'image'] as BackgroundType[]).map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() =>
                          setProfile({
                            ...profile,
                            theme: { ...profile.theme, backgroundType: bg },
                          })
                        }
                        className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                          profile.theme.backgroundType === bg
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                {profile.theme.backgroundType === 'solid' && (
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Background Color</label>
                    <input
                      type="color"
                      value={profile.theme.backgroundColor}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, backgroundColor: e.target.value },
                        })
                      }
                      className="h-9 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                    />
                  </div>
                )}

                {profile.theme.backgroundType === 'gradient' && (
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">CSS Gradient</label>
                    <input
                      type="text"
                      value={profile.theme.backgroundGradient}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, backgroundGradient: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                )}

                {profile.theme.backgroundType === 'image' && (
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Background Image / GIF URL</label>
                    <input
                      type="url"
                      value={profile.theme.backgroundImageUrl}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, backgroundImageUrl: e.target.value },
                        })
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Colors, Surface & Tip Button */}
              <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                  Surface, Fonts &amp; Tip Button
                </h3>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Accent</label>
                    <input
                      type="color"
                      value={profile.theme.accentColor}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, accentColor: e.target.value },
                        })
                      }
                      className="h-9 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Text</label>
                    <input
                      type="color"
                      value={profile.theme.textColor}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, textColor: e.target.value },
                        })
                      }
                      className="h-9 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Font</label>
                    <select
                      value={profile.theme.fontFamily}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, fontFamily: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded-lg border border-white/10 bg-zinc-900 px-2 text-xs text-white"
                    >
                      {FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">
                      Card Blur ({profile.theme.cardBlur}px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      value={profile.theme.cardBlur}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, cardBlur: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">
                      Card Radius ({profile.theme.cardRadius}px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={36}
                      value={profile.theme.cardRadius}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, cardRadius: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={profile.theme.tipButtonEmoji}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        theme: { ...profile.theme, tipButtonEmoji: e.target.value },
                      })
                    }
                    placeholder="⚡"
                    className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-center text-sm"
                  />
                  <input
                    type="text"
                    value={profile.theme.tipButtonLabel}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        theme: { ...profile.theme, tipButtonLabel: e.target.value },
                      })
                    }
                    placeholder="Tip me!"
                    className="col-span-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(['glow', 'solid', 'outline', 'pill'] as TipButtonStyle[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          theme: { ...profile.theme, tipButtonStyle: s },
                        })
                      }
                      className={`rounded-xl py-1.5 text-xs font-semibold capitalize ${
                        profile.theme.tipButtonStyle === s
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'border border-white/10 bg-white/5 text-zinc-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modular Blocks */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                  Modular Blocks
                </h3>
                {profile.blocks.map((block, idx) => (
                  <div
                    key={block.id}
                    className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold">
                        <input
                          type="checkbox"
                          checked={block.enabled}
                          onChange={(e) => updateBlock(idx, { enabled: e.target.checked })}
                          className="accent-emerald-500"
                        />
                        {block.title || block.type}
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, -1)}
                          className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, 1)}
                          className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {block.type === 'goal' && block.enabled && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <input
                          type="text"
                          value={profile.theme.goalTitle}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              theme: { ...profile.theme, goalTitle: e.target.value },
                            })
                          }
                          placeholder="Goal title"
                          className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          value={profile.theme.goalTargetUsd}
                          onChange={(e) =>
                            setProfile({
                              ...profile,
                              theme: { ...profile.theme, goalTargetUsd: Number(e.target.value) || 0 },
                            })
                          }
                          placeholder="Target USD"
                          className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    )}

                    {block.type === 'note' && block.enabled && (
                      <textarea
                        rows={2}
                        value={block.content || ''}
                        onChange={(e) => updateBlock(idx, { content: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs"
                      />
                    )}

                    {block.type === 'links' && block.enabled && (
                      <div className="space-y-1.5 pt-1">
                        {(block.items || []).map((link, lIdx) => (
                          <div key={lIdx} className="flex gap-1.5">
                            <input
                              type="text"
                              value={link.label}
                              onChange={(e) => {
                                const items = [...(block.items || [])];
                                items[lIdx] = { ...items[lIdx], label: e.target.value };
                                updateBlock(idx, { items });
                              }}
                              placeholder="Label"
                              className="w-1/3 rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-xs"
                            />
                            <input
                              type="url"
                              value={link.url}
                              onChange={(e) => {
                                const items = [...(block.items || [])];
                                items[lIdx] = { ...items[lIdx], url: e.target.value };
                                updateBlock(idx, { items });
                              }}
                              placeholder="https://..."
                              className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const items = (block.items || []).filter((_, i) => i !== lIdx);
                                updateBlock(idx, { items });
                              }}
                              className="rounded-lg p-1 text-zinc-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(idx, {
                              items: [...(block.items || []), { label: 'Website', url: 'https://' }],
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                        >
                          <Plus className="h-3 w-3" /> Add link
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Scoped Custom CSS */}
              <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                    Custom CSS
                  </h3>
                  <span className="font-mono text-[11px] text-zinc-500">
                    .forxfuel-card · .forxfuel-tip-btn
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={profile.customCss}
                  onChange={(e) => setProfile({ ...profile, customCss: e.target.value })}
                  placeholder={`.forxfuel-profile-root .forxfuel-card {\n  border-width: 1px;\n}`}
                  className="w-full rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-xs text-emerald-300 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Live Preview */}
            <div className="xl:col-span-7">
              <div className="sticky top-6 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-2">
                <div className="mb-2 flex items-center justify-between px-3 py-1.5 text-xs text-zinc-400">
                  <span>Live Preview</span>
                  <span className="font-mono">forx-fuel.pages.dev/tip/{profile.username}</span>
                </div>
                <ProfileRenderer profile={profile} onTipClick={() => {}} isPreview />
              </div>
            </div>
          </div>
        )}

        {/* TAB: WALLETS & PRESETS */}
        {tab === 'wallets' && (
          <div className="max-w-2xl space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                EVM Payout Address (Ethereum, Base, Arbitrum, Optimism, Polygon, BSC)
              </label>
              <input
                type="text"
                value={profile.evmAddress}
                onChange={(e) => setProfile({ ...profile, evmAddress: e.target.value })}
                placeholder="0x..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Solana Payout Address
              </label>
              <input
                type="text"
                value={profile.solanaAddress}
                onChange={(e) => setProfile({ ...profile, solanaAddress: e.target.value })}
                placeholder="Solana base58 address..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Algorand Payout Address
              </label>
              <input
                type="text"
                value={profile.algorandAddress || ''}
                onChange={(e) => setProfile({ ...profile, algorandAddress: e.target.value })}
                placeholder="Algorand 58-character address..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Bitcoin (BTC) Payout Address
              </label>
              <input
                type="text"
                value={profile.btcAddress || ''}
                onChange={(e) => setProfile({ ...profile, btcAddress: e.target.value })}
                placeholder="bc1... / 1... / 3..."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Tip Preset Amounts (USD, comma-separated)
              </label>
              <input
                type="text"
                value={(profile.theme.tipPresetsUsd || [5, 15, 50]).join(', ')}
                onChange={(e) => {
                  const nums = e.target.value
                    .split(',')
                    .map((v) => parseFloat(v.trim()))
                    .filter((n) => Number.isFinite(n) && n > 0)
                    .slice(0, 4);
                  setProfile({
                    ...profile,
                    theme: { ...profile.theme, tipPresetsUsd: nums.length ? nums : [5, 15, 50] },
                  });
                }}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}

        {/* TAB: TIPS HISTORY */}
        {tab === 'tips' && (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            {tips.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500">No verified tips yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Supporter</th>
                      <th className="px-4 py-3">USD</th>
                      <th className="px-4 py-3">Token</th>
                      <th className="px-4 py-3">Network</th>
                      <th className="px-4 py-3">Message</th>
                      <th className="px-4 py-3">Tx</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {tips.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-medium text-white">
                          {t.senderName ||
                            (t.senderAddress
                              ? `${t.senderAddress.slice(0, 6)}...${t.senderAddress.slice(-4)}`
                              : 'Anonymous')}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-400">
                          ${t.usdAmount.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                          {t.tokenAmount} {t.tokenSymbol}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-300">
                          {CHAIN_MAP[t.chain]?.name || t.chain}
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 text-xs text-zinc-400">
                          {t.message || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={`${CHAIN_MAP[t.chain]?.explorerTxBase || ''}${t.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400 hover:underline"
                          >
                            {t.txHash.slice(0, 8)}... <ExternalLink className="h-3 w-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: SETTINGS */}
        {tab === 'settings' && (
          <div className="max-w-2xl space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Public Username Slug (/tip/username)
              </label>
              <input
                type="text"
                value={profile.username}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">
                Display Name
              </label>
              <input
                type="text"
                value={profile.displayName}
                onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-white">Bio</label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
