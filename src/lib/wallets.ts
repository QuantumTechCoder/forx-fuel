import { Connection, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import type { FrontendChainMeta } from './chains';

export type WalletId = 'rabby' | 'trust' | 'metamask' | 'phantom';

export interface WalletOption {
  id: WalletId;
  name: string;
  label: string;
  supportsEvm: boolean;
  supportsSolana: boolean;
  supportsBitcoin: boolean;
  installed: boolean;
  evmProvider?: Eip1193Provider;
  solanaProvider?: SolanaProvider;
  bitcoinProvider?: BitcoinProvider;
}

export interface BitcoinProvider {
  request?: (args: { method: string; params?: unknown }) => Promise<unknown>;
  requestAccounts?: () => Promise<string[]>;
  sendBitcoin?: (toAddress: string, satoshis: number) => Promise<string>;
}

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] | Record<string, unknown> }) => Promise<unknown>;
  isMetaMask?: boolean;
  isRabby?: boolean;
  isTrust?: boolean;
  isTrustWallet?: boolean;
  isPhantom?: boolean;
  providers?: Eip1193Provider[];
}

export interface SolanaProvider {
  isPhantom?: boolean;
  isTrust?: boolean;
  connect: () => Promise<{ publicKey: { toString: () => string; toBytes: () => Uint8Array } }>;
  signAndSendTransaction: (tx: Transaction) => Promise<{ signature: string }>;
}

interface Eip6963ProviderDetail {
  info: {
    uuid: string;
    name: string;
    rdns: string;
  };
  provider: Eip1193Provider;
}

export function discoverWallets(): Promise<WalletOption[]> {
  return new Promise((resolve) => {
    const announced: Eip6963ProviderDetail[] = [];

    const onAnnounce = (event: Event) => {
      const custom = event as CustomEvent<Eip6963ProviderDetail>;
      if (custom.detail?.provider) {
        announced.push(custom.detail);
      }
    };

    window.addEventListener('eip6963:announceProvider', onAnnounce);
    window.dispatchEvent(new Event('eip6963:requestProvider'));

    setTimeout(() => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce);

      const win = window as unknown as {
        ethereum?: Eip1193Provider;
        rabby?: Eip1193Provider;
        trustwallet?: Eip1193Provider & {
          solana?: SolanaProvider;
          bitcoin?: BitcoinProvider;
        };
        phantom?: {
          ethereum?: Eip1193Provider;
          solana?: SolanaProvider;
          bitcoin?: BitcoinProvider;
        };
        solana?: SolanaProvider;
      };

      const legacyProviders: Eip1193Provider[] = [];
      if (win.ethereum) {
        if (Array.isArray(win.ethereum.providers)) {
          legacyProviders.push(...win.ethereum.providers);
        } else {
          legacyProviders.push(win.ethereum);
        }
      }

      const findEvm = (predicate: (p: Eip1193Provider, rdns?: string, name?: string) => boolean) => {
        for (const item of announced) {
          if (predicate(item.provider, item.info.rdns.toLowerCase(), item.info.name.toLowerCase())) {
            return item.provider;
          }
        }
        return legacyProviders.find((p) => predicate(p));
      };

      const rabbyEvm =
        win.rabby ||
        findEvm((p, rdns, name) => Boolean(p.isRabby || rdns?.includes('rabby') || name?.includes('rabby')));

      const trustEvm =
        win.trustwallet ||
        findEvm(
          (p, rdns, name) =>
            Boolean(p.isTrust || p.isTrustWallet || rdns?.includes('trust') || name?.includes('trust'))
        );

      const metamaskEvm = findEvm(
        (p, rdns, name) =>
          Boolean(
            (rdns?.includes('metamask') || name?.includes('metamask')) ||
              (p.isMetaMask && !p.isRabby && !p.isTrust && !p.isPhantom)
          )
      );

      const phantomEvm =
        win.phantom?.ethereum ||
        findEvm((p, rdns, name) => Boolean(p.isPhantom || rdns?.includes('phantom') || name?.includes('phantom')));

      const phantomSolana =
        win.phantom?.solana || (win.solana?.isPhantom ? win.solana : undefined);

      const trustSolana =
        win.trustwallet?.solana || (win.solana?.isTrust ? win.solana : undefined);

      const trustBitcoin = win.trustwallet?.bitcoin;
      const phantomBitcoin = win.phantom?.bitcoin;

      const options: WalletOption[] = [
        {
          id: 'rabby',
          name: 'Rabby',
          label: 'Tip with Rabby',
          supportsEvm: true,
          supportsSolana: false,
          supportsBitcoin: false,
          installed: Boolean(rabbyEvm),
          evmProvider: rabbyEvm,
        },
        {
          id: 'trust',
          name: 'Trust Wallet',
          label: 'Tip with Trust',
          supportsEvm: true,
          supportsSolana: Boolean(trustSolana),
          supportsBitcoin: Boolean(trustBitcoin),
          installed: Boolean(trustEvm || trustSolana || trustBitcoin),
          evmProvider: trustEvm,
          solanaProvider: trustSolana,
          bitcoinProvider: trustBitcoin,
        },
        {
          id: 'metamask',
          name: 'MetaMask',
          label: 'Tip with MetaMask',
          supportsEvm: true,
          supportsSolana: false,
          supportsBitcoin: false,
          installed: Boolean(metamaskEvm),
          evmProvider: metamaskEvm,
        },
        {
          id: 'phantom',
          name: 'Phantom',
          label: 'Tip with Phantom',
          supportsEvm: Boolean(phantomEvm),
          supportsSolana: Boolean(phantomSolana),
          supportsBitcoin: Boolean(phantomBitcoin),
          installed: Boolean(phantomEvm || phantomSolana || phantomBitcoin),
          evmProvider: phantomEvm,
          solanaProvider: phantomSolana,
          bitcoinProvider: phantomBitcoin,
        },
      ];

      resolve(options);
    }, 180);
  });
}

function toBaseUnits(amountStr: string, decimals: number): bigint {
  const [wholePart, fracPart = ''] = amountStr.split('.');
  const cleanWhole = wholePart.replace(/\D/g, '') || '0';
  const cleanFrac = fracPart.replace(/\D/g, '').padEnd(decimals, '0').slice(0, decimals);
  return BigInt(cleanWhole) * 10n ** BigInt(decimals) + BigInt(cleanFrac || '0');
}

async function ensureEvmChain(provider: Eip1193Provider, chain: FrontendChainMeta) {
  if (!chain.chainIdHex) return;
  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chain.chainIdHex }],
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 4902) {
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: chain.chainIdHex,
            chainName: chain.name,
            nativeCurrency: {
              name: chain.nativeName,
              symbol: chain.nativeSymbol,
              decimals: chain.nativeDecimals,
            },
            rpcUrls: [chain.rpcUrl],
            blockExplorerUrls: [chain.explorerTxBase.replace(/\/tx\/$/, '')],
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export async function sendEvmNativeTip(params: {
  provider: Eip1193Provider;
  chain: FrontendChainMeta;
  toAddress: string;
  amount: string;
}): Promise<string> {
  const { provider, chain, toAddress, amount } = params;
  const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[];
  const from = accounts?.[0];
  if (!from) {
    throw new Error('No wallet account selected');
  }

  await ensureEvmChain(provider, chain);

  const valueHex = '0x' + toBaseUnits(amount, chain.nativeDecimals).toString(16);
  const txHash = (await provider.request({
    method: 'eth_sendTransaction',
    params: [
      {
        from,
        to: toAddress,
        value: valueHex,
      },
    ],
  })) as string;

  return txHash;
}

export async function sendEvmErc20Tip(params: {
  provider: Eip1193Provider;
  chain: FrontendChainMeta;
  tokenAddress: string;
  tokenDecimals: number;
  toAddress: string;
  amount: string;
}): Promise<string> {
  const { provider, chain, tokenAddress, tokenDecimals, toAddress, amount } = params;
  const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[];
  const from = accounts?.[0];
  if (!from) {
    throw new Error('No wallet account selected');
  }

  await ensureEvmChain(provider, chain);

  const cleanRecipient = toAddress.trim().toLowerCase().replace(/^0x/, '').padStart(64, '0');
  const amountHex = toBaseUnits(amount, tokenDecimals).toString(16).padStart(64, '0');
  // transfer(address,uint256) selector = 0xa9059cbb
  const data = `0xa9059cbb${cleanRecipient}${amountHex}`;

  const txHash = (await provider.request({
    method: 'eth_sendTransaction',
    params: [
      {
        from,
        to: tokenAddress,
        data,
        value: '0x0',
      },
    ],
  })) as string;

  return txHash;
}

export async function sendSolanaTip(params: {
  provider: SolanaProvider;
  rpcUrl: string;
  toAddress: string;
  amountSol: string;
}): Promise<string> {
  const { provider, rpcUrl, toAddress, amountSol } = params;
  const connected = await provider.connect();
  const fromPubkey = new PublicKey(connected.publicKey.toString());
  const toPubkey = new PublicKey(toAddress);

  const lamports = Math.round(parseFloat(amountSol) * 1_000_000_000);
  if (!Number.isFinite(lamports) || lamports <= 0) {
    throw new Error('Invalid SOL amount');
  }

  const connection = new Connection(rpcUrl, 'confirmed');
  const { blockhash } = await connection.getLatestBlockhash('confirmed');

  const tx = new Transaction({
    recentBlockhash: blockhash,
    feePayer: fromPubkey,
  }).add(
    SystemProgram.transfer({
      fromPubkey,
      toPubkey,
      lamports,
    })
  );

  const { signature } = await provider.signAndSendTransaction(tx);
  return signature;
}

export async function sendBitcoinTip(params: {
  provider: BitcoinProvider;
  toAddress: string;
  amountBtc: string;
}): Promise<string> {
  const { provider, toAddress, amountBtc } = params;
  const satoshis = Math.round(parseFloat(amountBtc) * 100_000_000);
  if (!Number.isFinite(satoshis) || satoshis <= 0) {
    throw new Error('Invalid BTC amount');
  }

  if (provider.requestAccounts) {
    await provider.requestAccounts();
  } else if (provider.request) {
    await provider.request({ method: 'requestAccounts' });
  }

  if (provider.sendBitcoin) {
    return provider.sendBitcoin(toAddress, satoshis);
  }

  if (provider.request) {
    const res = await provider.request({
      method: 'sendTransfer',
      params: { recipients: [{ address: toAddress, amount: satoshis }] },
    });
    if (typeof res === 'string') return res;
    if (res && typeof res === 'object' && 'txid' in res) {
      return String((res as { txid: string }).txid);
    }
  }

  throw new Error('This wallet extension does not support direct BTC dApp transfers. Please send manually below.');
}
