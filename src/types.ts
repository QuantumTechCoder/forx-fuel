export type SupportedChain =
  | 'ethereum'
  | 'base'
  | 'arbitrum'
  | 'optimism'
  | 'polygon'
  | 'bsc'
  | 'solana'
  | 'algorand'
  | 'bitcoin';

export type ProfileLayout = 'centered' | 'split' | 'bento' | 'minimal';
export type BackgroundType = 'solid' | 'gradient' | 'mesh' | 'image';
export type TipButtonStyle = 'solid' | 'glow' | 'outline' | 'pill';

export interface ThemeConfig {
  layout: ProfileLayout;
  backgroundType: BackgroundType;
  backgroundColor: string;
  backgroundGradient: string;
  backgroundImageUrl: string;
  cardBackground: string;
  cardBlur: number;
  cardBorderColor: string;
  cardRadius: number;
  accentColor: string;
  textColor: string;
  mutedTextColor: string;
  fontFamily: string;
  tipButtonLabel: string;
  tipButtonEmoji: string;
  tipButtonStyle: TipButtonStyle;
  tipPresetsUsd: number[];
  goalEnabled: boolean;
  goalTitle: string;
  goalTargetUsd: number;
}

export interface LinkItem {
  label: string;
  url: string;
}

export interface ProfileBlock {
  id: string;
  type: 'bio' | 'goal' | 'supporters' | 'links' | 'note';
  enabled: boolean;
  title: string;
  content?: string;
  items?: LinkItem[];
}

export interface TipRecord {
  id: string;
  txHash: string;
  chain: SupportedChain;
  tokenSymbol: string;
  tokenAmount: number;
  usdAmount: number;
  senderAddress: string;
  senderName: string;
  message: string;
  verifiedAt: string;
}

export interface UserProfile {
  id?: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  evmAddress: string;
  solanaAddress: string;
  algorandAddress?: string;
  btcAddress?: string;
  theme: ThemeConfig;
  blocks: ProfileBlock[];
  customCss: string;
  stats?: {
    totalUsd: number;
    tipCount: number;
  };
  recentTips?: TipRecord[];
}
