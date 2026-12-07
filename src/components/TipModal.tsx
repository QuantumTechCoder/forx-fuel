import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { CHAIN_LIST, CHAIN_MAP } from '../lib/chains';
import {
  discoverWallets,
  sendBitcoinTip,
  sendEvmErc20Tip,
  sendEvmNativeTip,
  sendSolanaTip,
  type WalletOption,
} from '../lib/wallets';
import type { SupportedChain, UserProfile } from '../types';

interface TipModalProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onTipSuccess?: () => void;
}

interface VerifiedSuccess {
  recipientUsername: string;
  usdAmount: number;
  tokenAmount: number;
  tokenSymbol: string;
  chain: SupportedChain;
  txHash: string;
  explorerUrl: string;
}

export const TipModal: React.FC<TipModalProps> = ({
  profile,
  isOpen,
  onClose,
  onTipSuccess,
}) => {
  const availableChains = useMemo(() => {
    return CHAIN_LIST.filter((c) => {
      if (c.kind === 'evm') return Boolean(profile.evmAddress);
      if (c.kind === 'solana') return Boolean(profile.solanaAddress);
      if (c.kind === 'algorand') return Boolean(profile.algorandAddress);
      return Boolean(profile.btcAddress);
    });
  }, [profile.evmAddress, profile.solanaAddress, profile.algorandAddress, profile.btcAddress]);

  const [selectedChain, setSelectedChain] = useState<SupportedChain>(
    availableChains[0]?.id || 'base'
  );
  const [selectedTokenSymbol, setSelectedTokenSymbol] = useState<string>(
    CHAIN_MAP[availableChains[0]?.id || 'base'].nativeSymbol
  );
  const [usdInput, setUsdInput] = useState<string>(
    String(profile.theme.tipPresetsUsd?.[1] ?? 15)
  );
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [wallets, setWallets] = useState<WalletOption[]>([]);
  const [walletsLoaded, setWalletsLoaded] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualTxHash, setManualTxHash] = useState('');
  const [pendingTxHash, setPendingTxHash] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [success, setSuccess] = useState<VerifiedSuccess | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSuccess(null);
    setErrorText(null);
    setStatusText(null);
    setManualTxHash('');
    setPendingTxHash(null);

    if (availableChains.length > 0) {
      const firstId = availableChains[0].id;
      setSelectedChain(firstId);
      setSelectedTokenSymbol(CHAIN_MAP[firstId].nativeSymbol);
    }

    const loadPrices = async () => {
      try {
        const res = await fetch('/api/prices');
        if (res.ok) {
          const d = (await res.json()) as { prices?: Record<string, number> };
          if (d.prices && (d.prices.ETH > 0 || d.prices.SOL > 0)) {
            setPrices(d.prices);
            return;
          }
        }
      } catch {
        // Fallback to direct DeFiLlama feed
      }

      try {
        const llamaRes = await fetch(
          'https://coins.llama.fi/prices/current/coingecko:ethereum,coingecko:solana,coingecko:binancecoin,coingecko:polygon-ecosystem-token,coingecko:algorand,coingecko:bitcoin,coingecko:usd-coin,coingecko:tether'
        );
        if (llamaRes.ok) {
          const data = (await llamaRes.json()) as {
            coins?: Record<string, { price?: number }>;
          };
          const c = data.coins || {};
          setPrices({
            ETH: c['coingecko:ethereum']?.price ?? 0,
            SOL: c['coingecko:solana']?.price ?? 0,
            BNB: c['coingecko:binancecoin']?.price ?? 0,
            POL: c['coingecko:polygon-ecosystem-token']?.price ?? 0,
            ALGO: c['coingecko:algorand']?.price ?? 0,
            BTC: c['coingecko:bitcoin']?.price ?? 0,
            USDC: c['coingecko:usd-coin']?.price ?? 1,
            USDT: c['coingecko:tether']?.price ?? 1,
          });
        }
      } catch {
        // ignore
      }
    };

    loadPrices();

    discoverWallets().then((found) => {
      setWallets(found);
      setWalletsLoaded(true);
      const anyInstalled = found.some((w) => w.installed);
      if (!anyInstalled) {
        setManualMode(true);
      }
    });
  }, [isOpen, availableChains]);

  if (!isOpen) return null;

  const chainMeta = CHAIN_MAP[selectedChain];
  const selectedToken =
    chainMeta.tokens.find((t) => t.symbol === selectedTokenSymbol) || chainMeta.tokens[0];

  const recipientAddress =
    chainMeta.kind === 'evm'
      ? profile.evmAddress
      : chainMeta.kind === 'solana'
      ? profile.solanaAddress
      : chainMeta.kind === 'algorand'
      ? profile.algorandAddress || ''
      : profile.btcAddress || '';

  const usdValue = parseFloat(usdInput) || 0;
  const tokenPrice = prices[selectedToken.symbol] || 0;
  const estimatedTokenAmount =
    tokenPrice > 0 && usdValue > 0
      ? (usdValue / tokenPrice)
          .toFixed(selectedToken.symbol === 'BTC' ? 8 : selectedToken.isNative ? 6 : 2)
          .replace(/\.?0+$/, '')
      : '';

  const supportsBrowserWallets =
    chainMeta.kind === 'evm' ||
    chainMeta.kind === 'solana' ||
    chainMeta.kind === 'bitcoin';
  const hasAnyInstalledWallet =
    supportsBrowserWallets &&
    wallets.some((w) => {
      if (chainMeta.kind === 'evm') return Boolean(w.evmProvider);
      if (chainMeta.kind === 'solana') return Boolean(w.solanaProvider);
      if (chainMeta.kind === 'bitcoin') return Boolean(w.bitcoinProvider);
      return false;
    });

  const verifyTxOnBackend = async (txHash: string, chain: SupportedChain) => {
    setPendingTxHash(txHash);
    setManualTxHash(txHash);
    setStatusText('Waiting for on-chain confirmation & converting to USD...');
    setErrorText(null);

    // Poll up to ~3 minutes for slow-mode gas transfers to confirm
    let lastError = 'Verification failed';
    for (let attempt = 0; attempt < 45; attempt++) {
      if (attempt > 0) {
        setStatusText(
          `Waiting for on-chain confirmation (check ${attempt + 1}/45)... Slow gas transfers can take 1–3 mins.`
        );
        await new Promise((r) => setTimeout(r, 4000));
      }
      try {
        const res = await fetch('/api/tips/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: profile.username,
            txHash,
            chain,
            senderName: senderName.trim(),
            message: message.trim(),
          }),
        });
        let data: (Partial<VerifiedSuccess> & { error?: string }) | null = null;
        try {
          data = (await res.json()) as Partial<VerifiedSuccess> & { error?: string };
        } catch {
          data = null;
        }
        if (res.ok && data && typeof data.usdAmount === 'number') {
          setStatusText(null);
          setSuccess(data as VerifiedSuccess);
          onTipSuccess?.();
          return;
        }
        lastError =
          data?.error ||
          (res.status >= 500
            ? 'Verification server is unavailable. Start Cloudflare Pages Functions or deploy to verify on-chain.'
            : lastError);
        if (!lastError.toLowerCase().includes('not found') && !lastError.toLowerCase().includes('pending')) {
          break;
        }
      } catch {
        lastError = 'Network error while contacting verification API.';
        break;
      }
    }

    setStatusText(null);
    setErrorText(lastError);
  };

  const handleWalletTip = async (wallet: WalletOption) => {
    setErrorText(null);
    if (!recipientAddress) {
      setErrorText(`@${profile.username} hasn't set a ${chainMeta.name} address yet.`);
      return;
    }
    if (!estimatedTokenAmount || parseFloat(estimatedTokenAmount) <= 0) {
      setErrorText('Enter a valid USD amount (or wait for live price feed).');
      return;
    }

    try {
      setStatusText(`Opening ${wallet.name}...`);
      let txHash = '';
      if (chainMeta.kind === 'evm') {
        if (!wallet.evmProvider) {
          throw new Error(`${wallet.name} EVM provider not detected`);
        }
        if (selectedToken.isNative || !selectedToken.address) {
          txHash = await sendEvmNativeTip({
            provider: wallet.evmProvider,
            chain: chainMeta,
            toAddress: recipientAddress,
            amount: estimatedTokenAmount,
          });
        } else {
          txHash = await sendEvmErc20Tip({
            provider: wallet.evmProvider,
            chain: chainMeta,
            tokenAddress: selectedToken.address,
            tokenDecimals: selectedToken.decimals,
            toAddress: recipientAddress,
            amount: estimatedTokenAmount,
          });
        }
      } else if (chainMeta.kind === 'solana') {
        if (!wallet.solanaProvider) {
          throw new Error(`${wallet.name} Solana provider not detected`);
        }
        if (!selectedToken.isNative) {
          throw new Error(`For ${selectedToken.symbol} on Solana, please use "Tip manually with tx hash" below.`);
        }
        txHash = await sendSolanaTip({
          provider: wallet.solanaProvider,
          rpcUrl: chainMeta.rpcUrl,
          toAddress: recipientAddress,
          amountSol: estimatedTokenAmount,
        });
      } else if (chainMeta.kind === 'bitcoin') {
        if (!wallet.bitcoinProvider) {
          throw new Error(`${wallet.name} Bitcoin provider not detected`);
        }
        txHash = await sendBitcoinTip({
          provider: wallet.bitcoinProvider,
          toAddress: recipientAddress,
          amountBtc: estimatedTokenAmount,
        });
      } else {
        throw new Error(`Direct extension tipping is not supported on ${chainMeta.name}.`);
      }

      await verifyTxOnBackend(txHash, selectedChain);
    } catch (err) {
      setStatusText(null);
      const msg = err instanceof Error ? err.message : 'Wallet transaction cancelled';
      setErrorText(msg);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTxHash.trim()) {
      setErrorText('Paste your transaction hash first.');
      return;
    }
    await verifyTxOnBackend(manualTxHash.trim(), selectedChain);
  };

  const copyAddress = () => {
    if (!recipientAddress) return;
    navigator.clipboard.writeText(recipientAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/95 p-6 text-zinc-100 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {success ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-white">
              You tipped {success.recipientUsername} ${success.usdAmount.toFixed(2)}!
            </h3>
            <p className="mt-2 text-sm text-zinc-400">
              Verified on {CHAIN_MAP[success.chain]?.name} · {success.tokenAmount}{' '}
              {success.tokenSymbol}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <a
                href={success.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
              >
                View Transaction <ExternalLink className="h-4 w-4" />
              </a>
              <button
                onClick={onClose}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center gap-3">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-11 w-11 rounded-2xl object-cover ring-1 ring-white/15"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                  <Sparkles className="h-5 w-5" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-white">
                  Fuel {profile.displayName || profile.username}
                </h3>
                <p className="text-xs text-zinc-400">
                  100% peer-to-peer · Verified on-chain
                </p>
              </div>
            </div>

            {availableChains.length === 0 ? (
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-200">
                @{profile.username} hasn&apos;t added any payout wallet addresses yet.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Network Selector */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Network
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {availableChains.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedChain(c.id);
                          setSelectedTokenSymbol(c.nativeSymbol);
                        }}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          selectedChain === c.id
                            ? 'bg-emerald-500 text-zinc-950 shadow-sm'
                            : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Token Selector */}
                {chainMeta.tokens.length > 1 && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Token
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {chainMeta.tokens.map((t) => (
                        <button
                          key={t.symbol}
                          type="button"
                          onClick={() => setSelectedTokenSymbol(t.symbol)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            selectedToken.symbol === t.symbol
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                          }`}
                        >
                          {t.symbol}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Amount */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Amount (USD)
                    </label>
                    {estimatedTokenAmount ? (
                      <span className="font-mono text-xs text-emerald-400">
                        ≈ {estimatedTokenAmount} {selectedToken.symbol}
                      </span>
                    ) : usdValue > 0 ? (
                      <span className="font-mono text-xs text-zinc-500">
                        Fetching {selectedToken.symbol} rate...
                      </span>
                    ) : null}
                  </div>
                  <div className="mb-2 flex gap-2">
                    {(profile.theme.tipPresetsUsd || [5, 15, 50]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUsdInput(String(preset))}
                        className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
                          usdInput === String(preset)
                            ? 'bg-white text-zinc-950'
                            : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-400">
                        $
                      </span>
                      <input
                        type="number"
                        min="0.5"
                        step="any"
                        value={usdInput}
                        onChange={(e) => setUsdInput(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-7 pr-2 text-sm font-semibold text-white outline-none focus:border-emerald-500"
                        placeholder="Custom"
                      />
                    </div>
                  </div>
                </div>

                {/* Optional note */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name (optional)"
                    maxLength={48}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Say something nice (optional)"
                    maxLength={200}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Wallet Selection OR Manual Fallback */}
                {!manualMode && walletsLoaded && hasAnyInstalledWallet ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Choose Wallet
                      </span>
                      <button
                        type="button"
                        onClick={() => setManualMode(true)}
                        className="text-xs text-zinc-400 underline-offset-4 hover:text-white hover:underline"
                      >
                        Tip manually with tx hash
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {wallets.map((w) => {
                        const usable =
                          chainMeta.kind === 'evm'
                            ? Boolean(w.evmProvider)
                            : chainMeta.kind === 'solana'
                            ? Boolean(w.solanaProvider)
                            : chainMeta.kind === 'bitcoin'
                            ? Boolean(w.bitcoinProvider)
                            : false;
                        return (
                          <button
                            key={w.id}
                            type="button"
                            disabled={!usable || Boolean(statusText)}
                            onClick={() => handleWalletTip(w)}
                            className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition ${
                              usable
                                ? 'border-white/15 bg-white/5 text-white hover:border-emerald-500/60 hover:bg-emerald-500/10'
                                : 'cursor-not-allowed border-white/5 bg-white/[0.02] text-zinc-600'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Wallet className="h-4 w-4 shrink-0 text-emerald-400" />
                              <span className="truncate">{w.label}</span>
                            </span>
                            {!usable && (
                              <span className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                                Not found
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleManualSubmit} className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        {!supportsBrowserWallets
                          ? `Direct ${chainMeta.name} Tip`
                          : hasAnyInstalledWallet
                          ? 'Manual Tip'
                          : 'No Wallet Extension Detected'}
                      </span>
                      {hasAnyInstalledWallet && (
                        <button
                          type="button"
                          onClick={() => setManualMode(false)}
                          className="text-xs text-zinc-400 hover:text-white"
                        >
                          Use wallet extension
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400">
                      Send any supported token on <strong className="text-zinc-200">{chainMeta.name}</strong> to{' '}
                      {profile.displayName || profile.username}&apos;s address below, then paste your transaction hash:
                    </p>
                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
                      <code className="flex-1 truncate font-mono text-xs text-zinc-200">
                        {recipientAddress}
                      </code>
                      <button
                        type="button"
                        onClick={copyAddress}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={manualTxHash}
                        onChange={(e) => setManualTxHash(e.target.value)}
                        placeholder={
                          chainMeta.kind === 'evm'
                            ? 'Paste 0x... transaction hash'
                            : chainMeta.kind === 'solana'
                            ? 'Paste Solana transaction signature'
                            : chainMeta.kind === 'algorand'
                            ? 'Paste Algorand transaction ID'
                            : 'Paste Bitcoin transaction ID (txid)'
                        }
                        className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={Boolean(statusText)}
                        className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
                      >
                        Verify
                      </button>
                    </div>
                  </form>
                )}

                {statusText && (
                  <div className="space-y-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                    <div className="flex items-center gap-2.5">
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                      <span>{statusText}</span>
                    </div>
                    {pendingTxHash && (
                      <div className="flex items-center justify-between gap-2 pl-6 font-mono text-[11px] text-emerald-200/80">
                        <span className="truncate">Tx: {pendingTxHash}</span>
                        <a
                          href={`${chainMeta.explorerTxBase}${pendingTxHash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 underline hover:text-white"
                        >
                          Explorer <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {errorText && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                    {errorText}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
