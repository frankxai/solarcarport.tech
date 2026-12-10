# Cinematic brief: solar carport as a measured object

**Scope:** `solarcarport.tech` public landing experience, mobile first. Replaces the IONOS Website Builder page that is live today (63 KB static HTML, no cart, no configurator). The Next.js app in this repo is the target, currently not deployed.

**Author:** opencode harness, DeepSeek V4.1 Flash, 8 Dec 2026, revision 1.
**Status:** draft for builder. Not reviewed, not built, no visuals rendered.
**Binds to:** `src/app/page.tsx`, `src/components/Hero.tsx`, `ProductShowcase.tsx`, `configurator/*`, `tailwind.config.ts`, `globals.css`.

The buyer is a German self-builder or small installer with one question: *will it fit over my parking spots, and will it hold.* Everything below answers that question with the object itself.

---

## 1. The one scroll story

One object: a carport over N parking spots, where N is the number the visitor types. Seven beats, one continuous camera. No beat is a section break; the sticky stage holds while copy and geometry advance.

Camera rule for all beats: distance and field of view are computed from the current span, so a 100-bay array never shrinks into a hairline and a 1-bay carport never floats in empty sky.

| # | On screen | What physically changes | What the viewer learns |
|---|---|---|---|
| 1 | One painted bay marking on wet asphalt, low sun grazing the line. No carport yet. | Camera sits at 1.6 m eye height, 3.5 m back, near-orthographic. Nothing moves. | The unit is a parking bay, not a building. |
| 2 | Camera drops to grade. Concrete footing with anchor bolts, four threaded rods, aggregate visible. The first post rises out of the frame's bottom edge. | Camera height 1.6 m → 0.25 m over the beat. Footing materialises below the ground line, never "fades in whole". | It is anchored in concrete, not placed on gravel. |
| 3 | Side elevation, whole row in frame. Load path traced footing → post → beam → purlin → module clamp, one vermilion line per joint. | Camera pulls to a true elevation at the row's midpoint; the highlight runs along the path in 0.9 s once, then holds. | This is the structural beat. Span, anchoring and load path read in one frame without a drawing. |
| 4 | Camera rises to 30 degrees. The module grid lands on the bay grid: one module row per bay pitch, portrait modules, black anodised frames. | Bay pitch count and module count resolve into alignment. Edges snap to the grid with a 4 px optical overlap, never a bounce. | The roof is cut to the bay count. Nothing is surplus. |
| 5 | Sun sweeps ~25 degrees of azimuth behind the array. Glass goes from mirror to transparent; the module grid throws a hard shadow onto the asphalt bay from beat 1. | One light, one environment. Shadow of the grid arrives on the ground; no bloom, no lens flare. | It is shade and power in the same surface. |
| 6 | Camera travels along the row. Two bays, then ten, then the commercial row, same section repeating. | Instance count increases along X at constant section; camera dollies at a speed proportional to bay pitch so the rhythm never changes. | A fleet is the same part repeated. Length is a multiplier, not a new product. |
| 7 | Return to the exact frame 1, now with dimension lines: bay count, row length, module count. One button. | Camera interpolates back to the start pose over the last 15 % of scroll. Dimension labels resolve in sequence. | Your configuration is the last frame. The loop closes. |

Beat 7 hands off to the configurator. The configurator is the same object at the same camera, not a new screen.

---

## 2. What has to be true for this to be cinematic instead of sloppy

Three things cannot be faked. If any is missing, cut the 3D and ship photography instead. A wrong render is worse than no render.

1. **Real dimensions drive the camera.** The model is built in millimetres from datasheets. Camera framing is derived from span, not art-directed per frame. If the bay pitch, beam depth or footing size is unknown, the beat does not ship.
2. **Materials respond to light.** One sun, one sky environment, one ground bounce. Powder coat is matte with a faint orange-peel normal. Glass transmits and reflects in the same shader. No emissive edges, no glow passes, no gradient overlays doing the work that light should do.
3. **Motion only explains state.** Every animation answers "what changed since the last frame". If the answer is "nothing", the animation does not exist.

**We refuse, explicitly:**

- Generic hero → three cards → CTA. This is what `ProductShowcase.tsx` is today and it does not survive this brief.
- A 3D orb, cube or particle field with no product in it.
- Parallax on body text.
- Everything fading in on load. At rest, the page is already complete.
- Fake scarcity, invented lead times, "trusted by" counters.
- Invented prices. `SolarConfigurator.tsx` currently computes a base price (3.200 € / 5.200 € / spots × 2.650 €) and a payback figure from assumptions nobody has verified. None of that appears in this experience. No number ships unless its source is named.
- Testimonials and logos until real ones exist.

---

## 3. Art direction

The page is a site visit at 17:40 in late September, not a product launch. Neutral graphite and wet asphalt carry the frame. The sun is white, never orange. The only saturated colour on the page is the dimension annotation, and it appears only where something is being measured or acted on.

### Palette

| Token | Hex | Role |
|---|---|---|
| `ink` | `#101214` | Page ground, asphalt shadow, status bar |
| `powder` | `#383E42` | RAL 7016 powder coat, the object's body |
| `glass` | `#1B242B` | Module front glass at rest |
| `glass-tint` | `#2E3F49` | Module glass in transmission |
| `concrete` | `#B8B2A7` | Footing, kerb, the only warm large area |
| `paper` | `#F4F1EA` | Primary text on dark, warm off-white |
| `muted` | `#8C8B86` | Secondary text, captions |
| `line` | `rgba(244,241,234,0.14)` | Hairlines, dimension rules |
| `mark` | `#E4472B` | Vermilion. Dimension lines, load path, primary action. Nothing else. |

`mark` is surveyor's marking paint. One hue, one job. If it appears twice on a screen for two different reasons, the screen is wrong.

### Type

Self-host through `next/font/local` or `next/font/google`. The CDN `<link>` in `layout.tsx` goes.

| Role | Family | Weights | Use |
|---|---|---|---|
| Display | **Archivo** (variable, width 100) | 600 | H1, beat headlines. Tracking `-0.035em`, line height `0.92`. |
| Body | **Instrument Sans** (variable) | 400, 500 | Paragraphs, UI labels, buttons. `1.0625rem / 1.65` mobile. |
| Annotation | **IBM Plex Mono** | 400, 500 | Dimensions, bay counts, module counts, technical captions. `tabular-nums`. |

German compounds are long (`Solarterrassenüberdachung`). Display tracking never goes positive to compensate; measure caps at 62ch and long words get `hyphens: auto` with `lang="de"`.

### Light model

- Time: late afternoon, sun elevation 15–20°, low enough to throw long shadows across the bays.
- Direction: light source behind-left of camera, travelling left to right. Shadows fall into the open right side of frame, which is where copy goes. One sun for the whole page.
- Contrast: high on the object edges (specular on glass, sharp shadow on asphalt), low in the environment. No pure black, no pure white.
- Fill: sky dome only. Bounce from asphalt is warm-neutral, bounce from concrete is stronger and warmer. No rim lights.

### Material treatment

| Surface | Treatment |
|---|---|
| Powder-coated aluminium | Base `#383E42`, roughness 0.55, metallic 0.0, no clearcoat, subtle orange-peel normal at 0.15 strength, micro-scratches only visible inside 1 m |
| Glass-glass module | Transmission 0.12 in `dark`, 0.55 in `translucent`; IOR 1.52; front reflection 0.04; busbar lines as normal map, never geometry; thin blue-green edge tint |
| Module frame | Black anodised `#1F2225`, roughness 0.35 |
| Concrete footing | `#B8B2A7`, roughness 0.9, aggregate micro-normal, no stain decals, no perfect edges |
| Asphalt | `#16181A`, roughness 0.85, thin sheen where damp, never mirror |

### Spacing and rhythm

4 px base, 8 px rhythm. Sections: 64 px mobile, 96 px tablet, 160 px desktop top and bottom. Component padding: 16 / 24 / 32. Max text measure 62ch. Corner radius 2 px on chrome and frames, 0 on the object's own surfaces. No pills except a status tag.

### Tokens to paste

```ts
// tailwind.config.ts, inside theme.extend
colors: {
  ink: '#101214',
  powder: '#383E42',
  glass: { DEFAULT: '#1B242B', tint: '#2E3F49' },
  concrete: '#B8B2A7',
  paper: '#F4F1EA',
  muted: '#8C8B86',
  mark: '#E4472B',
  line: 'rgba(244,241,234,0.14)',
},
fontFamily: {
  display: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
  sans: ['var(--font-instrument)', 'system-ui', 'sans-serif'],
  mono: ['var(--font-plex-mono)', 'ui-monospace', 'monospace'],
},
fontSize: {
  display: ['clamp(2.5rem, 9vw, 6.5rem)', { lineHeight: '0.92', letterSpacing: '-0.035em' }],
  beat: ['clamp(1.5rem, 5vw, 2.75rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
  body: ['1.0625rem', { lineHeight: '1.65' }],
  note: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.02em' }],
},
borderRadius: { none: '0', hair: '2px' },
maxWidth: { prose: '62ch' },
```

```css
/* globals.css */
:root {
  --dur-press: 120ms;
  --dur-ui: 240ms;
  --dur-beat: 480ms;
  --ease-out: cubic-bezier(0.22, 0.61, 0.36, 1);
  --ease-inout: cubic-bezier(0.4, 0, 0.2, 1);
}
```

Also change `themeColor` from the current `#071019` blue-black to `#101214`, or Android draws a visible band above the first frame. Add `viewport-fit=cover` and pad the action bar with `env(safe-area-inset-bottom)`.

---

## 4. First viewport on a phone (360 × 800)

One message, one action, no logo wall, no badge row.

```
0 ───────────────────────────────  status bar, ink
   frame 1: single bay marking, wet asphalt,
   sun from the left, 62svh tall, full bleed
499 ───────────────────────────────
   H1 (display 600, 2 lines, 360-40 wide)
   "1 Stellplatz. 2 Stellplätze.
    So viele Sie haben."
   ── 24px ──
   sub (body 400, muted, 2 lines)
   "PV-Überdachung aus Aluminium mit
    Glas-Glas-Modulen. Sie geben die
    Stellplätze ein, wir zeigen, was
    darüber passt."
   ── 32px ──
   [ Stellplätze eingeben ]  ← 56px tall, full width - 40
   "Ohne Anmeldung." (note, muted, centered)
700 ───────────────────────────────
   thumb zone, 1px vermilion scroll tick at right edge
800 ───────────────────────────────  home indicator
```

Rules for this screen:

- Shell is `100svh` on the hero, never bare `100vh`. Header is not sticky until scroll passes 80 px, then it is 48 px tall with `backdrop-filter` and no border.
- H1 must fit in two lines at 360 px. If it wraps to three, the size clamp is wrong, not the words.
- The button sits at y≈660–716. It is the only interactive element above the fold. `min-height: 56px`, radius 2 px, `mark` background, ink text, 16 px label.
- Hover styling only inside `@media (hover: hover) and (pointer: fine)`. On touch, `:active` gives a 120 ms 0.985 scale.
- The scroll tick at the right edge is 1 px wide, `mark`, filling with scroll progress. It is a cue, not a control.
- Frame 1 poster is the LCP element: AVIF at 1080 w, target under 60 KB, `priority`, explicit aspect ratio, zero CLS when the film arrives.

---

## 5. Motion budget

Nine moving things. Everything else is static. Durations in ms.

| Element | Trigger | Duration / easing | Reduced-motion substitute |
|---|---|---|---|
| Camera track through 7 beats | Scroll progress inside a 700svh sticky stage, mapped linearly | n/a, `p → t` linear. Never eased, never scroll-hijacked. | 7 static frames, 150 ms opacity crossfade, no camera movement |
| Beat copy swap | Progress crosses a beat boundary | 240 ms out `ease-inout`, 240 ms in `ease-out`, 40 ms overlap | Instant swap |
| Bay append | `spots` changes in configurator | 480 ms `ease-out`, 40 ms stagger per bay, max 6 bays animate | Instant count change, number updates |
| Load-path trace | Beat 3 enters at 60 % viewport | 900 ms `stroke-dashoffset` draw, `ease-out`, once per session | Path drawn solid on arrival, label static |
| Dimension lines + figures | Beat 7 enters | 240 ms fade + 2 px rise, 60 ms stagger | All visible on arrival |
| Sun azimuth sweep | Progress 0.55 → 0.70 | Linear with progress | Fixed light, no sweep |
| Primary button press | `:active`, touch only | 120 ms scale 0.985 | None |
| Scroll progress tick | Native scroll | Continuous, linear | Kept: it reports position, no vestibular risk |
| Film-over-poster handoff | First 3D frame ready | 200 ms opacity | None needed, poster stays if 3D never loads |

Cut from the brief before build: card hover tilt, counters that tick up, text that slides in from alternating sides, any loop that runs unattended at rest, any easing on the camera scrub.

The current global `prefers-reduced-motion` block sets every transition to `0.01ms !important`. That flattens the crossfade this brief depends on. Replace it with per-element reduced paths above, and keep `scroll-behavior: auto`.

---

## 6. The asset requirement

**One GLB, millimetres, Y-up.** Nodes are named so the builder can address them: `footing`, `anchor_bolt`, `post`, `beam_main`, `beam_edge`, `purlin`, `rail`, `clamp`, `module`, `cable_tray`, `wallbox`, `battery`. One bay unit is a group that instances along X.

Required accuracy:

- Bay pitch 2,50 × 5,00 m nominal `[OPEN: confirm against the ordered system's datasheet]`.
- Beam depth and post section read as real on elevation. No invented values; a per-category section table is supplied by engineering `[OPEN]`.
- Module grid is the real module, portrait, correct cell count, correct frame reveal. `[OPEN: module datasheet]`. The 450 W assumption in `SolarConfigurator.tsx` is unverified and does not set geometry.
- Footing modelled below grade, visible in beat 2, with anchor bolts and a 20 mm grout gap.
- Budget: under 180k triangles total, one 2K texture set per material family, KTX2 compression, Draco on geometry. No baked lighting; one directional light plus one HDRI.

**Binding to configurator state.** `ConfiguratorState` already carries the right fields. Map, and only map, what the data supports:

| State | Geometry effect |
|---|---|
| `spots` | Instance count of the bay unit along X. Drives span, camera distance, dimension figures. |
| `category` | Row count and section from the section table. `single` 1 row, `double` 2, `commercial` N rows on the same section, `terrace` different module plane `[OPEN]` |
| `postColor` | Material instance parameter on `post`, `beam_*`, `rail`. Never a second model. |
| `moduleType` | Material swap on `module` only: `dark` vs `translucent` transmission. |
| `wallbox`, `battery`, `ledLighting` | Toggle small sub-nodes, no layout change. |
| `material: steel` | Section table lookup, not a reskin `[OPEN]` |

If a state has no verified geometry behind it, the control does not appear in this experience. Silent fallbacks are how a configurator starts lying.

**Slow phone.** Poster first, film second:

1. Frame 1 poster (AVIF 1080 w) is the LCP. It renders before any JS.
2. 3D initialises only when the sticky stage is within 400 px, `saveData` is false, and `hardwareConcurrency >= 4`. Otherwise the stage stays on per-beat static renders and the story still reads.
3. DPR capped at 2. If median frame time exceeds 22 ms for 1 s, drop to DPR 1 once. No quality menu.
4. `visibilitychange` back to visible resumes at the stored scroll progress. It never replays from frame 1.
5. WebGL context loss shows the poster for the current beat. Never a black rectangle, never a spinner in the stage.

---

## 7. Phone acceptance test

Eight checks, real phone, 60 seconds, pass or fail. One fail blocks the build.

1. On throttled 4G, the hero frame paints before any spinner, and nothing shifts when the film takes over.
2. At 360 × 800 the H1 is fully visible without scrolling, and the button is reachable with the thumb of the holding hand.
3. Scrolling the full stage, the object never leaves the frame edges, and no white or black flash appears between beats.
4. In beat 3 a stranger can point at footing, post, beam and module in one frame and follow the vermilion path without a legend.
5. Changing `spots` grows the roof by exactly one bay, and the dimension figure matches the bays on screen.
6. With "Bewegung reduzieren" on, the same seven beats arrive in order, motionless, with no jump and no empty stage.
7. Rotate to landscape mid-scroll: no black band, no reload, scroll position preserved.
8. No price, no lead time, no customer count, no testimonial, no `[OPEN]` value leaking into visible copy.

---

## 8. The bar, named

Each reference is beaten on one dimension. Matching it is a fail.

| Reference | The single dimension | Pass predicate |
|---|---|---|
| apple.com/macbook-pro | One continuous camera move on one object, zero decorative transitions | No beat contains a transition that is not caused by a change of state |
| tesla.com/solarroof | Showing the mounting, not just the surface | A layperson identifies anchoring and load path in one frame, with no drawing |
| polestar.com configurator | A config change is a physical event | Changing spots animates the bay, not the number |
| teenage.engineering | Material honesty, no gloss or gradient standing in for light | Every surface on screen could plausibly be photographed in the stated light |

Apple is the method reference: one object, real dimensions, its own geometry carrying the scroll. The palette, the glow and the launch-day drama are theirs and stay there.

---

## Open items

- Bay pitch and nominal stall dimensions: `[OPEN]`, confirm against the delivered system.
- Per-category section table (beam depth, post section, footing size, span limits): `[OPEN]`, engineering.
- Module datasheet for the grid: `[OPEN]`.
- Terrace system geometry and whether it shares the bay metric: `[OPEN]`.
- Standard RAL finish per product family: `[OPEN]`.
- Whether a real configurator can show `steel` and `commercial` at all before the section table exists.
- Photography fallback: four JPEGs exist in `public/images` (869 KB to 1 MB each) and are AI visualisations. If the 3D path is not funded, they need replacing with real installs before this brief can be executed at all.
