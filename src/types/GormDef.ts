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

export type BiomeType = 'signal' | 'scholar' | 'craft' | 'void' | 'pulse' | 'founder' | 'special';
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

// ─── END STATE ENGINE ────────────────────────────

export interface EndState {
  id: string;
  user_id: string;
  title: string;                    // "Learn conversational Spanish"
  end_state: string;                // "Have a business conversation in Spanish without switching to English"
  timeline_days: number;
  created_at: number;
  category: GoalCategory;
  max_daily_minutes?: number;
  monthly_budget?: number;
  no_go_zones?: string[];
  stop_config?: StopGoalConfig;
  current_progress: number;         // 0-100
  pace: 'ahead' | 'on_track' | 'behind' | 'stalled';
  assigned_gorms: string[];
  last_escalation?: Escalation;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
}

export type GoalCategory =
  | 'build'
  | 'learn'
  | 'earn'
  | 'stop'
  | 'become';

export interface StopGoalConfig {
  description: string;
  accountability_mode: 'silent' | 'gentle' | 'active';
  signals_to_watch: string[];
}

export interface Escalation {
  level: 1 | 2 | 3 | 4;
  timestamp: number;
  gorm: string;
  message: string;
  action_required: boolean;
  options?: string[];
  resolved: boolean;
}

export interface TrajectoryModel {
  current_90_day: string;
  ideal_90_day: string;
  gap_percentage: number;
  minimum_intervention: string;
}

// ─── PROJECT ROOMS ───────────────────────────────

export interface ProjectRoom {
  id: string;
  project_slug: string;
  name: string;
  description: string;
  room_type: RoomType;
  gorm_ids: string[];
  position: { row: number; col: number };
  feeds_into: string[];
  color?: string;
}

export type RoomType =
  | 'research'
  | 'analysis'
  | 'signals'
  | 'outreach'
  | 'quality_gate'
  | 'output'
  | 'monitoring'
  | 'creative'
  | 'custom';

export const ROOM_TYPE_LABELS: Record<RoomType, { label: string; icon: string; color: string }> = {
  research:     { label: 'Research',     icon: '\u{1F4DA}', color: '#b55adc' },
  analysis:     { label: 'Analysis',     icon: '\u{1F50D}', color: '#41a6f6' },
  signals:      { label: 'Signals',      icon: '\u{1F4E1}', color: '#38b764' },
  outreach:     { label: 'Outreach',     icon: '\u{1F4E4}', color: '#f77622' },
  quality_gate: { label: 'Quality Gate', icon: '\u{1F6E1}', color: '#e64539' },
  output:       { label: 'Output',       icon: '\u{1F4E6}', color: '#fee761' },
  monitoring:   { label: 'Monitoring',   icon: '\u{1F441}', color: '#3cc68a' },
  creative:     { label: 'Creative',     icon: '\u{1F3A8}', color: '#e8519e' },
  custom:       { label: 'Custom',       icon: '\u2699',    color: '#5d6b82' },
};

// ─── SUBJECT TRACKING ────────────────────────────

export interface Subject {
  id: string;
  name: string;
  entity_type: SubjectEntityType;
  tier: 1 | 2 | 3;
  assigned_gorms: string[];
  data_streams: DataStream[];
  alert_thresholds: AlertThreshold[];
  colony_slug?: string;
  color: string;
  status: 'active' | 'paused' | 'archived';
  created_at: number;
}

export type SubjectEntityType =
  | 'person'
  | 'company'
  | 'topic'
  | 'legislation'
  | 'market'
  | 'competitor'
  | 'creator';

export interface DataStream {
  source: string;
  source_type: string;
  description: string;
  active: boolean;
}

export interface AlertThreshold {
  condition: string;
  action: 'brief' | 'immediate' | 'silence';
}
