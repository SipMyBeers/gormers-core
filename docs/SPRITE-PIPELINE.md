# Gorm Sprite Pipeline — from concept to 151 sprites

## The Concept

Night vision goggle pixelated = a Gorm. Single eye. Dark housing.
Military labeling. Biome glow. Not a cute creature. A surveillance
device that came alive.

## Pipeline — 4 Steps

### Step 1: Generate 5 base templates (PixelLab.ai)

Prompt per biome:

```
"32x32 pixel art sprite, single eye creature, [AESTHETIC]
aesthetic, [COLOR] glowing lens, dark [HOUSING] housing,
transparent background, game sprite, 8-color palette"
```

| Biome | Aesthetic | Color | Housing |
|-------|-----------|-------|---------|
| Signal | night vision goggle | green #38b764 | angular sharp |
| Scholar | microscope lens | purple #b55adc | precise clean |
| Void | threat sensor | red #e64539 | heavy armored |
| Craft | camera lens | blue #41a6f6 | modular tool |
| Pulse | vital signs monitor | teal #3cc68a | smooth medical |
| Commander | command HUD | gold #fee761 | crown-like |

### Step 2: Apply Lospec palette

Recommended: **ENDESGA-32** (32 colors, professional standard)
Alternative: PICO-8 (16 colors, iconic constraint)

Download from https://lospec.com/palette-list
Apply in PixelIt or Aseprite to force color consistency.

### Step 3: PixelIt for photo reference

https://giventofly.github.io/pixelit/#tryit

Night vision photo → 32px wide → Lospec palette applied.
Output is a starting point, not the final sprite.

### Step 4: Manual refinement

Clean up in Aseprite or Piskel (piskelapp.com, free):
- Eye clearly visible and centered
- Housing silhouette reads at 32x32
- Biome-specific details added
- Evolution variations created

## Only 21 Unique Sprites Needed

| Count | Type | Usage |
|-------|------|-------|
| 5 | BASE (one per biome) | All 120 workers share |
| 5 | MARK | ~10 Mark specialists |
| 5 | PRIME | ~10 Prime specialists |
| 5 | APEX | 5 biome leaders |
| 1 | FOUNDER | Atlas only |

Named specialists use the sprite matching their evolution stage.

## Evolution Housing Progression

- **BASE**: Simple round housing, basic lens
- **MARK**: Angular details, small antenna
- **PRIME**: Additional sensor arrays, side-mounted optics
- **APEX**: Full tactical housing, multiple sub-lenses
- **FOUNDER**: Unique crown housing

## Animation Frames (4 per sprite)

| Frame | Effect |
|-------|--------|
| idle1 | Eye looking slightly left |
| idle2 | Eye looking slightly right |
| active | Eye glow brighter (2px wider) |
| blink | Eye closed (horizontal line) |

21 sprites × 4 frames = 84 total frames.

## Sprite Sheet Format

Per biome: 128x128 PNG (4 evolution rows × 4 frame columns)

```css
.gorm-sprite {
  width: 32px; height: 32px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@keyframes gorm-scan {
  0%, 45% { background-position-x: 0; }
  50%, 95% { background-position-x: -32px; }
}
```

## Scaling

| Context | Size | Scale |
|---------|------|-------|
| District windows | 32x32 | 1x |
| Interior cells | 64x64 | 2x |
| Info popup | 96x96 | 3x |
| Tamagotchi | 128x128 | 4x |
| Gormex card | 64x64 | 2x |

Always use `image-rendering: pixelated` — no smoothing.

## Quick Start — 6 Sprites Today

1. PixelLab.ai → generate 5 APEX sprites + 1 Commander
2. Clean up in Piskel
3. Export as 32x32 PNGs, transparent background
4. Drop in `public/sprites/`
5. Update GormSprite to render `<img>` instead of text symbols
6. Leaders + Atlas get real sprites, everyone else keeps ◈ ◇ ◆ ▣ ● ✦

~60 minutes for an immediate visual upgrade.

## Incremental Rollout

GormSprite component:
```
if spriteExists(species.id) → render <img>
else → render text symbol fallback
```

Leaders first. Then specialists. Then workers.
Text symbols work perfectly until sprites arrive.

## Resources

- PixelLab.ai — AI sprite generation
- Piskel (piskelapp.com) — free online pixel editor
- Aseprite — professional pixel art tool ($20)
- Lospec (lospec.com/palette-list) — curated palettes
- PixelIt (giventofly.github.io/pixelit) — photo to pixel
- Gamer Geeks text generator — pixel font labels
