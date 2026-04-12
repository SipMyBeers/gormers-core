# GORM File Format Specification v1.0

GORM = Goal-Oriented Reasoning Module

## File Types

| Extension | Purpose | Format |
|-----------|---------|--------|
| `.gorm` | Identity + soul + skills + config | Markdown with YAML frontmatter |
| `.skill` | Portable capability any Gorm can learn | Markdown with YAML frontmatter |
| `.gormrecord` | Exported knowledge record | JSON |

## Principles

- The file IS the creature. Copy it → the Gorm moves. Delete it → it's gone.
- Human-readable. LLM-native. Git-friendly. Portable.
- Soul never transfers between Gorms. Skills do.
- Records are data, not identity. JSON is correct for data.

## .gorm File Structure

```
---
name: string          # Display name
species: number       # Species ID (1-151)
biome: string         # signal | scholar | void | craft | pulse | founder
evolution: string     # base | mark | prime | apex | founder
role: string          # worker | specialist | leader | commander
rarity: string        # common | uncommon | rare | epic | legendary | mythic
version: semver       # File version
created: date         # ISO date
modified: date        # ISO date (optional)
author: email         # Creator email
colony: string        # Colony slug
deployed_to: [string] # Project slugs
records_produced: int # Total GormRecords created
total_claims: int     # Accumulated skill claims (optional)
---

# [Name]

> [Soul statement — one line, the operating philosophy]

## Soul
[Extended soul description — personality, approach, values]

### Voice
[How this Gorm speaks]

### Values
[What this Gorm prioritizes]

## Skills
### [skill_name]
[[skills/skill_name]]     ← wiki-link to shared .skill file
OR inline skill description

## Engines
### [ENGINE_CODE]
[key: value config pairs]

## Triggers
- **[trigger_name]**: [condition description]

## Habitats
- [url or data source]
```

## .skill File Structure

Same markdown + YAML frontmatter as .gorm files.
Skills are standalone — any Gorm can reference them via `[[skills/name]]`.

```
---
name: string
biome: string         # Primary biome this skill belongs to
difficulty: string    # base | mark | prime | apex
requires: [string]    # Capabilities needed
version: semver
author: email
---

# [Skill Name]

> [One-line description]

## What this skill does
## Process
## Output format
## Configuration
```

## .gormrecord Format (JSON)

```json
{
  "id": "string",
  "gorm_id": "string",
  "engine": "string",
  "record_type": "string",
  "content": "string",
  "confidence": 0.0-1.0,
  "status": "active|flagged|deprecated|validated",
  "source_url": "string",
  "source_type": "string",
  "tags": ["string"],
  "embedding": [float],
  "created_at": "ISO-8601",
  "metadata": {}
}
```

## Directory Structure

```
colony/
├── colony.gorm          ← Colony manifest
├── gorms/               ← One .gorm per creature
├── skills/              ← Shared portable skills
├── brain/               ← SQLite + exports
│   ├── gorm_records.db
│   └── exports/
└── docs/                ← Specifications + vision
```

## Pipeline Integration

The .gorm file becomes the LLM system prompt:

```python
gorm = parse_gorm_file('gorms/fiuto.gorm')
system_prompt = gorm_to_llm_context(gorm, skills)
response = await call_gemma(system=system_prompt, prompt=content)
```

The character is the config. The markdown is the instruction set.

## Instance vs Blueprint

A `.gorm` file is a **species blueprint**, not a creature.

Copying a `.gorm` file gives you the recipe. But deploying requires a server-side unlock in the species registry. The value is the trained instance — months of accumulated GormRecords, tuned thresholds, deployment history. None of that transfers when a file is copied.

**The file can be copied. The creature cannot.**

### Rarity Tiers

| Tier | Species IDs | Unlock Method |
|------|------------|---------------|
| Common | 1-120 (workers) | Auto-unlocked for all users |
| Uncommon | Mark specialists | Feed 10 URLs to relevant biome |
| Rare | Prime specialists + Apex leaders | Complete Hunt encounter (3 specific sources) |
| Legendary | 151 (Atlas) | One per colony, auto-created |

### Anti-sharing Design

Species deployment requires server-side unlock verification. A .gorm file without a corresponding unlock record = locked in Gormex. Sharing the file is free marketing — the recipient still needs to earn or purchase the unlock.

### Revenue Model

1. **Species unlocks** — free/hunt/purchase (acquisition)
2. **Skill files** — marketplace purchase (capability expansion)
3. **Expert Gorm subscriptions** — monthly access to trained instances (core revenue, 70/30 split)
