import type { GormDef } from '../types/GormDef';

/**
 * Parses and serializes .gorm files.
 * Format is YAML for human readability.
 * Encrypted at rest with AES-256 when export.encrypted = true.
 *
 * NOTE: This is the schema definition. Actual YAML parsing
 * uses js-yaml (TS) or PyYAML (Python). Encryption uses
 * node:crypto (TS) or cryptography (Python).
 */

export function validateGormDef(def: Partial<GormDef>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!def.identity?.name) errors.push('identity.name is required');
  if (!def.identity?.species_id) errors.push('identity.species_id is required');
  if (!def.identity?.biome) errors.push('identity.biome is required');
  if (!def.identity?.soul) errors.push('identity.soul is required');
  if (def.identity?.soul && def.identity.soul.length > 100) errors.push('identity.soul must be under 100 characters');

  if (!def.engines) errors.push('engines config is required');
  if (!def.habitats?.domains?.length) errors.push('at least one habitat domain is required');

  if (!def.voice?.style) errors.push('voice.style is required');

  return { valid: errors.length === 0, errors };
}

/**
 * The 4-file export system.
 * When a user exports a Gorm, they get:
 * 1. agent.gorm     — the GormDef (identity, config, voice)
 * 2. memory.json     — user calibration data
 * 3. skills.sqlite   — GormRecords database for this Gorm
 * 4. mcp.json        — tool/API configuration
 */
export interface GormExportBundle {
  agent: GormDef;
  memory: UserCalibration;
  skills_db_path: string;    // path to SQLite file with GormRecords
  mcp: MCPConfig;
}

export interface UserCalibration {
  approved_categories: Record<string, number>;
  dismissed_categories: Record<string, number>;
  learned_confidence_threshold: number;
  preferred_signal_format: string;
  preferred_verbosity: number;  // 0=terse, 1=verbose
}

export interface MCPConfig {
  tools: string[];
  api_keys_required: string[];  // names of keys, NOT values
  endpoints: Record<string, string>;
}
