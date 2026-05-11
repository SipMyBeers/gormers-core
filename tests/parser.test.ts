import { describe, it, expect } from 'vitest';
import {
  parseGormYaml,
  serializeGormYaml,
  validateGormDef,
  encryptGorm,
  decryptGorm,
} from '../src/parsers/GormParser';
import type { GormDef } from '../src/types/GormDef';

const VALID_GORM_YAML = `
identity:
  name: TestGorm
  species_id: 99
  biome: signal
  rarity: common
  eye_shape: narrow
  eye_state: scanning
  soul: "Markets move before news breaks."
  color_palette:
    primary: "#34d399"
    secondary: "#064e3b"
    accent: "#a7f3d0"
engines:
  sde:
    enabled: true
    threshold: 0.3
  ahe:
    enabled: true
    threshold: 0.6
habitats:
  domains:
    - test.com
  min_habitat_minutes: 15
  encounter_probability: 0.5
voice:
  style: terse_numeric
  format: short_bursts
  example_patterns: []
skills: []
triggers: []
export:
  version: 1
  format: yaml
  encrypted: false
`;

describe('parseGormYaml', () => {
  it('parses a valid .gorm YAML string', () => {
    const def = parseGormYaml(VALID_GORM_YAML);
    expect(def.identity.name).toBe('TestGorm');
    expect(def.identity.biome).toBe('signal');
    expect(def.identity.species_id).toBe(99);
  });

  it('throws on missing identity', () => {
    const bad = `engines:\n  sde:\n    enabled: true\n  ahe:\n    enabled: true\nhabitats:\n  domains: [test.com]\nvoice:\n  style: s\n  format: f\nexport:\n  version: 1\n`;
    expect(() => parseGormYaml(bad)).toThrow('identity is required');
  });

  it('throws on soul exceeding 150 characters', () => {
    const longSoul = 'x'.repeat(151);
    const bad = VALID_GORM_YAML.replace(
      '"Markets move before news breaks."',
      `"${longSoul}"`
    );
    expect(() => parseGormYaml(bad)).toThrow('soul must be under 150 characters');
  });

  it('throws on unknown biome', () => {
    const bad = VALID_GORM_YAML.replace('biome: signal', 'biome: unknown_biome');
    expect(() => parseGormYaml(bad)).toThrow('identity.biome must be one of');
  });
});

describe('validateGormDef', () => {
  it('returns valid for a complete definition', () => {
    const def = parseGormYaml(VALID_GORM_YAML);
    const result = validateGormDef(def);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('accumulates multiple errors', () => {
    const result = validateGormDef({});
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
    expect(result.errors).toContain('identity is required');
  });
});

describe('serializeGormYaml roundtrip', () => {
  it('parse → serialize → parse produces identical identity', () => {
    const original = parseGormYaml(VALID_GORM_YAML);
    const serialized = serializeGormYaml(original);
    const reparsed = parseGormYaml(serialized);
    expect(reparsed.identity).toEqual(original.identity);
    expect(reparsed.identity.soul).toBe(original.identity.soul);
  });
});

describe('encrypt / decrypt roundtrip', () => {
  it('decrypted output matches original YAML', () => {
    const passphrase = 'test-passphrase-32chars-long-ok!';
    const input = serializeGormYaml(parseGormYaml(VALID_GORM_YAML) as GormDef);
    const encrypted = encryptGorm(input, passphrase);
    const decrypted = decryptGorm(encrypted, passphrase);
    expect(decrypted).toBe(input);
  });

  it('decryption fails with wrong passphrase', () => {
    const input = serializeGormYaml(parseGormYaml(VALID_GORM_YAML) as GormDef);
    const encrypted = encryptGorm(input, 'correct-passphrase-long-enough!!');
    expect(() => decryptGorm(encrypted, 'wrong-passphrase-long-enough!!!!'))
      .toThrow();
  });
});
