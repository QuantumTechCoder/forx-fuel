import React from 'react';
import { ExternalLink, Flame, Heart, Link2, Sparkles } from 'lucide-react';
import { CHAIN_MAP } from '../lib/chains';
import type { ProfileBlock, UserProfile } from '../types';

interface ProfileRendererProps {
  profile: UserProfile;
  onTipClick: () => void;
  isPreview?: boolean;
}

const ALLOWED_FONTS = new Set([
  'Plus Jakarta Sans',
  'Inter',
  'Space Grotesk',
  'Outfit',
  'JetBrains Mono',
]);

export const ProfileRenderer: React.FC<ProfileRendererProps> = ({
  profile,
  onTipClick,
  isPreview = false,
}) => {
  const { theme, blocks } = profile;
  const safeFont = ALLOWED_FONTS.has(theme.fontFamily)
    ? theme.fontFamily
    : 'Plus Jakarta Sans';
  const safeBgImage =
    theme.backgroundImageUrl && /^https?:\/\/[^\s"'()<>]+$/i.test(theme.backgroundImageUrl)
      ? theme.backgroundImageUrl
      : '';
  const safeCustomCss = (profile.customCss || '').replace(/[<>]/g, '');
  const totalUsd = profile.stats?.totalUsd ?? 0;
  const tipCount = profile.stats?.tipCount ?? 0;
  const goalPct =
    theme.goalTargetUsd > 0
      ? Math.min(100, Math.round((totalUsd / theme.goalTargetUsd) * 100))
      : 0;

  const bgStyle: React.CSSProperties = {
    fontFamily: `'${safeFont}', 'Plus Jakarta Sans', sans-serif`,
    color: theme.textColor,
  };

  if (theme.backgroundType === 'solid') {
    bgStyle.backgroundColor = theme.backgroundColor;
  } else if (theme.backgroundType === 'gradient') {
    bgStyle.backgroundImage = theme.backgroundGradient;
  } else if (theme.backgroundType === 'image' && safeBgImage) {
    bgStyle.backgroundImage = `linear-gradient(rgba(9,9,11,0.55), rgba(9,9,11,0.72)), url("${safeBgImage}")`;
    bgStyle.backgroundSize = 'cover';
    bgStyle.backgroundPosition = 'center';
  } else {
    bgStyle.backgroundColor = '#09090b';
    bgStyle.backgroundImage = `radial-gradient(at 15% 15%, ${theme.accentColor}26 0px, transparent 50%), radial-gradient(at 85% 20%, #38bdf81f 0px, transparent 45%)`;
  }

  const cardStyle: React.CSSProperties = {
    backgroundColor: theme.cardBackground,
    backdropFilter: `blur(${theme.cardBlur}px)`,
    WebkitBackdropFilter: `blur(${theme.cardBlur}px)`,
    borderColor: theme.cardBorderColor,
    borderRadius: `${theme.cardRadius}px`,
  };

  const buttonStyle: React.CSSProperties =
    theme.tipButtonStyle === 'outline'
      ? {
          border: `2px solid ${theme.accentColor}`,
          color: theme.accentColor,
          backgroundColor: 'transparent',
        }
      : theme.tipButtonStyle === 'glow'
      ? {
          backgroundColor: theme.accentColor,
          color: '#09090b',
          boxShadow: `0 0 28px ${theme.accentColor}66`,
        }
      : {
          backgroundColor: theme.accentColor,
          color: '#09090b',
        };

  const renderBlock = (block: ProfileBlock) => {
    if (!block.enabled) return null;

    if (block.type === 'bio') {
      const bioText = block.content || profile.bio;
      if (!bioText) return null;
      return (
        <div
          key={block.id}
          style={cardStyle}
          className="forxfuel-card border p-5 transition"
        >
          <p className="text-sm leading-relaxed" style={{ color: theme.textColor }}>
            {bioText}
          </p>
        </div>
      );
    }

    if (block.type === 'goal' && theme.goalEnabled) {
      return (
        <div
          key={block.id}
          style={cardStyle}
          className="forxfuel-card border p-5"
        >
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
              {theme.goalTitle || block.title}
            </span>
            <span style={{ color: theme.mutedTextColor }}>
              ${totalUsd.toFixed(0)} / ${theme.goalTargetUsd}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${goalPct}%`, backgroundColor: theme.accentColor }}
            />
          </div>
        </div>
      );
    }

    if (block.type === 'links' && block.items && block.items.length > 0) {
      return (
        <div
          key={block.id}
          style={cardStyle}
          className="forxfuel-card border p-5"
        >
          <h3
            className="mb-3 text-xs font-semibold uppercase tracking-wider"
            style={{ color: theme.mutedTextColor }}
          >
            {block.title || 'Links'}
          </h3>
          <div className="space-y-2">
            {block.items.map((item, idx) => {
              const safeUrl = /^https?:\/\//i.test(item.url) ? item.url : '#';
              return (
                <a
                  key={idx}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-medium transition hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-4 w-4" style={{ color: theme.accentColor }} />
                    {item.label}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              );
            })}
          </div>
        </div>
      );
    }

    if (block.type === 'note' && block.content) {
      return (
        <div
          key={block.id}
          style={cardStyle}
          className="forxfuel-card border p-5"
        >
          <h3
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
            style={{ color: theme.mutedTextColor }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
            {block.title || 'Note'}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: theme.textColor }}>
            {block.content}
          </p>
        </div>
      );
    }

    if (block.type === 'supporters') {
      const tips = profile.recentTips || [];
      return (
        <div
          key={block.id}
          style={cardStyle}
          className="forxfuel-card border p-5"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: theme.mutedTextColor }}
            >
              <Heart className="h-3.5 w-3.5" style={{ color: theme.accentColor }} />
              {block.title || 'Recent Supporters'}
            </h3>
            <span className="text-xs" style={{ color: theme.mutedTextColor }}>
              {tipCount} {tipCount === 1 ? 'tip' : 'tips'}
            </span>
          </div>
          {tips.length === 0 ? (
            <p className="text-xs" style={{ color: theme.mutedTextColor }}>
              Be the first to fuel {profile.displayName || profile.username}!
            </p>
          ) : (
            <div className="space-y-2.5">
              {tips.slice(0, 6).map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">
                      {tip.senderName ||
                        (tip.senderAddress
                          ? `${tip.senderAddress.slice(0, 6)}...${tip.senderAddress.slice(-4)}`
                          : 'Anonymous')}
                    </span>
                    <span className="font-bold" style={{ color: theme.accentColor }}>
                      ${tip.usdAmount.toFixed(2)}
                    </span>
                  </div>
                  {tip.message && (
                    <p className="mt-1 text-xs" style={{ color: theme.mutedTextColor }}>
                      {tip.message}
                    </p>
                  )}
                  <div
                    className="mt-1 flex items-center gap-2 text-[11px]"
                    style={{ color: theme.mutedTextColor }}
                  >
                    <span>
                      {tip.tokenAmount} {tip.tokenSymbol} on {CHAIN_MAP[tip.chain]?.name || tip.chain}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const headerCard = (
    <div style={cardStyle} className="forxfuel-card forxfuel-header border p-6 text-center">
      <div className="mx-auto mb-4 h-24 w-24 overflow-hidden rounded-3xl border border-white/15 bg-zinc-800 shadow-lg">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={profile.displayName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl font-bold">
            {(profile.displayName || profile.username || 'F')[0].toUpperCase()}
          </div>
        )}
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight">
        {profile.displayName || profile.username}
      </h1>
      <p className="mt-1 text-sm" style={{ color: theme.mutedTextColor }}>
        @{profile.username}
      </p>

      <button
        type="button"
        onClick={onTipClick}
        style={buttonStyle}
        className={`forxfuel-tip-btn mt-5 inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base font-bold transition hover:scale-[1.02] active:scale-[0.99] ${
          theme.tipButtonStyle === 'pill' ? 'rounded-full' : 'rounded-2xl'
        }`}
      >
        <span>{theme.tipButtonEmoji}</span>
        <span>{theme.tipButtonLabel || 'Tip me!'}</span>
      </button>
    </div>
  );

  return (
    <div
      style={bgStyle}
      className={`forxfuel-profile-root relative ${
        isPreview ? 'min-h-[640px] rounded-2xl p-5' : 'min-h-screen px-4 py-12'
      }`}
    >
      {safeCustomCss && <style>{safeCustomCss}</style>}

      {theme.layout === 'split' ? (
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-5">{headerCard}</div>
          <div className="space-y-4 md:col-span-7">{blocks.map(renderBlock)}</div>
        </div>
      ) : theme.layout === 'bento' ? (
        <div className="mx-auto max-w-5xl space-y-4">
          {headerCard}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {blocks.map(renderBlock)}
          </div>
        </div>
      ) : theme.layout === 'minimal' ? (
        <div className="mx-auto max-w-md space-y-4">
          {headerCard}
          {blocks.map(renderBlock)}
        </div>
      ) : (
        <div className="mx-auto max-w-xl space-y-4">
          {headerCard}
          {blocks.map(renderBlock)}
        </div>
      )}
    </div>
  );
};
