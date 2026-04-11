/**
 * GormDef — the complete identity of a Gorm.
 * Serialized as .gorm files (YAML format).
 * This IS the Gorm. Everything else derives from it.
 */

import type { VelocityScore } from './GormRecord';

export interface GormDef {
  identity: GormIdentity;
  engines: EngineConfig;
  skills: string[];
  triggers: GormTrigger[];
  habitats: GormHabitat;
  voice: GormVoice;
  export: GormExportMeta;
}

export interface GormIdentity {
  name: string;
  species_id: number;
  biome: BiomeType;
  rarity: RarityType;
  eye_shape: EyeShape;
  eye_state: string;
  soul: string;              // one sentence — the operating philosophy
  color_palette: string;     // hex color
}

export type BiomeType = 'signal' | 'scholar' | 'craft' | 'void' | 'founder' | 'special';
export type RarityType = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type EyeShape = 'narrow' | 'wide' | 'squinting' | 'unsettling' | 'commanding';

export interface EngineConfig {
  sde: { enabled: boolean; lateral_extraction: boolean; fatal_flaw_sensitivity: 'low' | 'medium' | 'high' };
  cve: { review_interval_days: number; min_confidence_to_review: number };
  pte: { buffer_size: number; triangulation_threshold: number };
  nve: { track_velocity: boolean; act_on: VelocityScore[]; ignore: VelocityScore[] };
  tte: { max_source_depth: number; require_primary_source: boolean };
  ahe: { grounding_check: boolean; drift_check_weekly: boolean };
}

export interface GormTrigger {
  condition: string;
  action: string;
  stakes: 'low' | 'medium' | 'high';
  chat_message?: string;
}

export interface GormHabitat {
  domains: string[];
  min_habitat_minutes: number;
  encounter_probability: number;
}

export interface GormVoice {
  style: string;            // "terse, numeric, no fluff"
  format: string;           // "Price. Volume. Margin. Action."
  example_patterns: string[];
}

export interface GormExportMeta {
  version: number;
  format: string;
  encrypted: boolean;
}

// Evolution — derived from GormRecord count, not stored
export interface EvolutionStage {
  suffix: string | null;    // null | "Mark" | "Prime" | "Apex"
  tier: 1 | 2 | 3 | 4;
  description: string;
  threshold: number;
}

export function getEvolutionStage(skillClaims: number): EvolutionStage {
  if (skillClaims >= 2000) return { suffix: 'Apex', tier: 4, description: 'It sees the move before it happens', threshold: 2000 };
  if (skillClaims >= 500)  return { suffix: 'Prime', tier: 3, description: 'The domain doesn\'t hide from this', threshold: 500 };
  if (skillClaims >= 100)  return { suffix: 'Mark', tier: 2, description: 'Pattern recognition engaged', threshold: 100 };
  return { suffix: null, tier: 1, description: 'Learning the domain', threshold: 0 };
}

export function getDisplayName(name: string, skillClaims: number): string {
  const stage = getEvolutionStage(skillClaims);
  return stage.suffix ? `${name} · ${stage.suffix}` : name;
}

// ─── HUNT SYSTEM ─────────────────────────────────────

export interface HuntState {
  species_id: number;
  species_name: string;
  biome: string;
  rarity: string;
  signal_strength: number;     // 0-100
  status: 'dormant' | 'tracking' | 'close' | 'encounter' | 'captured' | 'missed';
  breadcrumbs: HuntBreadcrumb[];
  encounter_window_expires?: number;  // unix timestamp, null if no window
  territory_domains: string[];
}

export interface HuntBreadcrumb {
  text: string;
  timestamp: number;
  signal_delta: number;  // how much this added to signal_strength
}
