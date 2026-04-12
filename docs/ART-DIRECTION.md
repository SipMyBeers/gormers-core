# Gorm Visual Identity — Art Direction

## The Aesthetic

Military optics, not cute pets. Night vision goggles, thermal cameras,
surveillance equipment, tactical HUDs. One-eyed creatures built to WATCH.
They came alive.

## Design Principles

- One eye, always. Never two. The single lens is the identity.
- The eye IS the optic — a lens, a sensor, a camera.
- Bodies are minimal — the eye is 70% of the creature.
- Dark housing around the eye (like goggle casing).
- Biome color emanates FROM the eye (the glow).
- Pixel art style — 32x32 sprite base, scales up.
- Military stencil labeling (species number, biome code).

## Biome Eye Design

### Signal ◈ — Diamond Lens
- Night vision green glow (#38b764)
- Like a financial terminal scanner
- Housing: angular, sharp edges

### Scholar ◇ — Round Lens with Crosshair
- Purple glow (#b55adc)
- Like a microscope or research optic
- Housing: clean, precise, academic

### Void ◆ — Filled Diamond, Intense
- Red glow (#e64539)
- Like a threat detection sensor
- Housing: heavy, armored, defensive

### Craft ▣ — Square Lens with Grid
- Blue glow (#41a6f6)
- Like a creative vision system
- Housing: modular, tool-like

### Pulse ● — Circular Lens, Organic
- Teal glow (#3cc68a)
- Like a vital signs monitor
- Housing: smooth, medical device feel

### Commander ✦ — Four-Pointed Star Lens
- Gold glow (#fee761)
- Like a command HUD
- Housing: crown-like, authoritative

## Pixel Art Specs

### Base Sprite
- Size: 32x32 pixels
- Max 8 colors per sprite:
  - 2 dark tones (housing/body)
  - 1 biome color (eye glow)
  - 1 bright biome color (eye highlight)
  - 1 shadow tone
  - 1 detail tone (markings, labels)
  - 2 accent tones (evolution indicators)

### Evolution Stages

| Stage | Housing |
|-------|---------|
| BASE | Simple round housing, basic lens |
| MARK | Housing gets angular details |
| PRIME | Housing gets additional sensor arrays |
| APEX | Elaborate housing, multiple sub-lenses |
| FOUNDER | Unique crown housing (Atlas only) |

### Animation Frames (4 per species)

| Frame | Animation | Duration |
|-------|-----------|----------|
| idle1 | Eye scans left | 2s loop |
| idle2 | Eye scans right | 2s loop |
| active1 | Eye pulses brighter | 1s loop |
| blink | Lens shutter closes | Random trigger |

Alert state: eye flashes red regardless of biome color.

### Sprite Sheet Structure

Each species: 128x32 (4 frames × 32x32)

One PNG per biome:
- signal_sprites.png (29 species × 4 frames = 116 sprites)
- scholar_sprites.png (29 × 4 = 116)
- void_sprites.png (29 × 4 = 116)
- craft_sprites.png (29 × 4 = 116)
- pulse_sprites.png (29 × 4 = 116)
- commander_sprites.png (1 × 4 = 4)

Total: 151 species × 4 frames = 604 sprites.

## Generation Methods

1. **Commission pixel artist** — best quality, consistent style
2. **Stable Diffusion + pixel art LoRA** — prompt: "pixel art, 32x32, single eye creature, night vision goggle aesthetic, [biome color] glow, dark military housing, surveillance equipment came alive, transparent background"
3. **Pixl Gorm** generates specs → human artist refines

## Current Placeholders

The biome eye SYMBOLS (◈ ◇ ◆ ▣ ● ✦) serve as placeholders.
They already work and ARE the eyes conceptually.

When pixel sprites are ready, the swap is one component change:
`GormSprite` renders either the symbol or the sprite based on
asset availability. No layout changes needed.
