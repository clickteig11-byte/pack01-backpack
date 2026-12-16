# PACK 01 — Build Specification (`05-pack01-backpack`)

- **Niche:** Modular Tech Backpack
- **Hero Headline (Live HTML on z-10):** `CARRY EVERYTHING. FEEL NOTHING.`
- **Subline:** 24L Cordura Ballistic • Weatherproof
- **Primary CTA:** `BUY — $240`
- **Transparent Top Nav (NO solid background):** Left: `PACK 01 // MODULAR` | Right: `SPECS, REVIEWS, BUY — $240`

## Assets in This Folder
- **reference**: `hero-ref.jpg`
- **foreground_png**: `fg-backpack-knolling.png`
- **background**: `CSS crisp studio off-white (#F6F6F3)`

## Color Palette
- **bg**: `#F6F6F3`
- **text_primary**: `#111111`
- **accent_olive**: `#4A523B`

## Typography
- **Display Font:** Anton / Syne ExtraBold / Inter Black, tight-tracked, massive stacked 2-line display text
- **UI Font:** JetBrains Mono / Inter Medium

## 3-Layer Z-Index Stack (Mandatory)
- z-0: Bright studio off-white backdrop
- z-10: Massive jet-black stacked display text 'CARRY EVERYTHING.' / 'FEEL NOTHING.' centered in the upper-middle viewport
- z-20: Transparent PNG cutout (fg-backpack-knolling.png) of the unzipped olive backpack and surrounding gear overlapping the bottom of 'FEEL NOTHING.'
- z-30: Transparent top nav (no solid bar, no hairline border)

## Scroll & Interactive Behavior
As the user scrolls down, the knolling flat-lay smoothly compresses/scales toward center while interactive compartment hotspots highlight the 16-inch laptop sleeve, magnetic camera cube, insulated bottle pocket, and quick-access tech pouch.

## QA Checklist
- [ ] Top navbar is 100% transparent over the hero background (no solid header strip).
- [ ] Giant display text is live HTML/CSS on `z-10`, physically overlapped by the transparent PNG cutout on `z-20`.
- [ ] Exact headline spelling verified (`CARRY EVERYTHING. FEEL NOTHING.`).
- [ ] Smooth 60fps scroll parallax + interactive cart/configurator below the fold.
- [ ] Responsive on desktop (1440px) and mobile (390px) with zero horizontal overflow.
