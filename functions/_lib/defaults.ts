export const DEFAULT_THEME = {
  layout: 'centered', // 'centered' | 'split' | 'bento' | 'minimal'
  backgroundType: 'mesh', // 'solid' | 'gradient' | 'mesh' | 'image'
  backgroundColor: '#09090b',
  backgroundGradient: 'linear-gradient(135deg, #09090b 0%, #0f172a 50%, #052e16 100%)',
  backgroundImageUrl: '',
  cardBackground: 'rgba(24, 24, 27, 0.72)',
  cardBlur: 20,
  cardBorderColor: 'rgba(255, 255, 255, 0.1)',
  cardRadius: 24,
  accentColor: '#10b981',
  textColor: '#f4f4f5',
  mutedTextColor: '#a1a1aa',
  fontFamily: 'Plus Jakarta Sans',
  tipButtonLabel: 'Tip me!',
  tipButtonEmoji: '⚡',
  tipButtonStyle: 'glow', // 'solid' | 'glow' | 'outline' | 'pill'
  tipPresetsUsd: [5, 15, 50],
  goalEnabled: true,
  goalTitle: 'Monthly Creator Fuel',
  goalTargetUsd: 500,
};

export const DEFAULT_BLOCKS = [
  {
    id: 'bio',
    type: 'bio',
    enabled: true,
    title: 'About',
    content: '',
  },
  {
    id: 'goal',
    type: 'goal',
    enabled: true,
    title: 'Fuel Goal',
  },
  {
    id: 'supporters',
    type: 'supporters',
    enabled: true,
    title: 'Recent Supporters',
  },
  {
    id: 'links',
    type: 'links',
    enabled: true,
    title: 'Links',
    items: [
      { label: 'GitHub', url: 'https://github.com' },
    ],
  },
  {
    id: 'note',
    type: 'note',
    enabled: false,
    title: 'Pinned Note',
    content: 'Thanks for fueling my open-source work!',
  },
];

export function sanitizeCustomCss(css: string): string {
  if (!css) return '';
  return css
    .slice(0, 8000)
    .replace(/[<>]/g, '')
    .replace(/@import\b/gi, '/* blocked */')
    .replace(/expression\s*\(/gi, '/* blocked */(')
    .replace(/javascript\s*:/gi, '/* blocked */:')
    .replace(/behavior\s*:/gi, '/* blocked */:')
    .replace(/-moz-binding\s*:/gi, '/* blocked */:')
    .replace(/url\s*\(/gi, '/* blocked */(');
}
