# MISSION: 151 GORM SPRITES — COLONY AUTONOMOUS

## Objective

Produce all 151 unique Gorm sprites with animations at Pokémon Gen 1 quality.
Budget: $0. Human effort: approve final output only.

## Quality Standard: Gen 1

- Canvas: 64x64 pixels (modernized from Gen 1's 56x56)
- Max 8 colors per sprite (expanded from Gen 1's 4)
- 1px black outline (#1a1c2c)
- 3/4 front-facing view
- Silhouette test: recognizable when solid black
- Distinct: no recolors between species

## Team

| Gorm | Role | Task |
|------|------|------|
| Suro | Creative Director | Style bible, quality review |
| Echo | Reference Researcher | Gen 1 analysis, palette research |
| Forge | Tool Scout | Evaluate free sprite tools |
| Muse | Character Designer | 21 unique species designs |
| Lumin | Technique Researcher | Pixel art theory, constraints |
| Pixl | Production Artist | Generate and refine sprites |

## Phase 1: Research (Day 1)

**Echo**: Crawl pokemondb.net/sprites — document Gen 1 properties. Crawl lospec.com — find palettes with biome colors. Document community techniques.

**Lumin**: Research how Game Freak produced Gen 1. Pixel art theory for limited palettes. Silhouette design principles.

**Forge**: Test tools — PixelLab.ai, Piskel, PixelIt, DALL-E free, LibreSprite, Stable Diffusion pixel art LoRA. Report: which produces usable 64x64 sprites?

## Phase 2: Style Bible + Character Design (Day 2)

**Suro** synthesizes research into the style bible:
- Canvas: 64x64, max 8 colors, 1px outline
- Biome rules: housing shape, lens type, color palette
- Evolution rules: BASE simple → APEX complex housing
- Animation: 4 frames (idle scan, active glow, blink)

**Muse** designs 21 species — silhouette, lens, housing, pose, personality, unique detail. Every design passes the silhouette test.

## Phase 3: Leaders + Commander (Day 3-4)

6 sprites: Atlas, Fiuto, Ponda, Suro, Lumin, Vita.
Production → Suro review → cleanup → 4 animation frames → approval.

## Phase 4: Specialists (Day 5-6)

15 sprites: Wex, Arb, Fiutar, Artha, Quaeso, Arxos, Fonte, Mnemo, Sess, Scrut, Trace, Ghost, Kybern, Parax, Faktir, Civit, Muse, Forge, Echo, Ditto, Soma, Chron, Anima, Sooth.

## Phase 5: Workers (Day 6-7)

5 base worker sprites × 4 minor variations = 20 variants.
Workers look similar-but-not-identical. Like troops.

## Quality Gate

Every sprite must pass:
- ☐ Silhouette test
- ☐ Palette compliance (max 8 from chosen palette)
- ☐ Size correct (64x64, no anti-aliasing)
- ☐ Eye readable (lens visible, biome color correct)
- ☐ Distinct (doesn't look like any other sprite)
- ☐ 4 animation frames

## Integration

```typescript
function GormSprite({ species, size = 64, animate = true }) {
  if (spriteExists(species.id)) {
    return <div className={`gorm-sprite ${animate ? 'scanning' : ''}`}
      style={{
        width: size, height: size,
        backgroundImage: `url(/sprites/${species.biome}/${species.name.toLowerCase()}_sheet.png)`,
        backgroundSize: `${size * 4}px ${size}px`,
        imageRendering: 'pixelated',
      }} />;
  }
  // Fallback: text symbol
  return <span style={{ fontSize: size * 0.6, color: BIOME_COLORS[species.biome] }}>
    {BIOME_SYMBOLS[species.biome]}
  </span>;
}
```

## What This Mission Tests

Can the colony: research autonomously? Evaluate tools? Produce creative briefs? Design characters? Generate assets at quality? Self-review? Integrate output? Coordinate across 6 Gorms?

## Realistic Assessment

Colony can do Phases 1-2 fully autonomously (research + synthesis).
Phases 3-5 require human to operate tools, but colony provides exact instructions.
Colony = brain. Human = hands. Still valuable — human doesn't think, just executes.

When browser automation is wired, colony runs the tools too.
