import { Connection, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import type { FrontendChainMeta } from './chains';

export type WalletId = 'rabby' | 'trust' | 'metamask' | 'phantom';

export interface WalletOption {
  id: WalletId;
  name: string;
  label: string;
  supportsEvm: boolean;
  supportsSolana: boolean;
  installed: boolean;
  evmProvider?: Eip1193Provider;
  solanaProvider?: SolanaProvider;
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
        trustwallet?: Eip1193Provider;
        phantom?: { ethereum?: Eip1193Provider; solana?: SolanaProvider };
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

      const trustSolana = win.solana?.isTrust ? win.solana : undefined;

      const options: WalletOption[] = [
        {
          id: 'rabby',
          name: 'Rabby',
          label: 'Tip with Rabby',
          supportsEvm: true,
          supportsSolana: false,
          installed: Boolean(rabbyEvm),
          evmProvider: rabbyEvm,
        },
        {
          id: 'trust',
          name: 'Trust Wallet',
          label: 'Tip with Trust',
          supportsEvm: true,
          supportsSolana: Boolean(trustSolana),
          installed: Boolean(trustEvm || trustSolana),
          evmProvider: trustEvm,
          solanaProvider: trustSolana,
        },
        {
          id: 'metamask',
          name: 'MetaMask',
          label: 'Tip with MetaMask',
          supportsEvm: true,
          supportsSolana: false,
          installed: Boolean(metamaskEvm),
          evmProvider: metamaskEvm,
        },
        {
          id: 'phantom',
          name: 'Phantom',
          label: 'Tip with Phantom',
          supportsEvm: Boolean(phantomEvm),
          supportsSolana: Boolean(phantomSolana),
          installed: Boolean(phantomEvm || phantomSolana),
          evmProvider: phantomEvm,
          solanaProvider: phantomSolana,
        },
      ];

      resolve(options);
    }, 180);
  });
}

function toWeiHex(amountStr: string, decimals: number): string {
  const [wholePart, fracPart = ''] = amountStr.split('.');
  const cleanWhole = wholePart.replace(/\D/g, '') || '0';
  const cleanFrac = fracPart.replace(/\D/g, '').padEnd(decimals, '0').slice(0, decimals);
  const wei = BigInt(cleanWhole) * 10n ** BigInt(decimals) + BigInt(cleanFrac || '0');
  return '0x' + wei.toString(16);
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

  if (chain.chainIdHex) {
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

  const valueHex = toWeiHex(amount, chain.nativeDecimals);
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
