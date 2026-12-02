# Interactive Physics, Shader & Adaptive Lab Engines Blueprint

Keep every interactive engine 100% dependency-free (Vanilla JS + WebGL / Canvas 2D / Web Audio API), auto-sleeping when scrolled out of view via `IntersectionObserver`, and respectful of `(prefers-reduced-motion: reduce)`.

---

## 1. Calm WebGL GLSL Fluid Silk Shader (`initHeroWebglFluid`)

- Render a full-bleed `<canvas id="heroWebglCanvas">` inside `#top` (`opacity: 0.54`).
- Parameterize `u_primary` and `u_spark` vec3 uniforms from the active discipline palette (`#7B2EFF+#C7FF3D`, `#2563EB+#F59E0B`, `#10B981+#EAB308`, etc.) so non-engineering sites carry their own signature atmosphere instead of looking tech-generic.
- Fragment shader uses 4-octave `fbm()` domain warping reacting smoothly to normalized pointer coordinates, plus automatic **Canvas 2D radial gradient fallback**.

---

## 2. Verlet 8-Node Rope Physics 3D Pass Card (`initLanyardPhysics`)

- Simulate an 8-node spring chain anchored at top-center with 6 constraint iterations per frame, `0.982` damping, `0.52` gravity, and gentle breeze sway.
- Support pointer capture drag & release fling velocity (`tip.ox = tip.x - velX`), dynamic `rotateZ/Y/X`, cursor-tracked `mix-blend-mode: screen` holographic foil, and `180°` card flip (`.is-flipped` via button or double-click).
- **Non-Tech Adaptation**: Change the front/back card copy to match the user's status (e.g., `ID-2027 · OPEN FOR INTERNSHIP`, `DESIGNER PASS`, `CREATIVE DIRECTOR`, `CONSULTANT PASS` with relevant degree/availability specs and copyable email/WeChat).

---

## 3. Adaptive `#sec-lab` Instruments Across All 5 Disciplines

Choose the interactive lab engine that showcases authentic domain fluency:

1. **Track A (Control / AI / Mechanical)**:
   - *Servo PID Scope*: Integrate `y'' + 2*zeta*wn*y' + wn^2*y = wn^2*(u*0.36 + dist)` at `dt = 0.01`, computing live `Mp`, `tr`, `ts`, `ess` + disturbance injection.
   - *AI Hybrid RAG*: Interactive BM25 vs Dense Vector weight slider recalculating Top-K document chunk scores and latency readout.
2. **Track B (Design / Photography / Visual Arts / Film)**:
   - **Live Before/After Split-Curtain Grading & Palette Studio**: Draw an artistic editorial studio composition on Canvas 2D with a draggable vertical curtain (`Before RAW` on left vs `After Graded` on right), 3 real-time sliders (`曝光 Exposure`, `色温 Warmth`, `胶片反差 Contrast`), 3 one-click style presets (e.g., `克莱因画报`, `暖阳胶片`, `赛博暗调`), live palette hex swatches, and a `"复制当前色板 CSS ↗"` button!
3. **Track C (Business / Finance / Product Manager)**:
   - **Live Growth Funnel / ROI Simulator**: Traffic, Conversion Rate, and Retention sliders rendering animated step-by-step funnel bars on Canvas + real-time LTV/CAC ratio & projected monthly revenue readout.
4. **Track D (Humanities / Media / Education / Law / Medicine)**:
   - **Interactive Podcast Waveform / Diagnostic Matcher / Study Card Deck**: Clickable scenario tabs or audio-reactive Canvas bars + instant insight takeaways + one-click bookmarking into the inquiry brief.
5. **Track E (Campus Graduate / Freelance Scope Estimator)**:
   - Deliverable complexity + turnaround days sliders + toggleable add-ons outputting estimated timeline & readiness directly into `#inqDeliverable`.

---

## 4. Sustained Kinetic Choreography (`initHeroParallax`, `initInteractiveProps`, `initKineticHeadingsAndStagger`, `initMarquee`)

- **Hero Scroll-Driven Depth Curtain**: Inside the pointer parallax glide loop, smoothly separate `#heroTitleLine1` / `#heroTitleLine2` horizontally, sink/scale `#heroAvatarWrap`, and shift desktop `.hero-orbit-chip` badges based on normalized `scrollY / innerHeight` (cleared cleanly below `768px`).
- **Continuous 3D Prop Physics (`initInteractiveProps`)**: Combine subtle continuous sinusoidal float (`Math.sin(t + phase) * 7px`) with 260px pointer repulsion springs and click 360° bounce + `#fxSparkCanvas` particle bursts.
- **Masked Split-Line Headings & Stagger**: Split `[data-kinetic-heading]` by `<br>` into `.kinetic-line > .kinetic-line-inner` and trigger `.is-revealed` / `.is-in` via `IntersectionObserver` (zero random scramble flash).
- **Dual-Row Marquee + Kinetic Ribbons**: Duplicate items cleanly once (`[...list, ...list]`), compute `halfW = row.scrollWidth / 2` dynamically inside rAF, apply scroll-velocity `skewX`, drag scrubbing (`6px` threshold), hover slow-down (`0.18x`), and sync `.kinetic-ribbon-track` dividers in opposite directions.

## 5. Wide Awwwards Bento Case Study Drawer (`openWorkDrawer`)

- Populate 7 rich Bento layers cleanly on open/switch: dynamic `--case-accent` aura & progress bar (`CASE XX / TOTAL`), role/timeline/tags chips, lightbox-clickable visual, 3 animated KPI cards, dark-vs-light Challenge & Strategy spread, 4-step pipeline flow, click-to-copy color swatches or tech chips (with particle burst), 2×2 numbered highlight tiles, deliverable file-type extension badges, and Next Case title preview on `#drawerNextWorkBtn`. Always replay `.drawer-bento-item` entrance animations on work switch.

---

## 6. Adaptive Console Modal (`#termModalBackdrop` vs `#qaModalBackdrop`)

- **Tech Users**: Keep `>_` Geek CLI Terminal (`whoami`, `works`, `lab`, `contact`, `theme`).
- **Design / Business / Humanities / General Users**: Keep the sleek macOS-style floating modal aesthetic, but transform it into **"✨ 互动快问快答台 (Quick Q&A Studio)"** with friendly clickable topic chips (`求职/合作意向`, `核心软件与技能`, `代表项目亮点`, `报价与档期说明`, `一键复制联系方式`) — approachable, zero-intimidation, and intuitive for HR or clients!

---

## 7. Human-Centered Conversion Flow & Slider Precision

1. **Visitor Intent Quick-Switch (`#workIntentButtons`)**: Split works by real visitor persona (e.g. `HR · 看实习项目` vs `甲方 · 看商业约稿`). Always compute counts dynamically or match `data.js` 1:1.
2. **Range Slider Step Alignment**: When binding preset buttons to `<input type="range" step="0.02">`, ensure `(presetValue - min)` is an exact integer multiple of `step` (e.g. use `min="0.80"` rather than `0.85` for even `0.02` steps) so preset reads back exact values without browser step rounding.
3. **One-Click Service/Course/Experience Inquiry**: Populate `#inqCategory` and `#inqTopic`, smooth-scroll to `#sec-contact`, flash `.is-highlighted`, and copy contact template.
4. **Zero-Typing Quick Preference Chips (`#inqQuickTags`)**: Toggleable chips auto-joining into `#inqDeliverable`.
5. **Drawer Prev/Next Continuous Browsing (`#drawerPrevWorkBtn` / `#drawerNextWorkBtn`)** + scroll-revealed `#quickFloatBar`.


---

## 8. v2.0 Flagship Kinetic Engines (`app.js` Blueprints)

1. **Multi-Mode 3D Exhibition Pavilion (`initWorks3dCarousel`)**:
   - Unified engine supporting `"ring"`, `"coverflow"`, and `"diagonal"` inside `#works3dPavilion` (`pavilion.dataset.layout = layoutMode`), sharing card DOM, 180° flip (`.is-flipped`), project-reactive `--stage-c1`/`--stage-c2` lighting, drag scrubbing, dot pagination, and keyboard nav (`←`/`→`/`Space`/`Enter`).
   - **Diagonal 3D Glass Stack (`layoutMode === "diagonal"`)**: Wrap `diff = i - cfPos` circularly for `n > 2`, arrange along responsive isometric spine (`stepX/stepY/stepZ`), and interpolate per-card `hoverLifts[i]` (`0..1` at `0.18` lerp per rAF frame) to pull hovered cards smoothly forward (`+118px` Z, `-34px` Y, straightened `rotateY/X/Z`, `+0.10` scale, `+160` zIndex). Set `el.style.pointerEvents = op < 0.05 ? "none" : "auto"` so invisible off-stack slices never block hover/clicks.
2. **Full-Screen 3-Act Editorial Case Study Theater (`openWorkDrawer` + `initCaseTheaterScrollSpy`)**:
   - Locks `document.documentElement.style.overflowY = "hidden"` on open (`""` on close) for a single scrollbar.
   - Populates Act I hero media + multi-frame filmstrip switcher (`#drawerGalleryStrip` — works with `w.gallery` arrays combining 3D studio renders & vector specs), Act II sticky dossier + live 5-chapter Scroll-Spy TOC (`#caseTocNav` tracking `#caseScrollBody.scrollTop`), Behance full-width visual reel + 4-slab click-to-copy color wall, and Act III giant `NEXT CASE` preview curtain (`#drawerNextWorkBtn`) smoothly scrolling `#caseScrollBody` back to top on switch.
3. **Living Portrait Multi-Expression + Polaroid Sync + Web Audio SFX**:
   - `setAvatarExpr(expr, holdMs)` toggles `.is-active` across `calm`/`wink`/`wow` layers.
   - Triggered by: click shutter poke (alternating `wink`/`wow` for `2400ms` + syncing `#polaroidSnapImg.src` via an explicit literal path map `{ wink: "./assets/hero-avatar-3d-wink.png", wow: "./assets/hero-avatar-3d-wow.png" }`), hover peek (`wow`), 3-mode studio lighting switcher (`klein`→`calm`, `amber`→`wink`, `cyber`→`wow`), and subtle `7.5s` ambient micro-wink when visible & idle.
   - `playSfx(type)`: zero-asset Web Audio API synthesizer (`shutter`, `tick`, `flip`, `chime`, `switch`) gated by `sfxEnabled`, synced bidirectionally between `#soundToggleBtn` (header) and `#floatSoundBtn` (Dock).
4. **60fps Mechanical Rolling Odometer (`renderOdometer`) & Morphing Pill (`morphButtonFeedback`)**:
   - `renderOdometer(el, targetStr, staggerDelay)`: builds per-digit `.odo-slot > .odo-reel` (`0..9`) once per shape pattern and shifts each reel via `translateY(-${digit * 1.08}em)` for `#heroMetricsGrid` and `#stageCountBadge`.
   - `morphButtonFeedback(originEl)`: strictly guards `originEl.tagName === "BUTTON" || originEl.tagName === "A"` (and skips small swatch chips), saves `originEl.dataset.origHtml` once, toggles `.is-morphed` (`✓ 已复制` or `✓` inside `.dock-icon`), and restores cleanly after `1750ms`.
5. **macOS Gaussian Magnification Dock (`initMacosDock`)**:
   - Fine-pointer desktop only (`!prefers-reduced-motion`): on `pointermove`, computes `scale = 1 + 0.44 * Math.exp(-(d * d) / (2 * 56 * 56))`, `liftY = -(scale - 1) * 24`, and dynamic horizontal margins; lerps in rAF and automatically stops rAF once settled (`0%` idle CPU).
6. **Font In Logo Type Specimen + Neon Doodle Pad (`initTypeAndDoodlePlayground`)**:
   - **Font Studio**: live text input + 4 quick words + 4 distinct typography presets (`kinetic`/`luxe`/`avant`/`swiss`) + `--fs-track` & `--fs-scale` sliders + CSS copy button with Morphing Pill.
   - **Doodle Pad**: DPR-aware `<canvas id="doodleCanvas">`, pointer-captured smooth quadratic Bézier strokes stored in normalized `[0..1]` coordinates (`strokes[]`) so Undo and window Resize redraw crisply with zero blur, 4 color swatches, 3 brush widths, `shadowBlur` neon toggle, and 2× PNG download (`zhixia-doodle-sketch.png`).
