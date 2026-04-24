/**
 * Design constants used across all rendering surfaces.
 * Tauri app, web app, and Telegram formatting all reference these.
 */

export const BIOME_COLORS: Record<string, string> = {
  signal: '#38b764',
  scholar: '#b55adc',
  craft: '#41a6f6',
  void: '#e64539',
  pulse: '#f4a261',
  founder: '#fee761',
  special: '#fee761',
};

export const RARITY_COLORS: Record<string, string> = {
  common: '#888888',
  uncommon: '#00ccff',
  rare: '#cc44ff',
  epic: '#ff4444',
  legendary: '#ffaa00',
  mythic: '#ff6600',
};

export const BADGE_COLORS: Record<string, string> = {
  EXECUTING: '#ffaa00',
  DONE: '#00ff88',
  FLAG: '#ff4444',
  'SIGNAL: HIGH': '#ff4444',
  'SIGNAL: MEDIUM': '#ffaa00',
};

export const ENGINE_CODES = ['SDE', 'CVE', 'PTE', 'NVE', 'TTE', 'IVE', 'ACE', 'AHE', 'COMMANDER', 'MANUAL'] as const;

export const EVOLUTION_THRESHOLDS = [
  { tier: 1, suffix: null, threshold: 0, description: 'Learning the domain' },
  { tier: 2, suffix: 'Mark', threshold: 100, description: 'Pattern recognition engaged' },
  { tier: 3, suffix: 'Prime', threshold: 500, description: 'The domain doesn\'t hide from this' },
  { tier: 4, suffix: 'Apex', threshold: 2000, description: 'It sees the move before it happens' },
] as const;
