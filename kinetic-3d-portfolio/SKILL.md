---
name: kinetic-3d-portfolio
description: >-
  Build or redesign a MotionSites-inspired 3D metallic dark-and-white editorial
  personal portfolio or studio showroom for ANY major or profession (engineering,
  design/art/media, business/finance/PM, humanities/education/law/medicine, and
  campus graduates or freelancers). Features Living Portrait multi-expression 3D
  mascot, 4-mode 3D spatial exhibition pavilion (ring / coverflow / diagonal glass
  stack / grid), full-screen Awwwards 3-act case study theater, macOS Gaussian
  magnification dock, 60fps rolling odometers & morphing pills, and adaptive lab +
  type/doodle playground. Activate whenever the user asks to create, upgrade, or
  clone a high-craft, non-AI-cliché personal portfolio, interactive resume, or
  digital showcase.
---

# Kinetic 3D Portfolio Builder (`v2.0` Flagship Cross-Discipline System)

Build an Awwwards / MotionSites / 60fps-grade personal digital showroom anchored on five pillars: **Intuitive (直观)**, **Editorial Beauty (美观)**, **Kinetic Motion (炫酷)**, **Interactive Depth (沉浸/科技感)**, and **Human-Centered UX (人性化设计)** — explicitly eliminating generic SaaS grids, cheesy black-screen preloader splashes, and strobing text scrambles.

> **Golden Rule**: NEVER assume the user is a software or hardware engineer. Always run Step 1's profession discovery first and adapt every visual accent, card field, interactive lab instrument, and modal style to their actual discipline!

---

## Step 1: Mandatory Profession-First Discovery & 5-Track Auto-Mapping

Before generating content or UI structure, identify (or confirm with the user):
1. **Major / Profession & Target Visitors**: Who are you and who is visiting? (e.g., internship HR, brand clients, design directors, graduate school advisors, students, readers).
2. **Preferred Cartoon / Stylized Character Style + User Photos**: Let the user pick from 6 diverse cartoon/3D styles (see Step 2) and attach personal reference photo(s), OR describe gender, hairstyle, outfit, and glasses preference.
3. **Accent Palette Preset**: Keep the signature Obsidian `#0C0C0C` ↔ Pure White `#FFFFFF rounded-t-[48px]` editorial alternation, and choose the accent pair from [design-tokens-and-css.md](./references/design-tokens-and-css.md).
4. **Portfolio Inventory**: 4 hero metrics, 6–28 visual case studies (with multi-frame `gallery` storyboards for Top 3 flagship cases), 3–6 workflow pillars, courses/experiences/archive items, and contact details (use clean placeholders if not provided; strip private IDs/schools if requested).

### 5-Discipline Adaptation Matrix

| Track | Target Disciplines | Default Accent Pair | `#sec-lab` Left Interactive Instrument | Floating Console Modal (`#termModalBackdrop` / `#qaModalBackdrop`) |
| :--- | :--- | :--- | :--- | :--- |
| **Track A · 工科与硬科技** | 控制/自动化、机械/CAD、电子/嵌入式、CS/AI、科研 | `#7B2EFF` + `#C7FF3D` | Real-time numerical PID oscilloscope / RAG weight sandbox / FEA load switcher | Geek CLI Terminal (`>_`) |
| **Track B · 设计与数字艺术** | 视觉传达、UI/UX、交互设计、建筑/环艺、摄影、影视动效 | `#2563EB` + `#F59E0B` (or `#7B2EFF` + `#F472B6`) | Live Before/After Split-Curtain 3D Grading Studio (switchable `prism`/`torus`/`cube` 3D meshes + palette CSS copy) | **Interactive Quick Q&A Studio** (`✨ 互动问答`) — zero intimidating CLI jargon |
| **Track C · 商科产品与金融** | 金融量化、商业分析、市场营销、产品经理、咨询 | `#10B981` + `#EAB308` | Live ROI / Growth Funnel Calculator & Portfolio Risk-Return Simulator | **Interactive Quick Q&A Studio** (`✨ 互动问答`) |
| **Track D · 人文社科与医法教传** | 传媒新闻、外语、教育培训、法律、医学、心理学、播客自媒体 | `#F43F5E` + `#818CF8` | Interactive Audio Wave / Diagnostic Matcher / Flip Knowledge Card Deck | **Interactive Quick Q&A Studio** (`✨ 互动问答`) |
| **Track E · 毕业生与自由职业** | 26/27届大三/应届求职、校园主理人、独立顾问 | Track-matched + `#7B2EFF`/`#2563EB` | Interactive Project Scope & Availability Estimator OR major-specific lab | **Interactive Quick Q&A Studio** or CLI based on major |

---

## Step 2: Living Portrait Multi-Expression 3D Avatar, Props & Top-3 3D Studio Case Covers

Follow [avatar-and-props-prompts.md](./references/avatar-and-props-prompts.md) to avoid repetitive "one-size-fits-all" visuals:

1. **Inspect Reference Photo(s)**: Preserve true facial proportions, eyebrows, nose bridge, hairstyle, skin tone, and smile. Explicitly honor glasses vs. no-glasses preference (never turn head-worn sunglasses into eye-worn sunglasses unless asked).
2. **Select from 6 Diverse Styles**:
   - **Style 1**: Pixar / Blender 3D 科技潮玩风 (Tech, Product, General STEM)
   - **Style 2**: Pop-Mart 潮流盲盒 Q 版 / 柔和 3D 黏土风 (Design, Education, Media, Campus Creators)
   - **Style 3**: 赛博机能 / Arcane 电影厚涂 3D 风 (Film, Game Art, Music, Esports)
   - **Style 4**: 现代日系赛璐璐 / 国潮 2.5D 二次元立绘风 (Illustration, ACG, Humanities, Creative Content)
   - **Style 5**: 轻奢杂志哑光 3D 潮偶风 (Finance, Consulting, Law, Architecture)
   - **Style 6**: 现代波普 / Risograph 印刷艺术插画风 (Curating, Literature, Brand Strategy)
3. **Living Portrait Multi-Expression Set (`calm` + `wink` + `wow`)**:
   - Generate the base character (`hero-avatar-3d.png`) plus **2 expression variants** (`hero-avatar-3d-wink.png` playful one-eye wink & `hero-avatar-3d-wow.png` delighted inspired wide-eyed smile) keeping identical hairstyle, outfit, handheld prop, bust-up framing, and pure solid `#08080A` backdrop.
   - Cut out halo-free RGBA PNGs (tune `--tolerance 18–34` so dark hair shadows stay intact):
     ```bash
     python ./scripts/cutout_avatar_rgba.py raw_avatar.jpg ./assets/hero-avatar-3d.png --tolerance 32 --feather 14
     ```
   - **Pixel-Align Expressions**: Normalize `wink` and `wow` PNGs to the exact canvas dimensions and bottom-center bounding box of `hero-avatar-3d.png` so opacity crossfading has **0px jump**.
4. **Top-3 Flagship 3D Studio Render Covers + Multi-Frame Storyboards**:
   - Rather than leaving every work card as a flat SVG, upgrade the **Top 3 flagship cases** (e.g., primary UI/product, brand/packaging, 3D/motion) with **16:10 (`1280×800`) Cinema4D / Blender Cycles studio-render JPGs** (hero cover + 1–2 secondary storyboard frames + vector spec frame), giving the 3D exhibition pavilion Apple-keynote / Behance Award visual authority.

---

## Step 3: 9-Section Alternating Editorial Architecture (`#0C0C0C` ↔ `#FFFFFF`)

1. **Borderless-to-Frosted Floating Header (`#siteHeader`)**: Transparent minimal row at `y = 0`; transitions smoothly to frosted dark glass (`.is-scrolled`) past `36px`. Includes `⌘K` Command Palette, adaptive Q&A / CLI modal trigger, one-click contact copy button, **Web Audio physical SFX toggle (`#soundToggleBtn`: `🔇`/`🔊`)**, and dark/light theme toggle.
2. **Full-Viewport `100svh` Living Portrait Hero (`#top`)**:
   - Layered depth atmosphere: calm WebGL GLSL fluid silk shader (`opacity: 0.54`, tinted to track accent) + **60fps 3D perspective depth bokeh particles (`#heroParticleCanvas`)** + 3-mode **Studio Lighting Switcher (`#heroLightSwitcher`: e.g. `klein` / `amber` / `cyber`)** + luminous glass display plinth (`.hero-avatar-plinth`).
   - Centerpiece: Full-width two-line `Kanit` 800/900 steel-silver gradient headline + centered **Living Portrait 3-layer avatar (`.hero-avatar-layers`: `calm`/`wink`/`wow`)** with damped 3D pointer tracking, hover `"wow"` peek, ambient 7.5s micro-wink, lighting-linked base pose, and **click shutter poke** (camera flash + squash bounce + golden sparks + shutter SFX + ejected **Polaroid snapshot card `#avatarPolaroidCard`** synced to the captured expression!).
   - Bottom Split Bar: Left studio lighting bar + 2-line value proposition + magnetic CTAs (copy buttons trigger **Emerald Morphing Pill `.is-morphed` → `✓ 已复制`**); Right 4-column borderless `Kanit` **60fps Mechanical Rolling Odometer** metric counters (`renderOdometer`).
3. **Dual-Row Velocity-Skewed Marquee**: Dark `#15171F` showcase cards (automatically showcasing the new 3D studio render covers) scrolling seamlessly in opposite directions via `row.scrollWidth / 2`, scroll velocity `skewX`, pointer-drag scrubbing, and hover focus slow-down.
4. **`ABOUT ME` Parallax Section (`#sec-about`)**: Stacked `Kanit` headline + mini avatar chip, character-by-character scroll opacity reveal, 4 domain-matched floating corner props with continuous sinusoidal float + spring pointer repulsion, and 3 hairline columns.
5. **Pure White `FEATURED WORKS` Multi-Mode 3D Exhibition Pavilion (`#sec-works`)**:
   - **Persona Intent Quick-Switch Strip (`#workIntentButtons`)** dynamically synced to `DATA.featuredWorks` counts + category pills + live search.
   - **4-Mode Spatial View Switcher (`#workViewSwitcher`)**:
     - `🌀 3D 环形剧场 (ring)` — default 360° rotating cylinder with auto-cruise, drag inertia, and pedestal
     - `◈ 3D 景深扇廊 (coverflow)` — Apple Coverflow perspective wing
     - `◫ 3D 斜向片廊 (diagonal)` — MotionSites `00:07`-inspired isometric diagonal glass card stack where hovering any slice smoothly pulls it forward & elevates it (`60fps` per-card lerped `hoverLifts[]`)
     - `⊞ 网格平铺 (grid)` — editorial unboxed museum grid
   - **C-Position 180° Double-Sided Flip & Project-Reactive Lighting**: Clicking `翻转 ↻` or pressing `Space` flips the front card 180° to reveal KPI bars + click-to-copy HEX swatches; pavilion ambient lighting (`--stage-c1`, `--stage-c2`) dynamically shifts to match the active project's palette; `#stageCountBadge` rolls vertically via **60fps Odometer** (`01 / 11` → `02 / 11`); supports `← / → / Space / Enter`.
   - **Full-Screen Awwwards / Locomotive 3-Act Editorial Case Study Theater (`#workDrawer`)**:
     - Replaces narrow side drawers with a **100% full-screen dark cinema theater** (strict single scrollbar via `document.documentElement.style.overflowY = "hidden"` when open):
     - Floating frosted glass topbar (`← 返回展厅`, code/index/category pills, live scroll progress bar, live demo / inquire CTAs, `✕`).
     - **Act I**: Full-bleed project-tinted spotlight hero + giant magazine typography KPIs + frameless lightbox-zoomable hero media + interactive **multi-frame filmstrip switcher (`#drawerGalleryStrip`)**.
     - **Act II**: Locomotive 2-column split — sticky left **Project Dossier + live 5-chapter Scroll-Spy TOC (`#caseTocNav`) + quick color swatches** × right Behance-grade **full-width visual exhibition reel + 4-slab color wall + 4-step pipeline + impact highlights & deliverable blueprints**.
     - **Act III**: Giant full-width Awwwards **`NEXT CASE` preview curtain (`#drawerNextWorkBtn`)** seamlessly transitioning between cases with zero page jump.
6. **Kinetic Scroll Choreography & Obsidian Sticky-Stacking Workflows (`#sec-workflows`)**: Masked Split-Line headings (`[data-kinetic-heading]`), opposing `.kinetic-ribbon-band` typographic dividers, and `position: sticky` workflow cards (`top: calc(84px + var(--idx) * 18px);`).
7. **Dedicated Interactive Lab + Creative Playground (`#sec-lab`)**:
   - **Top Row (`.lab-bento-grid`)**: Left **Discipline-Specific Live Interactive Instrument** (for Track B Design: 3-shape 3D `prism`/`torus`/`cube` split-curtain grading lab) paired with right **Verlet 8-Node Rope Physics 3D Pass Card** (`drag & fling` + `180°` flip).
   - **Bottom Row (`.lab-playground-grid`)**: Playful interactive easter-egg duo inspired by `Font In Logo` & `Recent Design`:
     - **Left (`#fontStudioCard`)**: Live Brand / Poster Type Specimen allowing visitors to type any brand name, switch 4 iconic font styles (`Kanit` Kinetic / `Playfair Display` Luxe Editorial / `Syne` Avant-Garde / `JetBrains Mono` Swiss Blueprint), adjust tracking/scale sliders, and copy CSS with Morphing Pill feedback (adaptable to slogans/formulas for non-design tracks).
     - **Right (`#doodlePadCard`)**: DPR-crisp HTML5 Canvas Interactive Neon Doodle Pad with smooth quadratic Bézier strokes, 4 ink swatches, 3 brush widths, `✨ 霓虹笔触` glow toggle, undo/clear, and 2× high-res PNG export.
8. **Capabilities / Resume Timeline / ECharts Analytics**: Service or internship experience accordions (`grid-template-rows: 0fr → 1fr`, `.acc-trigger > * { pointer-events: none; }`), desktop hover preview card (`#expHoverPreview`), one-click card-to-contact inquiry buttons, and optional ECharts capability radar/donut charts.
9. **Obsidian `LET'S BUILD / CREATE` Contact Sheet (`#sec-contact`) & macOS Magnification Floating Dock (`#quickFloatBar`)**:
   - Radial studio halo, 2×2 contact cards, **30-Second Brief Generator** with 5 clickable **Zero-Typing Quick Preference Chips** (all copy buttons trigger `.is-morphed` emerald feedback).
   - **Centered Bottom macOS Magnification Floating Dock (`#quickFloatBar`)**: Appears past `scrollY > 260`, hides when modals/theaters open; 7 squircle icon tiles (`🏠`, `🌀`, `🎨`, divider, `🔇/🔊` synced with header, `⌘`, `✨`, `💬`), **60fps Gaussian distance magnification** on fine-pointer desktop (`0%` idle CPU), floating hover tooltips, and compact `0px`-overflow mobile capsule.

---

## Step 4 & Step 5: Visual Tokens, Engines & Mandatory Layout Redlines

Consult [design-tokens-and-css.md](./references/design-tokens-and-css.md) and [interactive-engines.md](./references/interactive-engines.md).

- **Mandatory Redlines**:
  1. Zero `#preloader` black-curtain splashes or random-character text scrambles.
  2. `html, body { overflow-x: clip; }` and `.works-3d-pavilion { overflow: clip; }` (NEVER `overflow: hidden`, which breaks `position: sticky` or creates implicit horizontal scroll offsets in 3D modes).
  3. Explicit `.works-3d-pavilion[hidden], .works-gallery-grid[hidden], .drawer-gallery-strip[hidden], .drawer-live-btn[hidden] { display: none !important; }` so `display: flex/grid` never overrides `[hidden]`.
  4. NEVER apply `position: relative` or 3D tilt transform directly to `.sticky-card`; apply 3D tilt to `.work-media-frame` only.
  5. Set `el.style.pointerEvents = op < 0.05 ? "none" : "auto"` on off-stack cards in `diagonal` & `coverflow` 3D modes (reset to `""` in `ring`) so invisible cards never intercept hover/clicks; ALWAYS apply `backface-visibility: hidden; -webkit-backface-visibility: hidden;` to both front and back faces of 3D flippable cards so mirrored back-face HEX chips never bleed through the front, and keep `min-height: 460px` on the 3D works stage across `768px–1024px` viewports.
  6. Full-Screen Case Theater MUST lock background scrolling (`document.documentElement.style.overflowY = "hidden"` on open, `""` on close) and enforce `.case-theater-scroll > * { flex-shrink: 0; }` so there is strictly ONE scrollbar and zero vertical flex squishing; hide `#quickFloatBar` macOS Dock when `window.scrollY < 260` and whenever `#workDrawer` / modals open so Hero metrics stay 100% unobstructed.
  7. Guard `.is-morphed` button feedback strictly to `BUTTON` / `A` elements (skipping small HEX chips & `<img>` props) and store `el.dataset.origHtml` once to prevent rapid double-click corruption.
  8. Always reference local asset filenames with explicit literal strings (e.g. `{ wink: "./assets/hero-avatar-3d-wink.png", wow: "./assets/hero-avatar-3d-wow.png" }`) rather than `${var}.png` template paths so static asset audits validate 100%.
  9. Switch `.hero-avatar-stage` to in-flow `position: relative` below `768px` so mobile (`390×844`) stacks cleanly with `0px` overlap or horizontal overflow.
  10. **Entry-First Vertical Slice (Vibe Platforms like LearnMotion)**: When building in Vite/Vue/React sandboxes, wire the root entry (`App.vue` / `App.tsx`) immediately after Hero + Works rather than leaving starter `Welcome.vue` mounted until the last operation.
  11. **Seamless Portrait Feathering & Sheet Seam**: Apply `mask-image: radial-gradient(ellipse 68% 74% at 50% 45%, #000 50%, transparent 98%);` whenever an uploaded portrait has a non-transparent dark backdrop; keep `border-radius: 48px 48px 0 0; margin-top: -36px;` on `.rounded-sheet` and bind `#workDrawer` header/body to the exact same `activeWork` key.

---

## Step 6: Verification Checklist

1. Run syntax & static asset/redline audits:
   ```bash
   node --check app.js && node --check data.js
   python ./scripts/audit_portfolio.py .
   ```
2. Verify live in Desktop (`1440×900`) and Mobile (`390×844`):
   - `0` console errors, `0` broken images/SVGs, clean RGBA cutouts on `#0C0C0C`.
   - Hero Living Portrait (`calm`/`wink`/`wow`), Polaroid snap sync, 3-mode lighting, rolling odometer metrics, and emerald `✓ 已复制` button morph all work live.
   - All 4 Works views (`ring`, `coverflow`, `diagonal` hover pull-out, `grid`), C-position 180° flip, and Full-Screen 3-Act Case Theater (single scrollbar, Scroll-Spy TOC, filmstrip, Next Case Curtain) work cleanly.
   - `#sec-lab` 3D grading shapes, Verlet lanyard flip/drag, Font Studio 4-style switcher, Neon Doodle Pad strokes/undo/export, and bottom macOS Magnification Dock + sound toggle sync all work live.
   - Mobile `390×844` yields `0px` horizontal overflow across Hero, `diagonal` 3D stack, Lab Playground, and compact mobile Dock.
