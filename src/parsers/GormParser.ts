import * as yaml from 'js-yaml';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import type { GormDef } from '../types/GormDef';

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const SALT_LENGTH = 32;
const KEY_LENGTH = 32;
const ITERATIONS = 100000;

// ─── YAML PARSING ────────────────────────────────────

export function parseGormFile(filePath: string): GormDef {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return parseGormYaml(raw);
}

export function parseGormYaml(yamlString: string): GormDef {
  const parsed = yaml.load(yamlString) as unknown as Partial<GormDef>;
  const validation = validateGormDef(parsed);
  if (!validation.valid) {
    throw new Error(`Invalid .gorm file: ${validation.errors.join(', ')}`);
  }
  return parsed as GormDef;
}

export function serializeGormYaml(def: GormDef): string {
  return yaml.dump(def, {
    indent: 2,
    lineWidth: 120,
    noRefs: true,
    sortKeys: false,
    quotingType: '"',
  });
}

export function writeGormFile(def: GormDef, filePath: string): void {
  fs.writeFileSync(filePath, serializeGormYaml(def), 'utf-8');
}

// ─── VALIDATION ──────────────────────────────────────

export function validateGormDef(def: Partial<GormDef>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!def.identity) { errors.push('identity is required'); }
  else {
    if (!def.identity.name) errors.push('identity.name is required');
    if (def.identity.species_id === undefined) errors.push('identity.species_id is required');
    if (!def.identity.biome) errors.push('identity.biome is required');
    if (!['signal', 'scholar', 'craft', 'void', 'founder', 'special'].includes(def.identity.biome)) {
      errors.push('identity.biome must be one of: signal, scholar, craft, void, founder, special');
    }
    if (!def.identity.soul) errors.push('identity.soul is required');
    if (def.identity.soul && def.identity.soul.length > 150) errors.push('identity.soul must be under 150 characters');
    if (!def.identity.eye_shape) errors.push('identity.eye_shape is required');
    if (!def.identity.color_palette) errors.push('identity.color_palette is required');
  }

  if (!def.engines) errors.push('engines config is required');
  else {
    if (!def.engines.ahe) errors.push('engines.ahe is required — all Gorms must have AHE');
    if (!def.engines.sde) errors.push('engines.sde is required — all Gorms must have SDE');
  }

  // Commander (species 151) exempted from habitat requirement
  if (def.identity?.species_id !== 151) {
    if (!def.habitats?.domains?.length) errors.push('at least one habitat domain is required (except Commander)');
  }

  if (!def.voice) errors.push('voice config is required');
  else {
    if (!def.voice.style) errors.push('voice.style is required');
    if (!def.voice.format) errors.push('voice.format is required');
  }

  if (!def.export) errors.push('export config is required');

  return { valid: errors.length === 0, errors };
}

// ─── DIRECTORY LOADING ───────────────────────────────

export function loadGormDirectory(dirPath: string): GormDef[] {
  const files = fs.readdirSync(dirPath).filter((f: string) => f.endsWith('.gorm.yaml'));
  return files.map((f: string) => parseGormFile(path.join(dirPath, f)));
}

// ─── ENCRYPTION ──────────────────────────────────────

function deriveKey(passphrase: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(passphrase, salt, ITERATIONS, KEY_LENGTH, 'sha512');
}

export function encryptGorm(yamlString: string, passphrase: string): Buffer {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(passphrase, salt);
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(yamlString, 'utf-8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([salt, iv, tag, encrypted]);
}

export function decryptGorm(encryptedData: Buffer, passphrase: string): string {
  const salt = encryptedData.subarray(0, SALT_LENGTH);
  const iv = encryptedData.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = encryptedData.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  const ciphertext = encryptedData.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);

  const key = deriveKey(passphrase, salt);
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString('utf-8');
}

export function writeEncryptedGormFile(def: GormDef, filePath: string, passphrase: string): void {
  const encrypted = encryptGorm(serializeGormYaml(def), passphrase);
  fs.writeFileSync(filePath.replace('.yaml', '.encrypted'), encrypted);
}

export function readEncryptedGormFile(filePath: string, passphrase: string): GormDef {
  const encrypted = fs.readFileSync(filePath);
  return parseGormYaml(decryptGorm(encrypted, passphrase));
}

// ─── 4-FILE EXPORT SYSTEM ────────────────────────────

export interface GormExportBundle {
  agent: GormDef;
  memory: UserCalibration;
  skills_db_path: string;
  mcp: MCPConfig;
}

export interface UserCalibration {
  approved_categories: Record<string, number>;
  dismissed_categories: Record<string, number>;
  learned_confidence_threshold: number;
  preferred_signal_format: string;
  preferred_verbosity: number;
}

export interface MCPConfig {
  tools: string[];
  api_keys_required: string[];
  endpoints: Record<string, string>;
}

export function exportGorm(
  bundle: GormExportBundle,
  outputDir: string,
  passphrase?: string
): string {
  const exportDir = path.join(outputDir, `${bundle.agent.identity.name.toLowerCase()}-export`);
  fs.mkdirSync(exportDir, { recursive: true });

  if (passphrase && bundle.agent.export.encrypted) {
    writeEncryptedGormFile(bundle.agent, path.join(exportDir, 'agent.gorm.yaml'), passphrase);
  } else {
    writeGormFile(bundle.agent, path.join(exportDir, 'agent.gorm.yaml'));
  }

  fs.writeFileSync(path.join(exportDir, 'memory.json'), JSON.stringify(bundle.memory, null, 2), 'utf-8');

  if (fs.existsSync(bundle.skills_db_path)) {
    fs.copyFileSync(bundle.skills_db_path, path.join(exportDir, 'skills.db'));
  }

  fs.writeFileSync(path.join(exportDir, 'mcp.json'), JSON.stringify(bundle.mcp, null, 2), 'utf-8');

  return exportDir;
}

export function importGorm(bundleDir: string, passphrase?: string): GormExportBundle {
  const agentEncrypted = path.join(bundleDir, 'agent.gorm.encrypted');
  const agentYaml = path.join(bundleDir, 'agent.gorm.yaml');
  let agent: GormDef;

  if (fs.existsSync(agentEncrypted) && passphrase) {
    agent = readEncryptedGormFile(agentEncrypted, passphrase);
  } else if (fs.existsSync(agentYaml)) {
    agent = parseGormFile(agentYaml);
  } else {
    throw new Error('No agent.gorm.yaml or agent.gorm.encrypted found in bundle');
  }

  const memoryPath = path.join(bundleDir, 'memory.json');
  const memory: UserCalibration = fs.existsSync(memoryPath)
    ? JSON.parse(fs.readFileSync(memoryPath, 'utf-8'))
    : { approved_categories: {}, dismissed_categories: {}, learned_confidence_threshold: 0.5, preferred_signal_format: 'default', preferred_verbosity: 0.5 };

  const skillsPath = path.join(bundleDir, 'skills.db');

  const mcpPath = path.join(bundleDir, 'mcp.json');
  const mcp: MCPConfig = fs.existsSync(mcpPath)
    ? JSON.parse(fs.readFileSync(mcpPath, 'utf-8'))
    : { tools: [], api_keys_required: [], endpoints: {} };

  return { agent, memory, skills_db_path: skillsPath, mcp };
}
