(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  let activeWorkCat = "all";
  let activeWorkIntent = "all";
  let activeWorkView = "ring";
  let workSearchQuery = "";
  let currentDrawerWork = null;
  let currentDrawerImgSrc = "";
  let currentDrawerImgLabel = "";
  let radarChartInstance = null;
  let donutChartInstance = null;
  let lastPointerX = window.innerWidth * 0.5;
  let lastPointerY = window.innerHeight * 0.35;
  let emitSparks = () => {};
  let sfxEnabled = false;
  let audioCtx = null;

  function playSfx(type) {
    if (!sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;

      if (type === "shutter") {
        // Leica mechanical shutter double-click + body thump
        [0, 0.045].forEach((off, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(idx === 0 ? 1400 : 920, now + off);
          osc.frequency.exponentialRampToValueAtTime(160, now + off + 0.032);
          gain.gain.setValueAtTime(0.08, now + off);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.036);
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(now + off); osc.stop(now + off + 0.04);
        });
      } else if (type === "tick") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.024);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.03);
      } else if (type === "flip") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.075);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.09);
      } else if (type === "chime") {
        [660, 990].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.045);
          gain.gain.setValueAtTime(0.045, now + idx * 0.045);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.16);
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.045); osc.stop(now + idx * 0.045 + 0.17);
        });
      } else {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.032);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.04);
      }
    } catch (e) { /* Ignore audio block in restricted environments */ }
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  function renderOdometer(el, targetStr, staggerDelay = 0) {
    if (!el) return;
    const str = String(targetStr);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      el.textContent = str;
      return;
    }
    const shapeKey = str.replace(/\d/g, "#");
    let firstMount = false;
    if (el.dataset.odoShape !== shapeKey) {
      firstMount = true;
      el.dataset.odoShape = shapeKey;
      el.innerHTML = `<span class="odo-wrap">${str.split("").map((ch) => {
        if (/\d/.test(ch)) {
          return `<span class="odo-slot"><span class="odo-reel"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></span></span>`;
        }
        return `<span class="odo-static">${ch === " " ? "&nbsp;" : ch}</span>`;
      }).join("")}</span>`;
    }
    const digits = str.match(/\d/g) || [];
    const reels = el.querySelectorAll(".odo-reel");
    const applyTarget = () => {
      reels.forEach((reel, i) => {
        const d = Number(digits[i] || 0);
        reel.style.transform = `translateY(-${(d * 1.08).toFixed(2)}em)`;
      });
    };
    if (firstMount) {
      if (staggerDelay > 0) {
        setTimeout(() => requestAnimationFrame(applyTarget), staggerDelay);
      } else {
        requestAnimationFrame(() => requestAnimationFrame(applyTarget));
      }
    } else {
      applyTarget();
    }
  }

  function morphButtonFeedback(originEl) {
    if (!originEl || !(originEl instanceof HTMLElement)) return;
    if (originEl.tagName !== "BUTTON" && originEl.tagName !== "A") return;
    if (originEl.hasAttribute("data-copy-swatch") || originEl.hasAttribute("data-copy-hex")) return;
    if (!originEl.dataset.origHtml) {
      originEl.dataset.origHtml = originEl.innerHTML;
    }
    clearTimeout(originEl._morphTimer);
    originEl.classList.add("is-morphed");
    if (originEl.classList.contains("dock-item")) {
      const icon = originEl.querySelector(".dock-icon");
      if (icon) icon.textContent = "✓";
    } else {
      originEl.innerHTML = `<span class="morph-check">✓</span><span>已复制</span>`;
    }
    originEl._morphTimer = setTimeout(() => {
      originEl.classList.remove("is-morphed");
      if (originEl.dataset.origHtml !== undefined) {
        originEl.innerHTML = originEl.dataset.origHtml;
      }
    }, 1750);
  }

  function copyText(text, successMsg, originEl) {
    let sx = lastPointerX;
    let sy = lastPointerY;
    if (originEl && originEl.getBoundingClientRect) {
      const r = originEl.getBoundingClientRect();
      sx = r.left + r.width * 0.5;
      sy = r.top + r.height * 0.5;
    }
    const celebrate = () => {
      emitSparks(sx, sy, 16, "#F59E0B");
      playSfx("chime");
      morphButtonFeedback(originEl);
      showToast(successMsg);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(celebrate).catch(celebrate);
    } else {
      celebrate();
    }
  }

  // 0. Click / Copy Particle Burst Engine (0% CPU idle)
  function initFxSparks() {
    const canvas = document.getElementById("fxSparkCanvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, rafId = 0;
    const sparks = [], ripples = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.16;
        rp.alpha *= 0.88;
        if (rp.alpha < 0.02) { ripples.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = rp.color; ctx.globalAlpha = rp.alpha; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.vx *= 0.94; sp.vy = sp.vy * 0.94 + 0.11;
        sp.x += sp.vx; sp.y += sp.vy; sp.rot += sp.vrot; sp.alpha *= 0.91;
        if (sp.alpha < 0.03) { sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot);
        ctx.fillStyle = sp.color; ctx.globalAlpha = sp.alpha;
        ctx.fillRect(-sp.size * 0.5, -sp.size * 0.28, sp.size, sp.size * 0.56);
        ctx.restore();
      }
      if (sparks.length || ripples.length) rafId = requestAnimationFrame(tick);
      else { rafId = 0; ctx.clearRect(0, 0, w, h); }
    }

    emitSparks = (x, y, count = 14, ringColor = "#F59E0B") => {
      const px = typeof x === "number" ? x : lastPointerX;
      const py = typeof y === "number" ? y : lastPointerY;
      const palette = ["#2563EB", "#60A5FA", "#F59E0B", "#FBBF24"];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = 2.2 + Math.random() * 4.5;
        sparks.push({ x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.0, size: 3 + Math.random() * 3.4, rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 0.24, alpha: 0.85, color: palette[i % palette.length] });
      }
      ripples.push({ x: px, y: py, r: 4, maxR: 46, alpha: 0.45, color: ringColor });
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
  }

  // 0B. Desktop Magnetic Precision Cursor
  function initCustomCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    const label = document.getElementById("cursorLabel");
    if (!dot || !ring) return;

    let tx = -100, ty = -100, rx = -100, ry = -100, visible = false;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      lastPointerX = e.clientX; lastPointerY = e.clientY;
      visible = true;
      dot.style.opacity = "1"; ring.style.opacity = "1";
      dot.style.transform = `translate3d(${(tx - 3.5).toFixed(1)}px, ${(ty - 3.5).toFixed(1)}px, 0)`;

      const hit = e.target.closest?.("#heroAvatarWrap, .work-card, .work-3d-card, .works-3d-stage, .marquee-card, .grading-stage-wrap, .lanyard-card-3d, .about-prop, .drawer-main-img-box, .sticky-img-tile");
      if (hit) {
        ring.classList.add("is-hover");
        if (label) {
          if (hit.matches("#heroAvatarWrap")) label.textContent = "SNAP 📸";
          else if (hit.matches(".work-3d-card.is-front")) label.textContent = "OPEN ↗";
          else if (hit.matches(".works-3d-stage, .work-3d-card")) label.textContent = "SPIN 3D ↔";
          else if (hit.matches(".grading-stage-wrap, .lanyard-card-3d")) label.textContent = "DRAG ↔";
          else if (hit.matches(".about-prop")) label.textContent = "BOUNCE ✦";
          else if (hit.matches(".drawer-main-img-box, .sticky-img-tile")) label.textContent = "ZOOM ↗";
          else label.textContent = "CASE ↗";
        }
      } else {
        ring.classList.remove("is-hover");
      }
    }, { passive: true });

    document.addEventListener("pointerleave", () => { visible = false; dot.style.opacity = "0"; ring.style.opacity = "0"; });
    (function loop() {
      if (visible) {
        rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
        const off = ring.classList.contains("is-hover") ? 34 : 19;
        ring.style.transform = `translate3d(${(rx - off).toFixed(1)}px, ${(ry - off).toFixed(1)}px, 0)`;
      }
      requestAnimationFrame(loop);
    })();
  }

  // 1. Interactive WebGL Iridescent Liquid-Metal Orb & Silk Shader (Live 3-Mode Studio Lighting)
  const HERO_LIGHT_THEMES = {
    klein: { c1: [0.145, 0.388, 0.922], c2: [0.960, 0.620, 0.043], hex: "#2563EB", label: "克莱因蓝棚拍光效" },
    amber: { c1: [0.960, 0.620, 0.043], c2: [0.918, 0.345, 0.047], hex: "#F59E0B", label: "暖阳胶片棚拍光效" },
    cyber: { c1: [0.220, 0.741, 0.973], c2: [0.957, 0.247, 0.369], hex: "#38BDF8", label: "赛博霓虹棚拍光效" }
  };
  let heroParticlePulse = () => {};
  let heroParticlePalette = ["#60A5FA", "#2563EB", "#F59E0B", "#E2E8F0"];
  let targetHeroC1 = [...HERO_LIGHT_THEMES.klein.c1];
  let targetHeroC2 = [...HERO_LIGHT_THEMES.klein.c2];

  function initHeroWebglFluid() {
    const canvas = document.getElementById("heroWebglCanvas");
    const heroSec = document.getElementById("top");
    const hud = document.getElementById("heroTelemetryHud");
    if (!canvas || !heroSec) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    } catch (e) { gl = null; }

    let w = 0, h = 0, active = true;
    let mouseNX = 0.5, mouseNY = 0.45, curMX = 0.5, curMY = 0.45;
    const curC1 = [...targetHeroC1], curC2 = [...targetHeroC2];

    function resize() {
      const rect = heroSec.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener("pointermove", (e) => {
      mouseNX = e.clientX / Math.max(1, window.innerWidth);
      mouseNY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      if (hud) hud.textContent = `ATELIER · XY ${Math.round(e.clientX)},${Math.round(e.clientY)}`;
    }, { passive: true });

    new IntersectionObserver((en) => { active = en[0].isIntersecting; }, { threshold: 0.03 }).observe(heroSec);

    if (!gl) {
      const ctx2d = canvas.getContext("2d");
      resize();
      if (!ctx2d) return;
      const draw2d = () => {
        if (active && w > 0) {
          for (let i = 0; i < 3; i++) {
            curC1[i] += (targetHeroC1[i] - curC1[i]) * 0.07;
            curC2[i] += (targetHeroC2[i] - curC2[i]) * 0.07;
          }
          ctx2d.fillStyle = document.documentElement.getAttribute("data-theme") === "light" ? "#f5f6f9" : "#0c0c0c";
          ctx2d.fillRect(0, 0, canvas.width, canvas.height);
          const g = ctx2d.createRadialGradient(canvas.width * curMX, canvas.height * (1 - curMY), 12, canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.58);
          g.addColorStop(0, `rgba(${Math.round(curC1[0]*255)},${Math.round(curC1[1]*255)},${Math.round(curC1[2]*255)},0.34)`);
          g.addColorStop(0.55, `rgba(${Math.round(curC2[0]*255)},${Math.round(curC2[1]*255)},${Math.round(curC2[2]*255)},0.16)`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx2d.fillStyle = g;
          ctx2d.fillRect(0, 0, canvas.width, canvas.height);
        }
        if (!reduceMotion) requestAnimationFrame(draw2d);
      };
      draw2d();
      return;
    }

    const vsSrc = `attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;
    const fsSrc = `
      precision mediump float;
      uniform vec2 u_res, u_mouse; uniform float u_time, u_light;
      uniform vec3 u_c1, u_c2;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5; mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for(int i=0;i<4;i++){ v += a * noise(p); p = rot * p * 2.02; a *= 0.5; }
        return v;
      }
      void main() {
        vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
        vec2 p = uv * 2.0 - 1.0; p.x *= u_res.x / max(1.0, u_res.y);
        vec2 m = u_mouse * 2.0 - 1.0; m.x *= u_res.x / max(1.0, u_res.y);
        float d = length(p - m);
        vec2 w = (p - m) * exp(-d * 1.35) * 0.48;
        float t = u_time * 0.24;
        vec2 q = vec2(fbm(p*1.15 + vec2(0.0, t)), fbm(p*1.15 + vec2(5.2, -t*0.8)));
        vec2 r = vec2(fbm(p*1.35 + 2.6*q + w + t*0.32), fbm(p*1.35 + 2.6*q - w - t*0.3));
        float f = fbm(p*1.12 + 2.2*r);

        // Iridescent liquid-glass core orb behind portrait & subtle ripple ring around pointer
        float orbDist = length(p - vec2(m.x * 0.14, 0.05 + m.y * 0.1)) + (f - 0.5) * 0.26;
        float orbRim = smoothstep(0.68, 0.50, orbDist) * smoothstep(0.32, 0.56, orbDist);
        float ripple = sin(d * 16.0 - u_time * 3.2) * 0.5 + 0.5;
        float mouseRing = exp(-d * 2.4) * (0.34 + 0.22 * ripple);

        vec3 dark = mix(vec3(0.047, 0.047, 0.055), u_c1 * 0.52, smoothstep(0.30, 0.86, f) * 0.90);
        dark += u_c2 * (pow(max(0.0, sin(r.x*6.2 + f*4.2)), 5.0) * 0.28 + orbRim * 0.36 + mouseRing * 0.28);
        dark += u_c1 * (orbRim * 0.52 + exp(-d*1.9) * 0.42);
        vec3 light = mix(vec3(0.955, 0.96, 0.98), mix(vec3(0.86, 0.91, 0.99), u_c1 * 0.3 + 0.7, 0.45), smoothstep(0.30, 0.86, f) * 0.58);
        gl_FragColor = vec4(mix(dark, light, u_light), 1.0);
      }
    `;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = compile(gl.VERTEX_SHADER, vsSrc), fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "a_pos"); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res"), uMouse = gl.getUniformLocation(prog, "u_mouse"), uTime = gl.getUniformLocation(prog, "u_time"), uLight = gl.getUniformLocation(prog, "u_light");
    const uC1 = gl.getUniformLocation(prog, "u_c1"), uC2 = gl.getUniformLocation(prog, "u_c2");
    resize(); window.addEventListener("resize", resize);
    const t0 = performance.now();
    (function loop(now) {
      if (active && canvas.width > 0) {
        curMX += (mouseNX - curMX) * 0.08; curMY += (mouseNY - curMY) * 0.08;
        for (let i = 0; i < 3; i++) {
          curC1[i] += (targetHeroC1[i] - curC1[i]) * 0.06;
          curC2[i] += (targetHeroC2[i] - curC2[i]) * 0.06;
        }
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uMouse, curMX, curMY);
        gl.uniform1f(uTime, reduceMotion ? 1.0 : (now - t0) * 0.001);
        gl.uniform1f(uLight, document.documentElement.getAttribute("data-theme") === "light" ? 1.0 : 0.0);
        gl.uniform3f(uC1, curC1[0], curC1[1], curC1[2]);
        gl.uniform3f(uC2, curC2[0], curC2[1], curC2[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reduceMotion) requestAnimationFrame(loop);
    })(t0);
  }

  // 1B. Hero 3D Perspective Depth Bokeh & Stardust Constellation
  function initHero3dParticles() {
    const canvas = document.getElementById("heroParticleCanvas");
    const heroSec = document.getElementById("top");
    if (!canvas || !heroSec || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, inView = true, boost = 0;
    let mx = 0, my = 0, cmx = 0, cmy = 0;

    function resize() {
      const r = heroSec.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const COUNT = 48;
    const motes = Array.from({ length: COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 1.8,
      y: (Math.random() - 0.5) * 1.4,
      z: Math.random() * 1.4 + 0.25,
      vx: (Math.random() - 0.5) * 0.0016,
      vy: -0.0007 - Math.random() * 0.0014,
      size: 1.5 + Math.random() * 3.2,
      ci: i % 4
    }));

    heroParticlePulse = (strength = 1.4) => { boost = Math.min(2.6, boost + strength); };

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener("pointermove", (e) => {
        mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      }, { passive: true });
    }
    new IntersectionObserver((en) => { inView = en[0].isIntersecting; }, { threshold: 0.02 }).observe(heroSec);

    (function tick() {
      if (inView && w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        cmx += (mx - cmx) * 0.06;
        cmy += (my - cmy) * 0.06;
        boost *= 0.94;
        const speedMul = 1 + boost * 3.2;

        for (let i = 0; i < COUNT; i++) {
          const p = motes[i];
          p.x += p.vx * speedMul;
          p.y += p.vy * speedMul;
          p.z -= 0.0014 * speedMul;
          if (p.z < 0.18 || p.y < -0.95) {
            p.x = (Math.random() - 0.5) * 1.8;
            p.y = 0.85;
            p.z = 1.55;
          }
          const persp = 0.85 / p.z;
          const sx = w * 0.5 + (p.x - cmx * 0.16) * w * 0.55 * persp;
          const sy = h * 0.5 + (p.y - cmy * 0.12) * h * 0.55 * persp;
          const rad = Math.max(0.8, p.size * persp);
          const alpha = Math.min(0.82, (1.6 - p.z) * 0.55);
          if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = heroParticlePalette[p.ci % heroParticlePalette.length];
          ctx.globalAlpha = Math.max(0.08, alpha);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(tick);
    })();
  }

  // 2. MotionSites Elastic-Magnet 3D Cartoon Character + Poke/Camera-Flash + Studio Lighting Switcher + Magnetic Buttons
  function initHeroParallaxAndMetrics() {
    const container = document.getElementById("heroMetricsGrid");
    if (container && DATA.heroStats) {
      container.innerHTML = DATA.heroStats.map((s) => `
        <div class="hud-stat">
          <span class="hud-stat-top">${s.top}</span>
          <div class="hud-stat-val" data-count-target="${s.target}" data-suffix="${s.suffix}">0${s.suffix}</div>
          <div class="hud-stat-lbl">${s.label}</div>
        </div>
      `).join("");

      const vals = container.querySelectorAll(".hud-stat-val");
      vals.forEach((el, idx) => {
        renderOdometer(el, `${el.dataset.countTarget}${el.dataset.suffix || ""}`, 180 + idx * 95);
      });
    }

    const heroSec = document.getElementById("top");
    const avatarWrap = document.getElementById("heroAvatarWrap");
    const avatarLayers = Array.from(document.querySelectorAll(".hero-avatar-layer"));
    const polaroidImg = document.getElementById("polaroidSnapImg");
    const flashEl = document.getElementById("avatarCameraFlash");
    const bubbleEl = document.getElementById("avatarSpeechBubble");
    const lightSwitcher = document.getElementById("heroLightSwitcher");
    const t1 = document.getElementById("heroTitleLine1");
    const t2 = document.getElementById("heroTitleLine2");
    const chips = Array.from(document.querySelectorAll(".hero-orbit-chip"));
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Living Portrait Multi-Expression Controller (calm / wink / wow)
    let baseAvatarExpr = "calm";
    let exprHoldTimer = 0;
    let isAvatarHovered = false;
    let isHoldingPoke = false;

    function setAvatarExpr(expr, holdMs = 0) {
      if (!avatarLayers.length) return;
      const valid = ["calm", "wink", "wow"].includes(expr) ? expr : "calm";
      avatarLayers.forEach((im) => im.classList.toggle("is-active", im.dataset.expr === valid));
      clearTimeout(exprHoldTimer);
      if (holdMs > 0) {
        isHoldingPoke = true;
        exprHoldTimer = setTimeout(() => {
          isHoldingPoke = false;
          setAvatarExpr(isAvatarHovered ? "wow" : baseAvatarExpr, 0);
        }, holdMs);
      } else {
        isHoldingPoke = false;
      }
    }

    // Interactive 3D Character Poke -> Camera Flash + Squash Bounce + Living Expression + Rotating Quotes
    const AVATAR_QUOTES = [
      "已捕捉今日克莱因蓝灵感 ✨",
      "GPA 3.91 · 2027 暑期实习随时到岗 🎓",
      "试试切换下方棚拍光效，或滑下去玩 3D 棱镜调色台 🎨",
      "作品区支持 3D 环形/景深/斜向片廊与 C 位 180° 翻转 ↗"
    ];
    let snapCount = 0;
    let bubbleTimer = 0;

    function triggerAvatarPoke(clientX, clientY) {
      if (!avatarWrap) return;
      snapCount += 1;
      const pose = snapCount % 2 === 1 ? "wink" : "wow";
      setAvatarExpr(pose, 2400);
      avatarWrap.classList.remove("is-poked");
      void avatarWrap.offsetWidth;
      avatarWrap.classList.add("is-poked");

      if (flashEl) {
        flashEl.classList.remove("is-flashing");
        void flashEl.offsetWidth;
        flashEl.classList.add("is-flashing");
      }

      const r = avatarWrap.getBoundingClientRect();
      const sx = typeof clientX === "number" ? clientX : r.left + r.width * 0.45;
      const sy = typeof clientY === "number" ? clientY : r.top + r.height * 0.48;
      emitSparks(sx, sy, 24, "#F59E0B");
      playSfx("shutter");
      heroParticlePulse(1.8);
      const polaroid = document.getElementById("avatarPolaroidCard");
      const shotNo = document.getElementById("polaroidShotNo");
      const lightTag = document.getElementById("polaroidLightTag");
      if (polaroidImg) {
        const poseSrcMap = {
          wink: "./assets/hero-avatar-3d-wink.png",
          wow: "./assets/hero-avatar-3d-wow.png"
        };
        polaroidImg.src = poseSrcMap[pose] || "./assets/hero-avatar-3d.png";
      }
      if (polaroid) {
        const curMode = heroSec?.getAttribute("data-hero-light") || "klein";
        const modeMap = { klein: "克莱因蓝棚拍", amber: "暖阳胶片光", cyber: "赛博霓虹光" };
        if (shotNo) shotNo.textContent = `SHOT #${String(snapCount).padStart(2, "0")}`;
        if (lightTag) lightTag.textContent = modeMap[curMode] || "克莱因蓝棚拍";
        polaroid.classList.add("is-visible");
        clearTimeout(polaroid._t);
        polaroid._t = setTimeout(() => polaroid.classList.remove("is-visible"), 3600);
      }

      if (bubbleEl) {
        const msg = AVATAR_QUOTES[(snapCount - 1) % AVATAR_QUOTES.length];
        bubbleEl.innerHTML = `<span>📸 第 ${snapCount} 张快门！${msg}</span>`;
        bubbleEl.classList.add("is-shown");
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => bubbleEl.classList.remove("is-shown"), 3600);
      }
    }

    if (avatarWrap) {
      avatarWrap.addEventListener("click", (e) => triggerAvatarPoke(e.clientX, e.clientY));
      avatarWrap.addEventListener("pointerenter", () => {
        isAvatarHovered = true;
        if (!isHoldingPoke) setAvatarExpr("wow", 0);
      });
      avatarWrap.addEventListener("pointerleave", () => {
        isAvatarHovered = false;
        if (!isHoldingPoke) setAvatarExpr(baseAvatarExpr, 0);
      });
      avatarWrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerAvatarPoke();
        }
      });
      if (!reduceMotion) {
        setInterval(() => {
          if (window.scrollY < window.innerHeight * 0.8 && !isAvatarHovered && !isHoldingPoke && baseAvatarExpr === "calm") {
            setAvatarExpr("wink", 460);
          }
        }, 7500);
      }
      // Friendly brief greeting bubble after initial entrance
      if (bubbleEl && window.innerWidth > 1024) {
        setTimeout(() => {
          bubbleEl.classList.add("is-shown");
          bubbleTimer = setTimeout(() => bubbleEl.classList.remove("is-shown"), 3400);
        }, 1100);
      }
    }

    // 3-Mode Studio Lighting Switcher
    if (lightSwitcher && heroSec) {
      lightSwitcher.addEventListener("click", (e) => {
        const btn = e.target.closest(".hero-light-btn");
        if (!btn) return;
        const mode = btn.dataset.light || "klein";
        const cfg = HERO_LIGHT_THEMES[mode] || HERO_LIGHT_THEMES.klein;
        heroSec.setAttribute("data-hero-light", mode);
        lightSwitcher.querySelectorAll(".hero-light-btn").forEach((b) => b.classList.toggle("active", b === btn));
        targetHeroC1 = [...cfg.c1];
        targetHeroC2 = [...cfg.c2];
        const exprByLight = { klein: "calm", amber: "wink", cyber: "wow" };
        baseAvatarExpr = exprByLight[mode] || "calm";
        setAvatarExpr(baseAvatarExpr, 0);
        const r = btn.getBoundingClientRect();
        emitSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 14, cfg.hex);
        const palMap = {
          klein: ["#60A5FA", "#2563EB", "#F59E0B", "#E2E8F0"],
          amber: ["#FBBF24", "#F59E0B", "#EA580C", "#FEF3C7"],
          cyber: ["#38BDF8", "#F43F5E", "#A855F7", "#E0F2FE"]
        };
        heroParticlePalette = palMap[mode] || palMap.klein;
        heroParticlePulse(1.5);
        playSfx("chime");
        showToast(`💡 已切换至：${cfg.label}`);
      });
    }

    // Magnetic CTA Buttons
    if (finePointer && !reduceMotion) {
      document.querySelectorAll(".btn-magnetic").forEach((btn) => {
        btn.addEventListener("pointermove", (e) => {
          const r = btn.getBoundingClientRect();
          const mx = Math.max(-9, Math.min(9, (e.clientX - r.left - r.width / 2) * 0.22));
          const my = Math.max(-7, Math.min(7, (e.clientY - r.top - r.height / 2) * 0.25));
          btn.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
        });
        btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
      });
    }

    // MotionSites Magnet Elastic Portrait Tracking + Idle Breathing + Scroll Depth Curtain
    let tx = 0, ty = 0, cx = 0, cy = 0, idleT = 0;
    if (finePointer) {
      window.addEventListener("pointermove", (e) => {
        tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      }, { passive: true });
      document.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
    }

    (function glide() {
      const sy = window.scrollY;
      const vh = Math.max(600, window.innerHeight);
      if (window.innerWidth > 768 && sy < vh * 1.15) {
        if (finePointer) { cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1; }
        if (!reduceMotion) idleT += 0.028;
        const sp = Math.min(1, sy / vh);
        const breathY = reduceMotion ? 0 : Math.sin(idleT) * 6;
        const magX = cx * 76, magY = cy * 42;
        if (avatarWrap) {
          const avScale = 1 - sp * 0.08;
          const rotY = cx * 24, rotX = -cy * 16;
          avatarWrap.style.transform = `translateX(calc(-50% + ${magX.toFixed(1)}px)) translateY(${(magY + breathY + sp * 36).toFixed(1)}px) scale(${avScale.toFixed(3)}) perspective(950px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
        }
        if (t1) t1.style.transform = `translate3d(${(-magX * 0.24 - sp * 52).toFixed(1)}px, ${(-magY * 0.18).toFixed(1)}px, 0)`;
        if (t2) t2.style.transform = `translate3d(${(magX * 0.28 + sp * 52).toFixed(1)}px, ${(magY * 0.16).toFixed(1)}px, 0)`;
        chips.forEach((ch, idx) => {
          const dir = idx === 0 ? -1 : 1;
          ch.style.transform = `translate3d(${(magX * 0.22 * dir + sp * 32 * dir).toFixed(1)}px, ${(magY * 0.24 - sp * 24).toFixed(1)}px, 0)`;
        });
      } else if (window.innerWidth <= 768) {
        if (avatarWrap) avatarWrap.style.transform = "";
        if (t1) t1.style.transform = "";
        if (t2) t2.style.transform = "";
      }
      requestAnimationFrame(glide);
    })();
  }

  // 3. Velocity-Skewed Dual-Row Marquee + Kinetic Ribbons + Scroll Choreography
  const propStates = new WeakMap();

  function initMarqueeAndScroll() {
    const r1 = document.getElementById("marqueeRow1");
    const r2 = document.getElementById("marqueeRow2");
    const ribbonTracks = Array.from(document.querySelectorAll(".kinetic-ribbon-track"));
    const half = DATA.featuredWorks.slice(0, 5);
    const half2 = DATA.featuredWorks.slice(4, 9);
    let hoverSlow = false, dragOff = 0, suppressClick = false;
    let prevSY = window.scrollY, scrollVel = 0, curSkew = 0, curSpeedMul = 1;

    const mk = (list) => [...list, ...list].map((w) => `
      <div class="marquee-card" data-work-id="${w.id}">
        <img src="${w.cover}?v=2" alt="${w.title}" decoding="async" />
        <span class="marquee-card-tag">${w.code} · ${w.title}</span>
      </div>
    `).join("");

    if (r1 && r2) {
      r1.innerHTML = mk(half); r2.innerHTML = mk(half2);
      [r1, r2].forEach((row) => {
        row.addEventListener("pointerenter", () => { hoverSlow = true; row.classList.add("is-hovering"); });
        row.addEventListener("pointerleave", () => { hoverSlow = false; row.classList.remove("is-hovering"); });
        row.addEventListener("click", (e) => {
          if (suppressClick) return;
          const card = e.target.closest(".marquee-card");
          if (!card) return;
          const w = DATA.featuredWorks.find((x) => x.id === card.dataset.workId);
          if (w) openWorkDrawer(w);
        });
      });

      document.querySelectorAll(".marquee-track-wrap").forEach((wrap) => {
        let dragging = false, sx = 0, moved = 0;
        wrap.addEventListener("pointerdown", (e) => { dragging = true; sx = e.clientX; moved = 0; suppressClick = false; });
        window.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          const dx = e.clientX - sx; sx = e.clientX; moved += Math.abs(dx); dragOff -= dx;
          if (moved > 6) suppressClick = true;
        }, { passive: true });
        window.addEventListener("pointerup", () => {
          if (!dragging) return; dragging = false;
          setTimeout(() => { suppressClick = false; }, 60);
        });
      });
    }

    const pEl = document.getElementById("aboutRevealText");
    let aboutChars = [];
    if (pEl) {
      pEl.innerHTML = pEl.textContent.trim().split("").map((ch) => `<span class="reveal-char">${ch === " " ? "&nbsp;" : ch}</span>`).join("");
      aboutChars = Array.from(pEl.querySelectorAll(".reveal-char"));
    }

    const aboutSec = document.getElementById("sec-about");
    const props = Array.from(document.querySelectorAll(".about-prop"));
    const prog = document.getElementById("scrollProgress");
    const header = document.getElementById("siteHeader");
    const floatBar = document.getElementById("quickFloatBar");
    let offset = 0, lastT = performance.now();

    function onScroll() {
      const sy = window.scrollY;
      const dy = sy - prevSY; prevSY = sy;
      scrollVel = Math.max(-42, Math.min(42, scrollVel * 0.72 + dy * 0.28));
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (prog) prog.style.width = `${Math.min(100, (sy / docH) * 100).toFixed(2)}%`;
      if (header) header.classList.toggle("is-scrolled", sy > 36);
      if (floatBar) floatBar.classList.toggle("is-at-top", sy < 260);

      if (aboutSec && aboutChars.length) {
        const rect = aboutSec.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh * 0.78 - rect.top) / (rect.height * 0.65)));
        const activeCount = Math.floor(p * aboutChars.length);
        aboutChars.forEach((c, i) => { c.style.opacity = i <= activeCount ? "1" : "0.20"; });
        if (window.innerWidth > 900) {
          props.forEach((el) => {
            const py = (rect.top - vh * 0.3) * parseFloat(el.dataset.parallax || "0.15");
            el.dataset.parallaxY = py.toFixed(2);
            if (!propStates.get(el)) el.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0)`;
          });
        }
      }

      if (window.innerWidth > 900) {
        const vh = window.innerHeight;
        const stickyCards = document.querySelectorAll(".sticky-card");
        stickyCards.forEach((card, i) => {
          const next = stickyCards[i + 1];
          if (!next) {
            card.style.transform = "scale(1)";
          } else {
            const diff = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
            const ratio = Math.max(0, Math.min(1, 1 - diff / 420));
            card.style.transform = `scale(${(1 - ratio * 0.042).toFixed(4)})`;
          }
          // Counter-scrolling collage columns inside each sticky card
          const rect = card.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < vh) {
            const norm = ((rect.top + rect.height * 0.5) / vh - 0.5) * 2;
            const tiles = card.querySelectorAll(".sticky-img-tile img");
            tiles.forEach((im, ti) => {
              const dir = ti === 1 ? -1 : 1;
              const shift = Math.max(-14, Math.min(14, norm * 11 * dir));
              im.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.08)`;
            });
          }
        });
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    (function step(now) {
      const dt = Math.min(32, Math.max(0, now - lastT)) / 16.67;
      lastT = now;
      curSpeedMul += ((hoverSlow ? 0.18 : 1) - curSpeedMul) * 0.12;
      offset += 0.44 * curSpeedMul * dt;
      scrollVel *= 0.88;
      curSkew += (Math.max(-2.1, Math.min(2.1, scrollVel * 0.045)) - curSkew) * 0.09;
      const sk = Math.abs(curSkew) < 0.03 ? 0 : curSkew;

      if (r1 && r2) {
        const hw1 = r1.scrollWidth > 100 ? r1.scrollWidth / 2 : 1600;
        const hw2 = r2.scrollWidth > 100 ? r2.scrollWidth / 2 : hw1;
        const base = offset + window.scrollY * 0.16 + dragOff;
        const s1 = ((base % hw1) + hw1) % hw1;
        const s2 = (((base * 0.85) % hw2) + hw2) % hw2;
        r1.style.transform = `translate3d(-${s1.toFixed(1)}px, 0, 0) skewX(${(-sk).toFixed(2)}deg)`;
        r2.style.transform = `translate3d(${(-hw2 + s2).toFixed(1)}px, 0, 0) skewX(${sk.toFixed(2)}deg)`;
      }

      ribbonTracks.forEach((tr) => {
        const dir = Number(tr.dataset.ribbonDir || "1");
        const hw = tr.scrollWidth > 100 ? tr.scrollWidth / 2 : 1200;
        const shift = (((offset * 1.15 + window.scrollY * 0.18) % hw) + hw) % hw;
        tr.style.transform = dir > 0
          ? `translate3d(-${shift.toFixed(1)}px, 0, 0)`
          : `translate3d(${(-hw + shift).toFixed(1)}px, 0, 0)`;
      });
      requestAnimationFrame(step);
    })(lastT);
  }

  // 3B. ABOUT 3D Corner Props Ambient Float + Mouse Repulsion Spring Physics
  function initInteractiveProps() {
    const aboutSec = document.getElementById("sec-about");
    const props = Array.from(document.querySelectorAll(".about-prop"));
    if (!aboutSec || !props.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const PROP_INTERACTIONS = [
      () => showToast("📷 50mm f/1.4 镜头 · 棚拍布光与电影感色彩美学"),
      (el) => {
        const swatches = ["#2563EB", "#F59E0B", "#10B981", "#F43F5E", "#818CF8"];
        const hex = swatches[Math.floor(Math.random() * swatches.length)];
        copyText(hex, `🎨 Pantone 灵感色卡抽取并复制：${hex}`, el);
      },
      () => showToast("✏️ 压感数位笔 · 矢量插画与 Rive 微交互曲线"),
      () => showToast("💎 光学玻璃棱镜 · Blender Cycles 折射材质实验")
    ];

    props.forEach((el, idx) => {
      propStates.set(el, { ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, vrot: 0, scale: 1, vscale: 0, phase: idx * 1.45 });
      el.addEventListener("click", (e) => {
        const st = propStates.get(el);
        if (!st) return;
        st.vrot += (Math.random() > 0.5 ? 1 : -1) * 34;
        st.vscale += 0.26; st.vy -= 5.2;
        emitSparks(e.clientX, e.clientY, 18, idx % 2 === 0 ? "#2563EB" : "#F59E0B");
        PROP_INTERACTIONS[idx % PROP_INTERACTIONS.length]?.(el);
      });
    });

    let mx = -9999, my = -9999, active = false, tickT = 0;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    }
    new IntersectionObserver((en) => {
      active = en[0].isIntersecting;
      if (active) requestAnimationFrame(stepProps);
    }, { threshold: 0.05 }).observe(aboutSec);

    function stepProps() {
      if (!active) return;
      tickT += 0.032;
      if (window.innerWidth > 900) {
        props.forEach((el) => {
          const st = propStates.get(el);
          if (!st) return;
          const r = el.getBoundingClientRect();
          const dx = (r.left + r.width * 0.5) - mx, dy = (r.top + r.height * 0.5) - my;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 260) {
            const push = (1 - dist / 260) * 1.45;
            st.vx += (dx / dist) * push; st.vy += (dy / dist) * push; st.vrot += (dx / dist) * 0.45;
          }
          st.vx = (st.vx - st.ox * 0.085) * 0.84;
          st.vy = (st.vy - st.oy * 0.085) * 0.84;
          st.vrot = (st.vrot - st.rot * 0.09) * 0.86;
          st.vscale = (st.vscale - (st.scale - 1) * 0.16) * 0.8;
          st.ox += st.vx; st.oy += st.vy; st.rot += st.vrot; st.scale += st.vscale;

          const floatY = Math.sin(tickT + st.phase) * 7;
          const floatRot = Math.cos(tickT * 0.8 + st.phase) * 2.5;
          const py = parseFloat(el.dataset.parallaxY || "0");
          el.style.transform = `translate3d(${st.ox.toFixed(1)}px, ${(py + st.oy + floatY).toFixed(1)}px, 0) rotate(${(st.rot + floatRot).toFixed(1)}deg) scale(${st.scale.toFixed(3)})`;
        });
      }
      requestAnimationFrame(stepProps);
    }
  }

  // 3C. Masked Split-Line Headings & Stagger Observation
  let staggerObserver = null;
  function observeStaggerNodes(root = document) {
    const items = root.querySelectorAll(".work-card, .pillar-card, .about-pillar-cell");
    items.forEach((el, idx) => {
      el.classList.add("stagger-item");
      el.style.setProperty("--stagger-i", String(idx % 6));
      if (staggerObserver) staggerObserver.observe(el);
      else el.classList.add("is-in");
    });
  }

  function initKineticHeadingsAndStagger() {
    const headings = document.querySelectorAll("[data-kinetic-heading]");
    headings.forEach((h) => {
      if (h.dataset.kineticInit) return;
      h.dataset.kineticInit = "1";
      const htmlLines = h.innerHTML.split(/<br\s*\/?>/i);
      h.innerHTML = htmlLines.map((line, i) => `
        <span class="kinetic-line"><span class="kinetic-line-inner" style="--line-idx:${i};">${line.trim()}</span></span>
      `).join("");
    });

    const hObs = new IntersectionObserver((en) => {
      en.forEach((item) => {
        if (item.isIntersecting) {
          item.target.classList.add("is-revealed");
          hObs.unobserve(item.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "40px 0px 40px 0px" });
    headings.forEach((h) => hObs.observe(h));

    staggerObserver = new IntersectionObserver((en) => {
      en.forEach((item) => {
        if (item.isIntersecting) {
          item.target.classList.add("is-in");
          staggerObserver.unobserve(item.target);
        }
      });
    }, { threshold: 0.08 });
    observeStaggerNodes(document);
  }

  // 3D. 3D Perspective Tilt + Cursor Spotlight Rim (Never on .sticky-card)
  function initTiltAndSpotlight() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const TILT_SEL = ".work-media-frame, .pillar-card, .contact-meta-card";
    const ALL_SEL = `${TILT_SEL}, .bento-card, .editorial-panel, .contact-form-panel, .drawer-kpi-card, .work-3d-face-front`;
    let activeCard = null;

    const reset = (c) => {
      if (!c) return;
      c.style.setProperty("--spot-opacity", "0");
      c.classList.remove("is-tilting");
      if (c.matches(TILT_SEL)) c.style.transform = "";
    };

    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest?.(ALL_SEL) || null;
      if (activeCard && activeCard !== card) reset(activeCard);
      activeCard = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x.toFixed(1)}px`);
      card.style.setProperty("--my", `${y.toFixed(1)}px`);
      card.style.setProperty("--glare-x", `${((x / r.width) * 100).toFixed(1)}%`);
      card.style.setProperty("--glare-y", `${((y / r.height) * 100).toFixed(1)}%`);
      card.style.setProperty("--spot-opacity", "1");
      if (card.matches(TILT_SEL)) {
        card.classList.add("is-tilting");
        const nx = (x / r.width - 0.5) * 2, ny = (y / r.height - 0.5) * 2;
        card.style.transform = `perspective(900px) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 6.5).toFixed(2)}deg) translateY(-5px)`;
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { reset(activeCard); activeCard = null; });
    window.addEventListener("scroll", () => { if (activeCard?.matches(TILT_SEL)) { reset(activeCard); activeCard = null; } }, { passive: true });
  }

  // 4. Track B Interactive Lab: Live 60fps 3D Rotating Crystal Prism + Before/After Grading Pipeline
  function initDesignGradingLab() {
    const canvas = document.getElementById("gradingCanvas");
    const stage = document.getElementById("gradingStageWrap");
    const divLine = document.getElementById("gradingDividerLine");
    const expEl = document.getElementById("gradExp");
    const warmEl = document.getElementById("gradWarm");
    const conEl = document.getElementById("gradCon");
    const expVal = document.getElementById("gradExpVal");
    const warmVal = document.getElementById("gradWarmVal");
    const conVal = document.getElementById("gradConVal");
    const presetsWrap = document.getElementById("gradingPresets");
    const palWrap = document.getElementById("gradingPaletteBoxes");
    const copyCssBtn = document.getElementById("copyPaletteCssBtn");
    if (!canvas || !stage) return;

    const PRESETS = {
      klein: { exp: 0.25, warm: -18, con: 1.24, bgTop: "#08122b", bgBot: "#1e3a8a", orb: "#3b82f6", sun: "#f59e0b", colors: ["#2563EB", "#60A5FA", "#F59E0B", "#0C0D14"] },
      amber: { exp: 0.35, warm: 26, con: 1.18, bgTop: "#24130a", bgBot: "#78350f", orb: "#f59e0b", sun: "#fde68a", colors: ["#F59E0B", "#FDBA74", "#2563EB", "#1F140E"] },
      cyber: { exp: -0.05, warm: -28, con: 1.38, bgTop: "#070b18", bgBot: "#3b0764", orb: "#38bdf8", sun: "#f43f5e", colors: ["#38BDF8", "#818CF8", "#F43F5E", "#090B10"] }
    };
    let curPreset = PRESETS.klein;
    let splitPct = 0.54;
    let draggingSplit = false;
    let inView = false;
    let rotY = 0.4, rotX = 0.32, targetTiltX = 0, steerVel = 0;
    let activeModel = "prism";
    const modelSwitcher = document.getElementById("gradingModelSwitcher");
    const ctx = canvas.getContext("2d");

    // 3 Procedural 3D Meshes: Crystal Prism, Architectural Cube, Parametric Torus Ring
    const PRISM_V = [
      [0, -1.25, 0], [0, 1.25, 0],
      [0.95, 0, 0], [-0.95, 0, 0],
      [0, 0, 0.95], [0, 0, -0.95]
    ];
    const PRISM_F = [
      [0, 4, 2], [0, 2, 5], [0, 5, 3], [0, 3, 4],
      [1, 2, 4], [1, 5, 2], [1, 3, 5], [1, 4, 3]
    ];

    const s = 0.78;
    const CUBE_V = [
      [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s],
      [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s]
    ];
    const CUBE_F = [
      [0, 1, 2], [0, 2, 3], [5, 4, 7], [5, 7, 6],
      [4, 0, 3], [4, 3, 7], [1, 5, 6], [1, 6, 2],
      [4, 5, 1], [4, 1, 0], [3, 2, 6], [3, 6, 7]
    ];

    const TORUS_V = [];
    const TORUS_F = [];
    const TU = 20, TV = 8, TR = 0.82, Tr = 0.30;
    for (let u = 0; u < TU; u++) {
      const a = (u / TU) * Math.PI * 2;
      for (let v = 0; v < TV; v++) {
        const b = (v / TV) * Math.PI * 2;
        TORUS_V.push([
          (TR + Tr * Math.cos(b)) * Math.cos(a),
          Tr * Math.sin(b),
          (TR + Tr * Math.cos(b)) * Math.sin(a)
        ]);
      }
    }
    for (let u = 0; u < TU; u++) {
      const u1 = (u + 1) % TU;
      for (let v = 0; v < TV; v++) {
        const v1 = (v + 1) % TV;
        const p0 = u * TV + v, p1 = u1 * TV + v, p2 = u1 * TV + v1, p3 = u * TV + v1;
        TORUS_F.push([p0, p1, p2, p3]);
      }
    }

    modelSwitcher?.addEventListener("click", (e) => {
      const btn = e.target.closest(".grading-model-btn");
      if (!btn) return;
      activeModel = btn.dataset.model || "prism";
      modelSwitcher.querySelectorAll(".grading-model-btn").forEach((b) => b.classList.toggle("active", b === btn));
      playSfx("switch");
      draw();
    });

    stage.addEventListener("pointermove", (e) => {
      if (draggingSplit) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      targetTiltX = ny * 0.7;
      steerVel = nx * 0.022;
    }, { passive: true });
    stage.addEventListener("pointerleave", () => { targetTiltX = 0; steerVel = 0; });

    function project3D(v, cx, cy, scale) {
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const x1 = v[0] * cosY - v[2] * sinY;
      const z1 = v[0] * sinY + v[2] * cosY;
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;
      const persp = 4.2 / (4.2 - z2);
      return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2, vx: x1, vy: y2 };
    }

    function renderPaletteBoxes() {
      if (!palWrap) return;
      palWrap.innerHTML = curPreset.colors.map((hex) => `
        <div class="swatch-stat-box">
          <i class="swatch-dot" style="background:${hex};"></i>
          <span>${hex}</span>
        </div>
      `).join("");
    }

    function resize() {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw3dCrystal(w, h, graded) {
      const exp = parseFloat(expEl.value);
      const warm = parseFloat(warmEl.value);
      const con = parseFloat(conEl.value);
      const cx = w * 0.5, cy = h * 0.49;
      const scale = Math.min(w, h) * 0.30;

      // 1. Backdrop
      const g = ctx.createLinearGradient(0, 0, w, h);
      if (!graded) {
        g.addColorStop(0, "#32353c");
        g.addColorStop(1, "#1e2026");
      } else {
        g.addColorStop(0, curPreset.bgTop);
        g.addColorStop(1, curPreset.bgBot);
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // 2. Perspective Horizon Grid
      ctx.strokeStyle = graded ? "rgba(96, 165, 250, 0.16)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const gy = h * (0.66 + i * 0.085);
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(cx + i * 28, h * 0.64); ctx.lineTo(cx + i * 118, h); ctx.stroke();
      }

      // 3. Volumetric Bloom behind 3D Prism (Graded only)
      if (graded) {
        const bloomR = scale * (1.45 + exp * 0.35) * con * 0.85;
        const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(40, bloomR));
        rg.addColorStop(0, curPreset.sun);
        rg.addColorStop(0.45, curPreset.orb);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, 0.48 + exp * 0.35);
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(40, bloomR), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 4. Tilted 3D Orbital Energy Ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(rotY * 0.5) * 0.28 - 0.22);
      ctx.strokeStyle = graded ? curPreset.sun : "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = graded ? 2.2 : 1.2;
      ctx.globalAlpha = graded ? 0.78 : 0.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 1.48, scale * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 5. Project & Z-Sort Selected 3D Mesh (Prism / Cube / Torus)
      const curVerts = activeModel === "cube" ? CUBE_V : activeModel === "torus" ? TORUS_V : PRISM_V;
      const curFaces = activeModel === "cube" ? CUBE_F : activeModel === "torus" ? TORUS_F : PRISM_F;
      const pts = curVerts.map((v) => project3D(v, cx, cy, scale));
      const sortedFaces = curFaces.map((f) => {
        const poly = f.map((idx) => pts[idx]);
        const avgZ = poly.reduce((sum, p) => sum + p.z, 0) / poly.length;
        const a = poly[0], b = poly[1], c = poly[2];
        const ux = b.vx - a.vx, uy = b.vy - a.vy, uz = b.z - a.z;
        const vx = c.vx - a.vx, vy = c.vy - a.vy, vz = c.z - a.z;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        const light = Math.max(0.12, Math.abs((nx / len) * 0.42 - (ny / len) * 0.62 + (nz / len) * 0.72));
        return { poly, avgZ, light };
      }).sort((m, n) => m.avgZ - n.avgZ);

      sortedFaces.forEach(({ poly, light }) => {
        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi].x, poly[pi].y);
        ctx.closePath();
        if (!graded) {
          const lum = Math.round(70 + light * 55);
          ctx.fillStyle = `rgba(${lum}, ${lum + 3}, ${lum + 8}, 0.74)`;
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else {
          const boost = Math.max(0.25, Math.min(1, light * con + exp * 0.25));
          ctx.fillStyle = light > 0.56 ? curPreset.sun : curPreset.orb;
          ctx.globalAlpha = 0.26 + boost * 0.56;
          ctx.fill();
          ctx.globalAlpha = 1;
          // Chromatic Aberration Edge Split on High Contrast
          if (con > 1.12) {
            const shift = (con - 1.0) * 4.5;
            ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.save();
            ctx.translate(shift, -shift * 0.4);
            ctx.strokeStyle = "rgba(244, 63, 94, 0.45)";
            ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      });

      // 6. Warm/Cool Color Temperature Wash (Graded only)
      if (graded && warm !== 0) {
        ctx.fillStyle = warm > 0
          ? `rgba(245, 158, 11, ${Math.min(0.26, Math.abs(warm) / 145)})`
          : `rgba(37, 99, 235, ${Math.min(0.26, Math.abs(warm) / 145)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // 7. HUD Title Overlay
      ctx.fillStyle = graded ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.42)";
      ctx.font = "800 13px 'JetBrains Mono', monospace";
      const mLbl = activeModel === "torus" ? "TORUS" : activeModel === "cube" ? "CUBE" : "PRISM";
      ctx.fillText(graded ? `RENDER 3D ${mLbl} · BLOOM + LUT` : `LOG RAW ${mLbl} · WIREFRAME`, 18, h - 18);
    }

    function draw() {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const w = r.width, h = r.height;
      const splitX = w * splitPct;

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
      draw3dCrystal(w, h, false);
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.rect(splitX, 0, w - splitX, h); ctx.clip();
      draw3dCrystal(w, h, true);
      ctx.restore();

      if (divLine) divLine.style.left = `${(splitPct * 100).toFixed(1)}%`;
      if (expVal) expVal.textContent = (parseFloat(expEl.value) >= 0 ? "+" : "") + parseFloat(expEl.value).toFixed(2);
      if (warmVal) warmVal.textContent = warmEl.value;
      if (conVal) conVal.textContent = parseFloat(conEl.value).toFixed(2);
    }

    const updateSplit = (clientX) => {
      const r = stage.getBoundingClientRect();
      splitPct = Math.max(0.08, Math.min(0.92, (clientX - r.left) / Math.max(1, r.width)));
      draw();
    };
    stage.addEventListener("pointerdown", (e) => { draggingSplit = true; stage.setPointerCapture?.(e.pointerId); updateSplit(e.clientX); });
    window.addEventListener("pointermove", (e) => { if (draggingSplit) updateSplit(e.clientX); }, { passive: true });
    window.addEventListener("pointerup", () => { draggingSplit = false; });

    [expEl, warmEl, conEl].forEach((inp) => inp.addEventListener("input", () => {
      presetsWrap?.querySelectorAll(".grading-preset-btn").forEach((b) => b.classList.remove("active"));
      draw();
    }));

    presetsWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest(".grading-preset-btn");
      if (!btn) return;
      presetsWrap.querySelectorAll(".grading-preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      curPreset = PRESETS[btn.dataset.preset] || PRESETS.klein;
      expEl.value = curPreset.exp;
      warmEl.value = curPreset.warm;
      conEl.value = curPreset.con;
      renderPaletteBoxes();
      draw();
    });

    copyCssBtn?.addEventListener("click", (e) => {
      const css = `:root { --palette-primary: ${curPreset.colors[0]}; --palette-accent: ${curPreset.colors[1]}; --palette-spark: ${curPreset.colors[2]}; --palette-bg: ${curPreset.colors[3]}; }`;
      copyText(css, `已复制色板 CSS 变量 (${curPreset.colors.join(" / ")})`, e.currentTarget);
    });

    new IntersectionObserver((en) => { inView = en[0].isIntersecting; }, { threshold: 0.05 }).observe(stage);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function animatePrism() {
      if (inView && !reduceMotion) {
        rotY += 0.011 + steerVel;
        rotX += ((0.30 + Math.sin(rotY * 0.7) * 0.14 + targetTiltX) - rotX) * 0.08;
        draw();
      }
      requestAnimationFrame(animatePrism);
    })();

    renderPaletteBoxes();
    resize();
    window.addEventListener("resize", resize);
  }

  // 5. Verlet 8-Node 3D Lanyard Pass
  function initLanyardPhysics() {
    const stage = document.getElementById("lanyardStage");
    const ropeCanvas = document.getElementById("lanyardRopeCanvas");
    const card = document.getElementById("lanyardCard3d");
    const flipBtn = document.getElementById("lanyardFlipBtn");
    if (!stage || !ropeCanvas || !card) return;
    const ctx = ropeCanvas.getContext("2d");
    let sw = 0, sh = 0, segLen = 14, dragging = false, vx = 0, vy = 0, lx = 0, ly = 0;
    const N = 8;
    const nodes = Array.from({ length: N }, (_, i) => ({ x: 180, y: i * 14, ox: 180, oy: i * 14 }));

    function sync() {
      const r = stage.getBoundingClientRect();
      if (r.width < 10) return;
      sw = r.width; sh = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ropeCanvas.width = Math.round(sw * dpr); ropeCanvas.height = Math.round(sh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      segLen = Math.min(18, Math.max(9, (sh - (card.offsetHeight || 374) - 52) / (N - 1)));
      if (!dragging) nodes.forEach((nd, i) => { nd.x = sw * 0.5; nd.y = i * segLen; nd.ox = nd.x; nd.oy = nd.y; });
    }
    sync(); window.addEventListener("resize", sync);

    flipBtn?.addEventListener("click", (e) => { e.stopPropagation(); card.classList.toggle("is-flipped"); });
    document.getElementById("lanyardCopyBtn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      copyText(DATA.profile.wechat, `已复制设计师微信号：${DATA.profile.wechat}`, e.currentTarget);
    });

    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true; card.setPointerCapture?.(e.pointerId);
      const r = stage.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; vx = 0; vy = 0;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const r = stage.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      vx = Math.max(-24, Math.min(24, (px - lx) * 0.85)); vy = Math.max(-24, Math.min(24, (py - ly) * 0.85));
      lx = px; ly = py;
      nodes[N - 1].x = Math.max(40, Math.min(sw - 40, px));
      nodes[N - 1].y = Math.max(36, Math.min(sh - 80, py));
      nodes[N - 1].ox = nodes[N - 1].x; nodes[N - 1].oy = nodes[N - 1].y;
    }, { passive: true });
    window.addEventListener("pointerup", () => {
      if (!dragging) return; dragging = false;
      nodes[N - 1].ox = nodes[N - 1].x - vx; nodes[N - 1].oy = nodes[N - 1].y - vy;
    });

    (function step() {
      if (sw > 0) {
        for (let i = 1; i < N; i++) {
          if (dragging && i === N - 1) continue;
          const nd = nodes[i], rx = (nd.x - nd.ox) * 0.982, ry = (nd.y - nd.oy) * 0.982;
          nd.ox = nd.x; nd.oy = nd.y; nd.x += rx; nd.y += ry + 0.52;
        }
        for (let it = 0; it < 5; it++) {
          nodes[0].x = sw * 0.5; nodes[0].y = 0;
          for (let i = 0; i < N - 1; i++) {
            const a = nodes[i], b = nodes[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, diff = (segLen - d) / d;
            if (i === 0) { if (!(dragging && i + 1 === N - 1)) { b.x += dx * diff; b.y += dy * diff; } }
            else if (dragging && i + 1 === N - 1) { a.x -= dx * diff; a.y -= dy * diff; }
            else { a.x -= dx * diff * 0.5; a.y -= dy * diff * 0.5; b.x += dx * diff * 0.5; b.y += dy * diff * 0.5; }
          }
        }
        const tip = nodes[N - 1], prev = nodes[N - 2];
        const rotZ = Math.max(-20, Math.min(20, Math.atan2(tip.x - prev.x, Math.max(8, tip.y - prev.y)) * 45));
        card.style.transform = `translate3d(${tip.x.toFixed(1)}px, ${(tip.y - 12).toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(2)}deg)`;
        ctx.clearRect(0, 0, sw, sh);
        ctx.lineCap = "round"; ctx.strokeStyle = "#1d2436"; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(37, 99, 235, 0.7)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke();
      }
      requestAnimationFrame(step);
    })();
  }

  // 6. Works Gallery + Multi-Mode 3D Exhibition Pavilion (Ring / Coverflow / Grid) + 180deg Flip + Project-Reactive Lighting
  let rebuildWorks3dRing = () => {};
  let setWorks3dLayout = () => {};

  function initWorks3dCarousel() {
    const pavilion = document.getElementById("works3dPavilion");
    const stage = document.getElementById("works3dStage");
    const ring = document.getElementById("works3dRing");
    const emptyEl = document.getElementById("works3dEmpty");
    const dotsWrap = document.getElementById("stageDots");
    const countBadge = document.getElementById("stageCountBadge");
    const codeEl = document.getElementById("stageActiveCode");
    const catEl = document.getElementById("stageActiveCat");
    const titleEl = document.getElementById("stageActiveTitle");
    const subEl = document.getElementById("stageActiveSub");
    const kpisEl = document.getElementById("stageActiveKpis");
    const prevBtn = document.getElementById("stagePrevBtn");
    const flipBtn = document.getElementById("stageFlipBtn");
    const nextBtn = document.getElementById("stageNextBtn");
    const autoBtn = document.getElementById("stageAutoBtn");
    const openBtn = document.getElementById("stageOpenDrawerBtn");
    if (!pavilion || !stage || !ring) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let items = [];
    let cardNodes = [];
    let baseAngles = [];
    let hoverLifts = [];
    let hoveredCardIdx = -1;
    let layoutMode = "ring"; // "ring" | "coverflow" | "diagonal"
    let ringAngle = 0;
    let targetAngle = null;
    let vel = 0;
    let cfPos = 0;
    let cfTarget = 0;
    let activeIdx = 0;
    let lastRenderedIdx = -1;
    let flippedIdx = -1;
    let autoCruise = !reduceMotion;
    let isHovering = false;
    let isDragging = false;
    let suppressClick = false;
    let dragLastX = 0;
    let dragTravel = 0;
    let inViewport = true;
    let radius = 440;

    function normalize180(deg) {
      return ((deg % 360) + 540) % 360 - 180;
    }

    function computeGeometry(count) {
      const mobile = window.innerWidth <= 640;
      const tablet = window.innerWidth <= 768;
      const cardW = mobile ? 214 : tablet ? 270 : 356;
      if (count <= 1) {
        radius = 40;
        baseAngles = [0];
        return;
      }
      if (count === 2) {
        radius = mobile ? 185 : tablet ? 260 : 340;
        baseAngles = [-24, 24];
        return;
      }
      const rawR = Math.round((cardW + (mobile ? 20 : 38)) / (2 * Math.tan(Math.PI / count)));
      const minR = mobile ? 190 : tablet ? 290 : 395;
      const maxR = mobile ? 235 : tablet ? 430 : 640;
      radius = Math.max(minR, Math.min(maxR, rawR));
      baseAngles = Array.from({ length: count }, (_, i) => (360 / count) * i);
    }

    function updateFlipState(newIdx) {
      if (newIdx !== flippedIdx) playSfx("flip");
      flippedIdx = newIdx;
      cardNodes.forEach((el, i) => el.classList.toggle("is-flipped", i === flippedIdx));
      if (flipBtn) {
        const isF = flippedIdx >= 0;
        flipBtn.classList.toggle("is-active", isF);
        flipBtn.setAttribute("aria-pressed", isF ? "true" : "false");
        flipBtn.textContent = isF ? "↺ 翻回封面" : "🔄 翻转参数面";
      }
    }

    function syncDock(idx) {
      const w = items[idx];
      if (!w) return;
      // Dynamic Project-Reactive Pavilion Lighting
      const pal = w.palette || ["#0B1021", "#2563EB", "#60A5FA", "#F59E0B"];
      pavilion.style.setProperty("--stage-c1", pal[1] || "#2563EB");
      pavilion.style.setProperty("--stage-c2", pal[3] || pal[2] || "#F59E0B");

      if (countBadge) {
        renderOdometer(countBadge, `${String(idx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`);
      }
      if (codeEl) codeEl.textContent = w.code;
      if (catEl) catEl.textContent = w.catLabel;
      if (titleEl) titleEl.textContent = w.title;
      if (subEl) subEl.textContent = w.subtitle;
      if (kpisEl) {
        const metrics = (w.metrics || []).slice(0, 3);
        kpisEl.innerHTML = metrics.map((m) => `<span class="stage-kpi-chip">${m.label} · ${m.value}</span>`).join("");
      }
      dotsWrap?.querySelectorAll(".stage-dot").forEach((d, i) => {
        d.classList.toggle("active", i === idx);
        d.setAttribute("aria-selected", i === idx ? "true" : "false");
      });
    }

    function focusCard(idx) {
      if (!items.length) return;
      const safeIdx = ((idx % items.length) + items.length) % items.length;
      if (flippedIdx !== -1) updateFlipState(-1);
      vel = 0;
      if (layoutMode === "coverflow" || layoutMode === "diagonal") {
        cfTarget = safeIdx;
      } else {
        targetAngle = -baseAngles[safeIdx];
      }
    }

    function updateAutoBtn() {
      if (!autoBtn) return;
      autoBtn.classList.toggle("is-active", autoCruise);
      autoBtn.setAttribute("aria-pressed", autoCruise ? "true" : "false");
      autoBtn.textContent = autoCruise ? "⏸ 暂停巡航" : "▶ 自动旋转";
    }
    updateAutoBtn();

    setWorks3dLayout = (mode) => {
      layoutMode = (mode === "coverflow" || mode === "diagonal") ? mode : "ring";
      pavilion.dataset.layout = layoutMode;
      hoveredCardIdx = -1;
      if (flippedIdx !== -1) updateFlipState(-1);
      if (layoutMode === "coverflow" || layoutMode === "diagonal") {
        cfPos = activeIdx;
        cfTarget = activeIdx;
      } else if (baseAngles[activeIdx] !== undefined) {
        targetAngle = -baseAngles[activeIdx];
      }
      renderFrame();
    };

    rebuildWorks3dRing = (list) => {
      items = Array.isArray(list) ? list : [];
      ringAngle = 0;
      targetAngle = null;
      vel = 0;
      cfPos = 0;
      cfTarget = 0;
      activeIdx = 0;
      lastRenderedIdx = -1;
      flippedIdx = -1;
      if (flipBtn) {
        flipBtn.classList.remove("is-active");
        flipBtn.textContent = "🔄 翻转参数面";
      }

      if (!items.length) {
        ring.innerHTML = "";
        cardNodes = [];
        if (dotsWrap) dotsWrap.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        if (countBadge) countBadge.textContent = "00 / 00";
        if (titleEl) titleEl.textContent = "暂无匹配作品";
        if (subEl) subEl.textContent = "请切换上方分类标签或清空搜索关键词。";
        if (kpisEl) kpisEl.innerHTML = "";
        return;
      }

      if (emptyEl) emptyEl.hidden = true;
      computeGeometry(items.length);

      ring.innerHTML = items.map((w, idx) => {
        const kpis = (w.metrics || []).slice(0, 3);
        const pal = (w.palette || ["#0F172A", "#2563EB", "#60A5FA", "#F59E0B"]).slice(1, 4);
        const barW = [94, 86, 78];
        return `
        <article class="work-3d-card ${idx === 0 ? "is-front" : ""}" data-ring-idx="${idx}" data-work-id="${w.id}">
          <div class="work-3d-card-inner">
            <div class="work-3d-face work-3d-face-front">
              <div class="work-3d-card-media">
                <img class="work-3d-card-img" src="${w.cover}?v=2" alt="${w.title}" decoding="async" draggable="false" />
                <div class="work-3d-card-badges">
                  <span class="work-3d-code">${w.code}</span>
                  <div class="work-3d-badges-right">
                    <button type="button" class="work-3d-flip-chip" data-flip-idx="${idx}" title="180° 翻转查看参数与色板">翻转 ↻</button>
                    <span class="work-3d-cta-pill">查看复盘 ↗</span>
                  </div>
                </div>
              </div>
              <div class="work-3d-card-foot">
                <div class="work-3d-card-title">${w.title}</div>
                <div class="work-3d-card-cat">${w.catLabel}</div>
              </div>
            </div>
            <div class="work-3d-face work-3d-face-back">
              <div class="card-back-head">
                <span class="card-back-role">${w.role || w.catLabel}</span>
                <span class="card-back-time">${w.timeline || w.code}</span>
              </div>
              <div class="card-back-kpis">
                ${kpis.map((m, ki) => `
                  <div class="card-back-kpi-row">
                    <div class="card-back-kpi-top"><span>${m.label}</span><strong>${m.value}</strong></div>
                    <div class="card-back-kpi-track"><div class="card-back-kpi-fill" style="width:${barW[ki % 3]}%;"></div></div>
                  </div>
                `).join("")}
              </div>
              <div class="card-back-swatches">
                ${pal.map((hex) => `<button type="button" class="card-back-swatch" data-copy-swatch="${hex}"><i style="background:${hex};"></i>${hex}</button>`).join("")}
              </div>
              <div class="card-back-actions">
                <button type="button" class="card-back-btn" data-unflip-idx="${idx}">↺ 翻回封面</button>
                <button type="button" class="card-back-btn is-primary" data-open-idx="${idx}">展开复盘 ↗</button>
              </div>
            </div>
          </div>
        </article>`;
      }).join("");

      cardNodes = Array.from(ring.querySelectorAll(".work-3d-card"));
      hoverLifts = cardNodes.map(() => 0);
      hoveredCardIdx = -1;
      cardNodes.forEach((card, idx) => {
        card.addEventListener("pointerenter", () => {
          hoveredCardIdx = idx;
          if (layoutMode === "diagonal") {
            cardNodes.forEach((el, i) => el.classList.toggle("is-diag-hovered", i === idx));
          }
        });
        card.addEventListener("pointerleave", () => {
          if (hoveredCardIdx === idx) hoveredCardIdx = -1;
          card.classList.remove("is-diag-hovered");
        });
        card.addEventListener("click", (e) => {
          if (suppressClick) return;
          const swatchBtn = e.target.closest("[data-copy-swatch]");
          if (swatchBtn) {
            e.stopPropagation();
            const hex = swatchBtn.dataset.copySwatch;
            copyText(hex, `🎨 已复制项目专属色值：${hex}`, swatchBtn);
            return;
          }
          const flipTrigger = e.target.closest("[data-flip-idx]");
          if (flipTrigger) {
            e.stopPropagation();
            if (idx !== activeIdx) { focusCard(idx); return; }
            updateFlipState(flippedIdx === idx ? -1 : idx);
            return;
          }
          const unflipTrigger = e.target.closest("[data-unflip-idx]");
          if (unflipTrigger) {
            e.stopPropagation();
            updateFlipState(-1);
            return;
          }
          const openTrigger = e.target.closest("[data-open-idx]");
          if (openTrigger) {
            e.stopPropagation();
            openWorkDrawer(items[idx]);
            return;
          }
          if (idx === activeIdx) {
            if (flippedIdx === idx) return;
            openWorkDrawer(items[idx]);
          } else {
            focusCard(idx);
          }
        });
      });

      if (dotsWrap) {
        dotsWrap.innerHTML = items.map((w, idx) => `
          <button type="button" class="stage-dot ${idx === 0 ? "active" : ""}" data-dot-idx="${idx}" aria-label="定位至 ${w.code} ${w.title}" aria-selected="${idx === 0 ? "true" : "false"}"></button>
        `).join("");
        dotsWrap.querySelectorAll(".stage-dot").forEach((dot) => {
          dot.addEventListener("click", () => focusCard(Number(dot.dataset.dotIdx)));
        });
      }

      syncDock(0);
      renderFrame();
    };

    function renderFrame() {
      if (!cardNodes.length) return;
      let bestIdx = 0;
      let bestScore = 999;

      if (layoutMode === "diagonal") {
        const mobile = window.innerWidth <= 640;
        const tablet = window.innerWidth <= 768;
        const stepX = mobile ? 58 : tablet ? 82 : 112;
        const stepY = mobile ? 10 : tablet ? 14 : 20;
        const stepZ = mobile ? -54 : tablet ? -68 : -86;
        const n = cardNodes.length;
        for (let i = 0; i < n; i++) {
          let diff = i - cfPos;
          if (n > 2) {
            while (diff > n / 2) diff -= n;
            while (diff < -n / 2) diff += n;
          }
          const absD = Math.abs(diff);
          if (absD < bestScore) { bestScore = absD; bestIdx = i; }
          const targetLift = hoveredCardIdx === i ? 1 : 0;
          hoverLifts[i] = (hoverLifts[i] || 0) + (targetLift - (hoverLifts[i] || 0)) * 0.18;
          const lift = hoverLifts[i];
          const isCenter = absD < 0.15;
          const tx = diff * stepX;
          const ty = diff * stepY - lift * 34 - (isCenter ? 10 : 0);
          const tz = absD * stepZ + lift * 118 + (isCenter ? 46 : 0);
          const rotY = -28 + lift * 20;
          const rotX = 11 - lift * 8;
          const rotZ = -4 + lift * 4;
          const sc = Math.max(0.76, 0.98 - absD * 0.065) + lift * 0.10 + (isCenter ? 0.04 : 0);
          const op = absD > 3.5 ? 0.0 : Math.max(0.30, 1 - absD * 0.21);
          const zi = Math.round(220 - absD * 24 + lift * 160);

          const el = cardNodes[i];
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          el.style.opacity = op.toFixed(3);
          el.style.zIndex = String(zi);
          el.style.pointerEvents = op < 0.05 ? "none" : "auto";
        }
      } else if (layoutMode === "coverflow") {
        const mobile = window.innerWidth <= 640;
        const spacing = mobile ? 148 : window.innerWidth <= 768 ? 196 : 255;
        const depthStep = mobile ? 95 : 135;
        const n = cardNodes.length;
        for (let i = 0; i < n; i++) {
          let diff = i - cfPos;
          if (n > 2) {
            while (diff > n / 2) diff -= n;
            while (diff < -n / 2) diff += n;
          }
          const absD = Math.abs(diff);
          if (absD < bestScore) { bestScore = absD; bestIdx = i; }
          const rotY = Math.max(-56, Math.min(56, -diff * 44));
          const tx = diff * spacing;
          const tz = absD < 0.05 ? 70 : -absD * depthStep;
          const sc = Math.max(0.72, 1.04 - absD * 0.14);
          const op = absD > 2.6 ? 0.0 : Math.max(0.28, 1 - absD * 0.28);
          const zi = Math.round(220 - absD * 30);

          const el = cardNodes[i];
          el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          el.style.opacity = op.toFixed(3);
          el.style.zIndex = String(zi);
          el.style.pointerEvents = op < 0.05 ? "none" : "auto";
        }
      } else {
        for (let i = 0; i < cardNodes.length; i++) {
          const rel = normalize180(baseAngles[i] + ringAngle);
          const absRel = Math.abs(rel);
          if (absRel < bestScore) { bestScore = absRel; bestIdx = i; }
          const rad = (rel * Math.PI) / 180;
          const frontFactor = Math.cos(rad);
          const depthNorm = Math.max(0, (frontFactor + 1) * 0.5);
          const scale = 0.76 + depthNorm * 0.28;
          const opacity = items.length <= 2 ? (0.72 + depthNorm * 0.28) : (0.24 + depthNorm * 0.76);
          const zIndex = Math.round((frontFactor + 1) * 100);

          const el = cardNodes[i];
          el.style.transform = `rotateY(${rel.toFixed(2)}deg) translateZ(${radius}px) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          el.style.pointerEvents = "";
        }
      }

      activeIdx = bestIdx;
      if (activeIdx !== lastRenderedIdx) {
        if (flippedIdx !== -1 && flippedIdx !== activeIdx) updateFlipState(-1);
        if (lastRenderedIdx !== -1) playSfx("tick");
        lastRenderedIdx = activeIdx;
        cardNodes.forEach((el, i) => el.classList.toggle("is-front", i === activeIdx));
        syncDock(activeIdx);
      }
    }

    stage.addEventListener("pointerenter", () => { isHovering = true; });
    stage.addEventListener("pointerleave", () => {
      isHovering = false;
      hoveredCardIdx = -1;
      cardNodes.forEach((el) => el.classList.remove("is-diag-hovered"));
    });

    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest("button")) return;
      isDragging = true;
      suppressClick = false;
      targetAngle = null;
      vel = 0;
      dragLastX = e.clientX;
      dragTravel = 0;
      stage.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragTravel += Math.abs(dx);
      if (dragTravel > 6) suppressClick = true;
      if (layoutMode === "coverflow" || layoutMode === "diagonal") {
        const step = dx / (window.innerWidth <= 640 ? 155 : 220);
        cfPos = ((cfPos - step) % items.length + items.length) % items.length;
        cfTarget = cfPos;
      } else {
        const sensitivity = window.innerWidth <= 640 ? 0.44 : 0.34;
        const deltaDeg = dx * sensitivity;
        ringAngle += deltaDeg;
        vel = deltaDeg;
      }
    }, { passive: true });

    window.addEventListener("pointerup", () => {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove("is-dragging");
      if ((layoutMode === "coverflow" || layoutMode === "diagonal") && items.length) {
        cfTarget = Math.round(cfPos) % items.length;
      }
      if (suppressClick) setTimeout(() => { suppressClick = false; }, 60);
    });

    prevBtn?.addEventListener("click", () => focusCard(activeIdx - 1));
    nextBtn?.addEventListener("click", () => focusCard(activeIdx + 1));
    flipBtn?.addEventListener("click", () => {
      if (!items.length) return;
      updateFlipState(flippedIdx === activeIdx ? -1 : activeIdx);
    });
    autoBtn?.addEventListener("click", () => {
      autoCruise = !autoCruise;
      updateAutoBtn();
    });
    openBtn?.addEventListener("click", () => {
      if (items[activeIdx]) openWorkDrawer(items[activeIdx]);
    });

    window.addEventListener("resize", () => {
      if (!items.length) return;
      computeGeometry(items.length);
      renderFrame();
    });

    new IntersectionObserver((en) => { inViewport = en[0].isIntersecting; }, { threshold: 0.02 }).observe(pavilion);

    document.addEventListener("keydown", (e) => {
      if (!inViewport || pavilion.hidden || !items.length) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const anyModalOpen = ["workDrawer", "qaModalBackdrop", "cmdPaletteBackdrop", "imgLightbox"].some((id) => {
        const el = document.getElementById(id);
        return el && !el.hidden;
      });
      if (anyModalOpen) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        focusCard(activeIdx - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        focusCard(activeIdx + 1);
      } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        updateFlipState(flippedIdx === activeIdx ? -1 : activeIdx);
      } else if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
        const r = pavilion.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.65 && r.bottom > window.innerHeight * 0.35) {
          openWorkDrawer(items[activeIdx]);
        }
      }
    });

    (function loop() {
      if (inViewport && !pavilion.hidden && items.length > 0) {
        if (!isDragging) {
          if (layoutMode === "coverflow" || layoutMode === "diagonal") {
            let diff = cfTarget - cfPos;
            const n = items.length;
            if (n > 2) {
              while (diff > n / 2) diff -= n;
              while (diff < -n / 2) diff += n;
            }
            if (Math.abs(diff) > 0.004) {
              cfPos = ((cfPos + diff * 0.14) % n + n) % n;
            } else {
              cfPos = cfTarget;
            }
          } else {
            if (targetAngle !== null) {
              const diff = normalize180(targetAngle - ringAngle);
              if (Math.abs(diff) < 0.08) {
                ringAngle = targetAngle;
                targetAngle = null;
              } else {
                ringAngle += diff * 0.14;
              }
            } else if (Math.abs(vel) > 0.015) {
              ringAngle += vel;
              vel *= 0.92;
            } else {
              vel = 0;
              if (autoCruise && !isHovering && flippedIdx === -1 && items.length > 1) {
                ringAngle -= 0.16;
              }
            }
          }
        }
        renderFrame();
      }
      requestAnimationFrame(loop);
    })();
  }

  function initWorksGallery() {
    initWorks3dCarousel();

    const cats = [
      { id: "all", label: `全部作品 (${DATA.featuredWorks.length})` },
      { id: "ui", label: `产品 UI (${DATA.featuredWorks.filter((w) => w.category === "ui").length})` },
      { id: "motion", label: `动效交互 (${DATA.featuredWorks.filter((w) => w.category === "motion").length})` },
      { id: "brand", label: `品牌包装 (${DATA.featuredWorks.filter((w) => w.category === "brand").length})` },
      { id: "editorial", label: `策展海报 (${DATA.featuredWorks.filter((w) => w.category === "editorial").length})` }
    ];
    const intentWrap = document.getElementById("workIntentButtons");
    const filterWrap = document.getElementById("workFilterButtons");
    const viewSwitcher = document.getElementById("workViewSwitcher");
    const pavilion = document.getElementById("works3dPavilion");
    const grid = document.getElementById("worksGrid");

    // Auto-sync intent pill counts & Hero CTA count directly from DATA.featuredWorks
    const totalCount = DATA.featuredWorks.length;
    const hrCount = DATA.featuredWorks.filter((w) => w.intent === "hr").length;
    const clientCount = DATA.featuredWorks.filter((w) => w.intent === "client").length;
    const heroWorksTxt = document.getElementById("heroWorksCountText");
    if (heroWorksTxt) heroWorksTxt.textContent = `浏览 ${totalCount} 大精选案例`;
    if (intentWrap) {
      const btnAll = intentWrap.querySelector('[data-intent="all"]');
      const btnHr = intentWrap.querySelector('[data-intent="hr"]');
      const btnClient = intentWrap.querySelector('[data-intent="client"]');
      if (btnAll) btnAll.textContent = `✦ 全部精选案例 (${totalCount})`;
      if (btnHr) btnHr.textContent = `🏢 我是 HR · 看实习与交互项目 (${hrCount})`;
      if (btnClient) btnClient.textContent = `🎨 我是甲方 · 看品牌与视觉约稿 (${clientCount})`;
    }

    viewSwitcher?.addEventListener("click", (e) => {
      const btn = e.target.closest(".view-mode-btn");
      if (!btn) return;
      activeWorkView = btn.dataset.view || "ring";
      viewSwitcher.querySelectorAll(".view-mode-btn").forEach((b) => {
        const isAct = b.dataset.view === activeWorkView;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-pressed", isAct ? "true" : "false");
      });
      const is3d = activeWorkView === "ring" || activeWorkView === "coverflow" || activeWorkView === "diagonal";
      if (pavilion) pavilion.hidden = !is3d;
      if (grid) {
        grid.hidden = is3d;
        if (!is3d) observeStaggerNodes(grid);
      }
      if (is3d) setWorks3dLayout(activeWorkView);
      playSfx("switch");
      const toastMap = {
        ring: "🌀 已切换至 3D 空间环形剧场",
        coverflow: "◈ 已切换至 3D 景深扇廊模式",
        diagonal: "◫ 已切换至 3D 斜向错层玻璃片廊",
        grid: "⊞ 已切换至网格平铺画廊"
      };
      showToast(toastMap[activeWorkView] || toastMap.ring);
    });

    intentWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest(".intent-pill-btn");
      if (!btn) return;
      activeWorkIntent = btn.dataset.intent;
      activeWorkCat = "all";
      intentWrap.querySelectorAll(".intent-pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.intent === activeWorkIntent));
      filterWrap?.querySelectorAll(".filter-pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === "all"));
      renderWorksGrid();
    });

    if (filterWrap) {
      filterWrap.innerHTML = cats.map((c) => `<button type="button" class="filter-pill-btn ${c.id === "all" ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`).join("");
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill-btn");
        if (!btn) return;
        activeWorkCat = btn.dataset.cat;
        if (activeWorkCat !== "all") {
          activeWorkIntent = "all";
          intentWrap?.querySelectorAll(".intent-pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.intent === "all"));
        }
        filterWrap.querySelectorAll(".filter-pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === activeWorkCat));
        renderWorksGrid();
      });
    }

    document.getElementById("workSearchInput")?.addEventListener("input", (e) => {
      workSearchQuery = e.target.value.trim().toLowerCase();
      renderWorksGrid();
    });
    renderWorksGrid();
  }

  function renderWorksGrid() {
    const grid = document.getElementById("worksGrid");
    if (!grid) return;
    const list = DATA.featuredWorks.filter((w) => {
      if (activeWorkIntent !== "all" && w.intent !== activeWorkIntent) return false;
      if (activeWorkCat !== "all" && w.category !== activeWorkCat) return false;
      if (!workSearchQuery) return true;
      return [w.code, w.title, w.subtitle, ...(w.tags || [])].join(" ").toLowerCase().includes(workSearchQuery);
    });

    rebuildWorks3dRing(list);

    const getLiveMotionHtml = (w) => {
      if (w.id === "ui-pulse" || w.id === "ui-orbit") {
        return `<div class="work-live-motion motion-sheen"><span class="live-eq-bars"><i></i><i></i><i></i><i></i><i></i></span></div>`;
      }
      if (w.id === "ui-velvet") {
        return `<div class="work-live-motion motion-sheen"><span class="live-rotary-dial"></span></div>`;
      }
      const pal = (w.palette || ["#2563EB", "#F59E0B", "#60A5FA"]).slice(1, 4);
      return `<div class="work-live-motion motion-sheen"><span class="live-swatch-float">${pal.map((c) => `<i style="background:${c};"></i>`).join("")}</span></div>`;
    };

    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px 16px;color:#64748b;font-size:14px;">暂无匹配的筛选案例，请切换分类或清空搜索关键词。</div>`;
      return;
    }

    grid.innerHTML = list.map((w) => `
      <article class="work-card" data-work-id="${w.id}">
        <div class="work-media-frame">
          <img src="${w.cover}?v=2" alt="${w.title}" decoding="async" />
          ${getLiveMotionHtml(w)}
          <div class="work-top-row">
            <span class="work-code-pill">${w.code}</span>
            <span class="work-hover-pill">查看复盘 ↗</span>
          </div>
        </div>
        <div class="work-body">
          <div class="work-meta-pills">
            <span class="work-cat-pill">${w.catLabel}</span>
            ${(w.tags || []).slice(0, 2).map((t) => `<span class="work-mini-tag">${t}</span>`).join("")}
          </div>
          <h3 class="work-title">${w.title}</h3>
          <p class="work-subtitle">${w.subtitle}</p>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll(".work-card").forEach((card) => {
      card.addEventListener("click", () => {
        const w = DATA.featuredWorks.find((x) => x.id === card.dataset.workId);
        if (w) openWorkDrawer(w);
      });
    });
    observeStaggerNodes(grid);
  }

  function detectFileBadge(text) {
    const s = String(text || "").toUpperCase();
    if (s.includes("FIGMA")) return "FIGMA";
    if (s.includes("RIVE")) return "RIVE";
    if (s.includes("AE")) return "AE / MP4";
    if (s.includes("BLENDER")) return "BLENDER";
    if (s.includes("JSON")) return "JSON";
    if (s.includes("PDF")) return "PDF";
    if (s.includes("AI")) return "AI VECTOR";
    if (s.includes("H5")) return "MOBILE H5";
    return "SPEC";
  }

  let caseScrollSpyBound = false;

  function initCaseTheaterScrollSpy() {
    if (caseScrollSpyBound) return;
    const scrollBody = document.getElementById("caseScrollBody");
    const progFill = document.getElementById("drawerProgressFill");
    const tocNav = document.getElementById("caseTocNav");
    if (!scrollBody) return;
    caseScrollSpyBound = true;

    const sections = Array.from(scrollBody.querySelectorAll("[data-case-sec]"));
    const tocBtns = Array.from(tocNav?.querySelectorAll(".case-toc-item") || []);

    const updateScrollState = () => {
      const maxS = Math.max(1, scrollBody.scrollHeight - scrollBody.clientHeight);
      const pct = Math.min(100, Math.max(0, (scrollBody.scrollTop / maxS) * 100));
      if (progFill) progFill.style.width = `${pct.toFixed(1)}%`;

      const sr = scrollBody.getBoundingClientRect();
      let activeId = "01";
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top - sr.top <= sr.height * 0.42) {
          activeId = sec.dataset.caseSec || activeId;
        }
      }
      tocBtns.forEach((btn, idx) => {
        btn.classList.toggle("is-active", String(idx + 1).padStart(2, "0") === activeId);
      });
    };

    scrollBody.addEventListener("scroll", updateScrollState, { passive: true });
    tocBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = scrollBody.querySelector(btn.dataset.tocTarget);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          playSfx("tick");
        }
      });
    });

    document.getElementById("drawerBackBtn")?.addEventListener("click", closeWorkDrawer);
    document.getElementById("caseAsideInquireBtn")?.addEventListener("click", (e) => {
      copyText(DATA.profile.wechat, `已复制《${currentDrawerWork?.title}》咨询话术与微信：${DATA.profile.wechat}`, e.currentTarget);
    });
    document.getElementById("caseAsideSwatches")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-hex]");
      if (!btn) return;
      copyText(btn.dataset.copyHex, `已复制项目色值 ${btn.dataset.copyHex}`, btn);
    });
  }

  function openWorkDrawer(w) {
    initCaseTheaterScrollSpy();
    currentDrawerWork = w;
    const d = document.getElementById("workDrawer");
    if (!d) return;
    const works = DATA.featuredWorks || [];
    const idx = Math.max(0, works.findIndex((x) => x.id === w.id));
    const total = Math.max(1, works.length);

    const panel = d.querySelector(".drawer-panel");
    const pal = w.palette || ["#0F172A", "#2563EB", "#60A5FA", "#F59E0B"];
    if (panel) {
      panel.style.setProperty("--case-accent", pal[1] || "#2563EB");
      panel.style.setProperty("--case-accent-2", pal[3] || pal[2] || "#F59E0B");
    }

    const progFill = document.getElementById("drawerProgressFill");
    if (progFill) progFill.style.width = "0%";

    document.getElementById("drawerCatBadge").textContent = w.catLabel || "";
    document.getElementById("drawerCodeBadge").textContent = w.code || "";
    const idxBadge = document.getElementById("drawerIndexBadge");
    if (idxBadge) idxBadge.textContent = `CASE ${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

    const roleEl = document.getElementById("drawerRoleBadge");
    const timeEl = document.getElementById("drawerTimelineBadge");
    const tagPills = document.getElementById("drawerTagPills");
    if (roleEl) roleEl.textContent = `角色 · ${w.role || "主创设计师"}`;
    if (timeEl) timeEl.textContent = w.timeline || "完整全案交付";
    if (tagPills) tagPills.innerHTML = (w.tags || []).map((t) => `<span class="drawer-hero-tag">${t}</span>`).join("");

    // Left Sticky Dossier Specs & Swatch Dots
    const dossierEl = document.getElementById("caseDossierSpecs");
    if (dossierEl) {
      dossierEl.innerHTML = `
        <div class="case-dossier-row"><dt>CASE ID</dt><dd>${w.code}</dd></div>
        <div class="case-dossier-row"><dt>ROLE</dt><dd>${w.role || "主创设计师"}</dd></div>
        <div class="case-dossier-row"><dt>TIMELINE</dt><dd>${w.timeline || "全案交付"}</dd></div>
        <div class="case-dossier-row"><dt>TRACK</dt><dd>${w.catLabel || "DESIGN"}</dd></div>
      `;
    }
    const asideSwatches = document.getElementById("caseAsideSwatches");
    if (asideSwatches) {
      asideSwatches.innerHTML = pal.map((hex) => `<button type="button" class="case-aside-dot" style="background:${hex};" data-copy-hex="${hex}" title="复制色值 ${hex}" aria-label="复制色值 ${hex}"></button>`).join("");
    }

    document.getElementById("drawerTitle").textContent = w.title || "";
    document.getElementById("drawerSubtitle").textContent = w.subtitle || "";
    const imgEl = document.getElementById("drawerMainImg");
    currentDrawerImgSrc = `${w.cover}?v=2`;
    currentDrawerImgLabel = `${w.code} · ${w.title}`;
    if (imgEl) {
      imgEl.src = currentDrawerImgSrc;
      imgEl.alt = w.title;
    }

    // Hero Filmstrip Switcher (for multi-frame flagship cases)
    const galStrip = document.getElementById("drawerGalleryStrip");
    if (galStrip) {
      if (Array.isArray(w.gallery) && w.gallery.length > 1) {
        galStrip.hidden = false;
        galStrip.innerHTML = w.gallery.map((g, gi) => `
          <button type="button" class="drawer-gallery-thumb ${gi === 0 ? "active" : ""}" data-gal-idx="${gi}">
            <img src="${g.src}?v=2" alt="${g.label}" loading="lazy" />
            <span>${g.label}</span>
          </button>
        `).join("");
        galStrip.querySelectorAll(".drawer-gallery-thumb").forEach((btn) => {
          btn.addEventListener("click", () => {
            const gItem = w.gallery[Number(btn.dataset.galIdx)];
            if (!gItem || !imgEl) return;
            currentDrawerImgSrc = `${gItem.src}?v=2`;
            currentDrawerImgLabel = `${w.code} · ${gItem.label}`;
            imgEl.src = currentDrawerImgSrc;
            imgEl.alt = gItem.label;
            galStrip.querySelectorAll(".drawer-gallery-thumb").forEach((b) => b.classList.toggle("active", b === btn));
            playSfx("switch");
          });
        });
      } else {
        galStrip.hidden = true;
        galStrip.innerHTML = "";
      }
    }

    // Live Prototype CTA in Topbar
    const liveBtn = document.getElementById("drawerLiveBtn");
    if (liveBtn) {
      if (w.liveUrl) {
        liveBtn.hidden = false;
        liveBtn.textContent = w.liveLabel || "体验在线交互 ↗";
        liveBtn.onclick = () => {
          playSfx("chime");
          if (w.liveUrl.startsWith("#")) {
            closeWorkDrawer();
            document.querySelector(w.liveUrl)?.scrollIntoView({ behavior: "smooth" });
            showToast(`✨ 已跳转至《${w.code}》关联交互体验区`);
          } else {
            window.open(w.liveUrl, "_blank", "noopener");
          }
        };
      } else {
        liveBtn.hidden = true;
        liveBtn.onclick = null;
      }
    }

    // Act I: Editorial Magazine KPI Strip
    const kpiGrid = document.getElementById("drawerKpiGrid");
    const metrics = w.metrics || [
      { value: `${(w.highlights || []).length} 项`, label: "核心亮点验收指标" },
      { value: `${(w.deliverables || []).length} 类`, label: "标准化可编辑交付物" },
      { value: w.code || "DESIGN", label: "端到端完整案例建档" }
    ];
    if (kpiGrid) {
      kpiGrid.innerHTML = metrics.map((m) => `
        <div class="case-kpi-col">
          <strong class="case-kpi-num">${m.value}</strong>
          <span class="case-kpi-desc">${m.label}</span>
        </div>
      `).join("");
    }

    // Act II: Narrative, Swiss Process, Behance Visual Reel, Color Wall, Impact & Deliverables
    document.getElementById("drawerProblem").textContent = w.problem || "";
    document.getElementById("drawerSolution").textContent = w.solution || "";

    const flowEl = document.getElementById("drawerProcessFlow");
    const steps = w.process || [
      { step: "01", title: "痛点洞察", desc: "拆解场景盲区与目标受众使用路径。" },
      { step: "02", title: "结构重塑", desc: "确立信息优先级与核心视觉锚点。" },
      { step: "03", title: "细节打磨", desc: "校准字体对比度、动效阻尼与系统规范。" },
      { step: "04", title: "走查交付", desc: "输出可编辑源文件与研发/印刷落地规范。" }
    ];
    if (flowEl) {
      flowEl.innerHTML = steps.map((st) => `
        <div class="case-swiss-cell">
          <span class="case-swiss-num">${st.step}</span>
          <strong>${st.title}</strong>
          <p>${st.desc}</p>
        </div>
      `).join("");
    }

    const reelEl = document.getElementById("caseVisualReel");
    if (reelEl) {
      const plates = (Array.isArray(w.gallery) && w.gallery.length > 0)
        ? w.gallery
        : [{ src: w.cover, label: `${w.code} · 高清主视觉展板` }];
      reelEl.innerHTML = plates.map((pl, pi) => `
        <figure class="case-reel-plate" data-reel-src="${pl.src}?v=2" data-reel-label="${w.code} · ${pl.label}">
          <img src="${pl.src}?v=2" alt="${pl.label}" loading="lazy" />
          <figcaption class="case-reel-cap">
            <span>${pl.label}</span>
            <span>PLATE ${String(pi + 1).padStart(2, "0")} · CLICK TO ZOOM ↗</span>
          </figcaption>
        </figure>
      `).join("");
      reelEl.querySelectorAll(".case-reel-plate").forEach((fig) => {
        fig.addEventListener("click", () => openLightbox(fig.dataset.reelSrc, fig.dataset.reelLabel));
      });
    }

    const palEl = document.getElementById("drawerPaletteStrip");
    const palRoles = ["Deep Canvas", "Primary Brand", "Surface Glow", "Highlight Spark"];
    if (palEl) {
      palEl.innerHTML = pal.map((hex, pi) => `
        <button type="button" class="case-color-slab" data-copy-hex="${hex}" title="点击复制色值 ${hex}">
          <span class="case-color-chip" style="background:${hex};"></span>
          <span class="case-color-meta">
            <strong>${hex}</strong>
            <span>${palRoles[pi % palRoles.length]}</span>
          </span>
        </button>
      `).join("");
    }

    document.getElementById("drawerHighlights").innerHTML = (w.highlights || []).map((x, hi) => `
      <div class="case-impact-row">
        <span class="case-impact-idx">${String(hi + 1).padStart(2, "0")}</span>
        <p>${x}</p>
      </div>
    `).join("");

    document.getElementById("drawerDeliverables").innerHTML = (w.deliverables || []).map((x) => `
      <span class="case-deliv-pill"><em>${detectFileBadge(x)}</em>${x}</span>
    `).join("");

    // Act III: Next Case Full-Width Preview Curtain & Prev Link
    const prevWork = works[(idx - 1 + total) % total];
    const nextWork = works[(idx + 1) % total];
    const prevBtn = document.getElementById("drawerPrevWorkBtn");
    if (prevBtn && prevWork) {
      prevBtn.textContent = `← 上一作品：${prevWork.code} · ${prevWork.title.split(" ")[0]}`;
    }
    if (nextWork) {
      const nextBg = document.getElementById("nextCurtainBg");
      const nextCode = document.getElementById("nextCurtainCode");
      const nextTitle = document.getElementById("nextCurtainTitle");
      const nextSub = document.getElementById("nextCurtainSub");
      if (nextBg) nextBg.src = `${nextWork.cover}?v=2`;
      if (nextCode) nextCode.textContent = `NEXT CASE · ${nextWork.code} · ${nextWork.catLabel}`;
      if (nextTitle) nextTitle.textContent = nextWork.title;
      if (nextSub) nextSub.textContent = nextWork.subtitle;
    }

    d.hidden = false;
    d.setAttribute("aria-hidden", "false");
    document.documentElement.style.overflowY = "hidden";
    const scrollBody = document.getElementById("caseScrollBody");
    if (scrollBody) scrollBody.scrollTop = 0;
    document.querySelectorAll("#caseTocNav .case-toc-item").forEach((b, i) => b.classList.toggle("is-active", i === 0));
    syncFloatBarVisibility();
  }

  function openLightbox(src, label) {
    const lb = document.getElementById("imgLightbox");
    const img = document.getElementById("lightboxImg");
    const cap = document.getElementById("lightboxCaption");
    if (!lb || !img) return;
    img.src = src; img.alt = label || "";
    if (cap) cap.textContent = label || "";
    lb.hidden = false;
    lb.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    const lb = document.getElementById("imgLightbox");
    if (!lb) return;
    lb.hidden = true;
    lb.setAttribute("aria-hidden", "true");
  }

  function stepDrawerWork(delta) {
    const idx = DATA.featuredWorks.findIndex((w) => w.id === currentDrawerWork?.id);
    const next = (Math.max(0, idx) + delta + DATA.featuredWorks.length) % DATA.featuredWorks.length;
    openWorkDrawer(DATA.featuredWorks[next]);
  }

  function closeWorkDrawer() {
    const d = document.getElementById("workDrawer");
    if (!d) return;
    d.hidden = true;
    d.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflowY = "";
    syncFloatBarVisibility();
  }

  // 7. Workflows, Services, Experiences & ECharts
  function initSectionsAndCharts() {
    const wfWrap = document.getElementById("stickyStackList");
    if (wfWrap) {
      wfWrap.innerHTML = DATA.stickyWorkflows.map((wf, idx) => `
        <article class="sticky-card" style="--idx:${idx};">
          <div class="sticky-left">
            <div class="sticky-head-meta">
              <span class="sticky-num">${wf.num}</span>
              <span class="mono-badge">${wf.badge}</span>
            </div>
            <h3 class="sticky-title">${wf.title}</h3>
            <p class="sticky-sub">${wf.subtitle}</p>
            <ul class="sticky-bullets">${wf.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
          </div>
          <div class="sticky-visual-trio">
            ${wf.images.map((im) => `<div class="sticky-img-tile" data-zoom-src="${im.src}?v=2" data-zoom-label="${im.label}" title="点击全屏预览：${im.label}"><img src="${im.src}?v=2" alt="${im.label}" /><span class="sticky-tile-label">${im.label}</span></div>`).join("")}
          </div>
        </article>
      `).join("");
      wfWrap.querySelectorAll(".sticky-img-tile").forEach((tile) => {
        tile.addEventListener("click", () => openLightbox(tile.dataset.zoomSrc, tile.dataset.zoomLabel));
      });

      // Apple-style Sticky Stack Depth Layering (CSS vars drive child .sticky-left/.sticky-visual-trio only)
      const stickyCards = Array.from(wfWrap.querySelectorAll(".sticky-card"));
      if (stickyCards.length > 1) {
        const updateStickyDepth = () => {
          if (window.innerWidth <= 900) {
            stickyCards.forEach((c) => { c.style.setProperty("--stack-scale", "1"); c.style.setProperty("--stack-opacity", "1"); });
            return;
          }
          for (let i = 0; i < stickyCards.length - 1; i++) {
            const cur = stickyCards[i];
            const nxt = stickyCards[i + 1];
            const cr = cur.getBoundingClientRect();
            const nr = nxt.getBoundingClientRect();
            const overlap = Math.max(0, Math.min(1, (cr.bottom - nr.top) / Math.max(120, cr.height)));
            cur.style.setProperty("--stack-scale", (1 - overlap * 0.045).toFixed(3));
            cur.style.setProperty("--stack-opacity", (1 - overlap * 0.28).toFixed(3));
          }
          stickyCards[stickyCards.length - 1].style.setProperty("--stack-scale", "1");
          stickyCards[stickyCards.length - 1].style.setProperty("--stack-opacity", "1");
        };
        window.addEventListener("scroll", updateStickyDepth, { passive: true });
        updateStickyDepth();
      }
    }

    const sGrid = document.getElementById("servicesGrid");
    if (sGrid) {
      sGrid.innerHTML = DATA.services.map((s) => `
        <article class="pillar-card">
          <h3 class="pillar-title">${s.title}</h3>
          <p class="pillar-desc">${s.desc}</p>
          <ul class="pillar-items">${s.items.map((it) => `<li>${it}</li>`).join("")}</ul>
          <div class="pillar-foot">
            <button type="button" class="pillar-inquire-btn" data-svc="${s.title}">一键预约此类 ↗</button>
          </div>
        </article>
      `).join("");
      sGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".pillar-inquire-btn");
        if (!btn) return;
        const topic = document.getElementById("inqTopic");
        if (topic) topic.value = `咨询 / 预约：${btn.dataset.svc}`;
        document.getElementById("sec-contact")?.scrollIntoView({ behavior: "smooth" });
        const panel = document.querySelector(".contact-form-panel");
        panel?.classList.add("is-highlighted");
        setTimeout(() => panel?.classList.remove("is-highlighted"), 1200);
      });
    }

    const expList = document.getElementById("expAccordionList");
    if (expList) {
      expList.innerHTML = DATA.experiences.map((ex, i) => `
        <div class="acc-item ${i === 0 ? "is-open" : ""}" data-exp-idx="${i}">
          <button type="button" class="acc-trigger" aria-expanded="${i === 0 ? "true" : "false"}">
            <span class="acc-code">${ex.code}</span>
            <span class="acc-cat">${ex.tag}</span>
            <span class="acc-title">${ex.title}</span>
            <span class="acc-meta">${ex.period}</span>
            <span class="acc-plus">+</span>
          </button>
          <div class="acc-panel"><div class="acc-panel-inner"><div class="acc-body">
            <p>${ex.detail}</p>
            <div class="acc-pills-row">${ex.chips.map((c) => `<span class="acc-chip">${c}</span>`).join("")}</div>
          </div></div></div>
        </div>
      `).join("");
      expList.addEventListener("click", (e) => {
        const tr = e.target.closest(".acc-trigger");
        if (!tr) return;
        const item = tr.closest(".acc-item");
        const open = item.classList.toggle("is-open");
        tr.setAttribute("aria-expanded", open ? "true" : "false");
      });

      // Awwwards Hover-Following Tilted Preview Card on Experience Rows
      const preview = document.getElementById("expHoverPreview");
      const prevImg = document.getElementById("expHoverImg");
      const prevCode = document.getElementById("expHoverCode");
      const prevMetric = document.getElementById("expHoverMetric");
      if (preview && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        let px = -400, py = -400, tx = -400, ty = -400, prevX = 0, rot = 0, showing = false;
        expList.addEventListener("pointermove", (e) => {
          if (window.innerWidth <= 1024) return;
          const row = e.target.closest(".acc-item");
          if (!row) { showing = false; preview.classList.remove("is-visible"); return; }
          const ex = DATA.experiences[Number(row.dataset.expIdx)];
          if (ex) {
            if (prevImg && ex.cover) prevImg.src = ex.cover + "?v=2";
            if (prevCode) prevCode.textContent = ex.code;
            if (prevMetric) prevMetric.textContent = ex.metric || ex.period;
          }
          tx = Math.min(window.innerWidth - 252, e.clientX + 24);
          ty = Math.max(80, Math.min(window.innerHeight - 190, e.clientY - 82));
          rot = Math.max(-8, Math.min(8, (e.clientX - prevX) * 0.35));
          prevX = e.clientX;
          if (!showing) { px = tx; py = ty; showing = true; preview.classList.add("is-visible"); }
        }, { passive: true });
        expList.addEventListener("pointerleave", () => { showing = false; preview.classList.remove("is-visible"); });
        (function followLoop() {
          if (showing) {
            px += (tx - px) * 0.16; py += (ty - py) * 0.16; rot *= 0.88;
            preview.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(1)`;
          }
          requestAnimationFrame(followLoop);
        })();
      }
    }

    const cloud = document.getElementById("toolStackCloud");
    if (cloud) cloud.innerHTML = DATA.toolStack.map((t) => `<span class="tool-pill">${t}</span>`).join("");

    if (typeof echarts !== "undefined") {
      radarChartInstance = echarts.init(document.getElementById("radarChart"));
      radarChartInstance.setOption({
        radar: {
          radius: "64%",
          indicator: DATA.radar.indicators,
          splitLine: { lineStyle: { color: "rgba(23, 23, 23, 0.08)" } },
          axisLine: { lineStyle: { color: "rgba(23, 23, 23, 0.08)" } },
          splitArea: { areaStyle: { color: ["transparent", "rgba(23, 23, 23, 0.015)"] } },
          axisName: { color: "#525252", fontSize: 12, fontWeight: 500, fontFamily: "Outfit, Noto Sans SC, sans-serif" }
        },
        series: [{
          type: "radar",
          data: [{
            value: DATA.radar.values,
            areaStyle: { color: "rgba(37, 99, 235, 0.26)" },
            lineStyle: { color: "#2563eb", width: 2.5 },
            itemStyle: { color: "#2563eb" }
          }]
        }]
      });

      const colors = ["#2563eb", "#f59e0b", "#10b981", "#818cf8"];
      donutChartInstance = echarts.init(document.getElementById("donutChart"));
      donutChartInstance.setOption({
        color: colors,
        series: [{ type: "pie", radius: ["48%", "78%"], label: { show: false }, data: DATA.donutData }]
      });
      document.getElementById("donutLegendList").innerHTML = DATA.donutData.map((d, i) => `
        <div class="donut-legend-row">
          <span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${colors[i]};margin-right:7px;"></i>${d.name}</span>
          <strong>${d.value} 项</strong>
        </div>
      `).join("");
      window.addEventListener("resize", () => { radarChartInstance?.resize(); donutChartInstance?.resize(); });
    }
  }

  // 8. Quick Q&A Studio + Command Palette + Form Quick Tags
  const QA_ANSWERS = {
    intern: "我目前为视觉传达与数字媒体交互专业大三在读（GPA 3.91/4.0，专业前 5%），已有一段暑期互联网体验设计实训经历。2027 年 6 月起可连续全职实习 4-6 个月，期待加入体验设计、品牌创意或数字营销设计团队。",
    skills: "核心界面与系统规范使用 Figma Variables + Rive 状态机；三维海报与包装渲染使用 Blender Cycles + C4D；平面与印前落地使用 Illustrator + Photoshop + Lightroom。",
    process: "商业合作固定三步：① 48 小时内提供情绪板与初步构图方向；② 定稿后开启 2 轮结构化反馈迭代；③ 交付全套可编辑 AI / Figma / Blender 源文件及专色印前标注。",
    contact: "微信号：zhixia_design_demo ｜ 作品集 PDF 获取邮箱：hello@zhixia-studio.example。加好友备注【实习面试】或【约稿合作】可 2 小时内回复。"
  };

  function syncFloatBarVisibility() {
    const bar = document.getElementById("quickFloatBar");
    if (!bar) return;
    const anyOpen = ["workDrawer", "qaModalBackdrop", "cmdPaletteBackdrop"].some((id) => {
      const el = document.getElementById(id);
      return el && !el.hidden;
    });
    bar.classList.toggle("is-hidden", anyOpen);
  }

  function bindGlobalModalsAndEvents() {
    const qaBack = document.getElementById("qaModalBackdrop");
    const qaAns = document.getElementById("qaAnswerBox");
    const openQa = () => { if (qaBack) { qaBack.hidden = false; qaBack.setAttribute("aria-hidden", "false"); syncFloatBarVisibility(); } };
    const closeQa = () => { if (qaBack) { qaBack.hidden = true; qaBack.setAttribute("aria-hidden", "true"); syncFloatBarVisibility(); } };
    if (qaAns) qaAns.textContent = QA_ANSWERS.intern;
    document.getElementById("qaChips")?.addEventListener("click", (e) => {
      const ch = e.target.closest(".qa-chip");
      if (!ch) return;
      document.querySelectorAll(".qa-chip").forEach((c) => c.classList.toggle("active", c === ch));
      if (qaAns) qaAns.textContent = QA_ANSWERS[ch.dataset.qa] || "";
    });
    document.getElementById("navQaTriggerBtn")?.addEventListener("click", openQa);
    document.getElementById("openQaStudioBtn")?.addEventListener("click", openQa);
    document.getElementById("floatQaBtn")?.addEventListener("click", openQa);
    document.getElementById("qaOverlay")?.addEventListener("click", closeQa);
    document.getElementById("qaCloseBtn")?.addEventListener("click", closeQa);

    const cmdBack = document.getElementById("cmdPaletteBackdrop");
    const cmdInp = document.getElementById("cmdSearchInput");
    const cmdList = document.getElementById("cmdResultsList");
    const openCmd = () => { if (cmdBack) { cmdBack.hidden = false; cmdBack.setAttribute("aria-hidden", "false"); renderCmd(""); syncFloatBarVisibility(); setTimeout(() => cmdInp?.focus(), 20); } };
    const closeCmd = () => { if (cmdBack) { cmdBack.hidden = true; cmdBack.setAttribute("aria-hidden", "true"); syncFloatBarVisibility(); } };

    function renderCmd(q) {
      if (!cmdList) return;
      const items = [
        { title: "前往实时调色对比实验室", sub: "Interactive Before/After Grading", run: () => document.getElementById("sec-lab")?.scrollIntoView({ behavior: "smooth" }) },
        { title: "前往字体试衣间与灵感涂鸦板", sub: "Font In Logo · Interactive Doodle", run: () => document.getElementById("fontStudioCard")?.scrollIntoView({ behavior: "smooth", block: "center" }) },
        { title: "打开 HR / 甲方互动快问快答台", sub: "实习到岗、约稿流程与 PDF", run: openQa },
        ...DATA.featuredWorks.map((w) => ({ title: `${w.code} · ${w.title}`, sub: w.catLabel, run: () => openWorkDrawer(w) }))
      ].filter((x) => !q || (x.title + x.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 10);
      cmdList.innerHTML = items.map((it, idx) => `<button type="button" class="cmd-item" data-idx="${idx}"><strong>${it.title}</strong><span style="color:#9ca3af;font-size:12px;">${it.sub}</span></button>`).join("");
      cmdList.querySelectorAll(".cmd-item").forEach((btn) => btn.addEventListener("click", () => { closeCmd(); items[Number(btn.dataset.idx)]?.run(); }));
    }
    cmdInp?.addEventListener("input", () => renderCmd(cmdInp.value));
    document.getElementById("cmdPaletteTrigger")?.addEventListener("click", openCmd);
    document.getElementById("floatCmdBtn")?.addEventListener("click", openCmd);
    document.getElementById("cmdOverlay")?.addEventListener("click", closeCmd);
    document.getElementById("cmdCloseBtn")?.addEventListener("click", closeCmd);

    document.getElementById("drawerCloseBtn")?.addEventListener("click", closeWorkDrawer);
    document.getElementById("drawerOverlay")?.addEventListener("click", closeWorkDrawer);
    document.getElementById("drawerPrevWorkBtn")?.addEventListener("click", () => stepDrawerWork(-1));
    document.getElementById("drawerNextWorkBtn")?.addEventListener("click", () => stepDrawerWork(1));
    document.getElementById("drawerMainImgBox")?.addEventListener("click", () => {
      if (currentDrawerWork) openLightbox(currentDrawerImgSrc || `${currentDrawerWork.cover}?v=2`, currentDrawerImgLabel || `${currentDrawerWork.code} · ${currentDrawerWork.title}`);
    });
    document.getElementById("drawerPaletteStrip")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-hex]");
      if (!btn) return;
      const hex = btn.dataset.copyHex;
      copyText(hex, `已复制色板色值 ${hex}`, btn);
    });
    document.getElementById("lightboxCloseBtn")?.addEventListener("click", closeLightbox);
    document.getElementById("imgLightbox")?.addEventListener("click", (e) => {
      if (e.target.id === "imgLightbox" || e.target.id === "lightboxCloseBtn") closeLightbox();
    });
    document.getElementById("drawerInquireBtn")?.addEventListener("click", (e) => {
      copyText(DATA.profile.wechat, `已复制《${currentDrawerWork?.title}》咨询话术与微信：${DATA.profile.wechat}`, e.currentTarget);
    });

    ["copyContactHeaderBtn", "heroCopyWechatBtn", "copyWechatContactBtn", "floatWechatBtn"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", (e) => {
        copyText(DATA.profile.wechat, `已复制微信号：${DATA.profile.wechat}`, e.currentTarget);
      });
    });

    document.getElementById("inqQuickTags")?.addEventListener("click", (e) => {
      const chip = e.target.closest(".inq-tag-chip");
      const inp = document.getElementById("inqDeliverable");
      if (!chip || !inp) return;
      const tag = chip.dataset.tag;
      const active = chip.classList.toggle("is-active");
      const arr = inp.value.split("·").map((s) => s.trim()).filter(Boolean);
      if (active && !arr.includes(tag)) arr.push(tag);
      else if (!active) { const i = arr.indexOf(tag); if (i >= 0) arr.splice(i, 1); }
      inp.value = arr.join(" · ");
    });

    document.getElementById("generateInquiryBtn")?.addEventListener("click", (e) => {
      const c = document.getElementById("inqCategory")?.value || "";
      const t = document.getElementById("inqTopic")?.value.trim() || "合作/面试邀约";
      const d = document.getElementById("inqDeliverable")?.value.trim() || "作品集 PDF / 初版方案";
      copyText(`你好林知夏，我在作品集看到了相关案例：\n1. 类型：${c}\n2. 说明：${t}\n3. 期望：${d}`, `已复制沟通卡片，微信 ${DATA.profile.wechat}`, e.currentTarget);
    });

    function toggleSfx() {
      sfxEnabled = !sfxEnabled;
      const headerBtn = document.getElementById("soundToggleBtn");
      const dockBtn = document.getElementById("floatSoundBtn");
      if (headerBtn) {
        headerBtn.classList.toggle("is-on", sfxEnabled);
        headerBtn.setAttribute("aria-pressed", sfxEnabled ? "true" : "false");
        headerBtn.textContent = sfxEnabled ? "🔊" : "🔇";
      }
      if (dockBtn) {
        dockBtn.classList.toggle("is-on", sfxEnabled);
        dockBtn.setAttribute("aria-pressed", sfxEnabled ? "true" : "false");
        const icon = dockBtn.querySelector(".dock-icon");
        if (icon) icon.textContent = sfxEnabled ? "🔊" : "🔇";
      }
      if (sfxEnabled) {
        playSfx("chime");
        showToast("🔊 已开启影棚物理微声效（快门 / 3D 拨盘 / 翻转）");
      } else {
        showToast("🔇 已切换为静音模式");
      }
    }

    document.getElementById("soundToggleBtn")?.addEventListener("click", toggleSfx);
    document.getElementById("floatSoundBtn")?.addEventListener("click", toggleSfx);

    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      document.documentElement.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
    });

    const mobBtn = document.getElementById("mobileMenuBtn");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    mobBtn?.addEventListener("click", () => { if (mobDrawer) mobDrawer.hidden = !mobDrawer.hidden; });
    mobDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { mobDrawer.hidden = true; }));
    document.getElementById("mobileCmdBtn")?.addEventListener("click", () => { if (mobDrawer) mobDrawer.hidden = true; openCmd(); });
    document.getElementById("mobileQaBtn")?.addEventListener("click", () => { if (mobDrawer) mobDrawer.hidden = true; openQa(); });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
      if (e.key === "Escape") { closeLightbox(); closeCmd(); closeQa(); closeWorkDrawer(); }
      const d = document.getElementById("workDrawer");
      if (d && !d.hidden) {
        if (e.key === "ArrowLeft") stepDrawerWork(-1);
        if (e.key === "ArrowRight") stepDrawerWork(1);
      }
    });
  }

  // 9. macOS Gaussian Magnification Floating Dock (Recent Design 01:25)
  function initMacosDock() {
    const dock = document.getElementById("quickFloatBar");
    if (!dock) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return;

    const items = Array.from(dock.querySelectorAll(".dock-item"));
    if (!items.length) return;
    const curScales = items.map(() => 1);
    const targetScales = items.map(() => 1);
    let rafId = 0;

    function animateDock() {
      let moving = false;
      for (let i = 0; i < items.length; i++) {
        curScales[i] += (targetScales[i] - curScales[i]) * 0.22;
        if (Math.abs(targetScales[i] - curScales[i]) > 0.002) moving = true;
        else curScales[i] = targetScales[i];
        const s = curScales[i];
        const liftY = -(s - 1) * 24;
        const padX = (s - 1) * 9;
        items[i].style.transform = `translateY(${liftY.toFixed(1)}px) scale(${s.toFixed(3)})`;
        items[i].style.marginLeft = `${padX.toFixed(1)}px`;
        items[i].style.marginRight = `${padX.toFixed(1)}px`;
      }
      if (moving) {
        rafId = requestAnimationFrame(animateDock);
      } else {
        rafId = 0;
      }
    }

    function ensureLoop() {
      if (!rafId) rafId = requestAnimationFrame(animateDock);
    }

    dock.addEventListener("pointermove", (e) => {
      const mx = e.clientX;
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const d = Math.abs(mx - cx);
        targetScales[i] = 1 + 0.44 * Math.exp(-(d * d) / (2 * 56 * 56));
      });
      ensureLoop();
    });

    dock.addEventListener("pointerleave", () => {
      for (let i = 0; i < targetScales.length; i++) targetScales[i] = 1;
      ensureLoop();
    });
  }

  // 10. Font In Logo Type Specimen + Recent Design Interactive Doodle Pad
  function initTypeAndDoodlePlayground() {
    // A. Font Studio
    const fontInput = document.getElementById("fontStudioInput");
    const previewStage = document.getElementById("fontPreviewStage");
    const previewWord = document.getElementById("fontPreviewWord");
    const specimenMeta = document.getElementById("fontSpecimenMeta");
    const stylePills = document.getElementById("fontStylePills");
    const trackSlider = document.getElementById("fontTrackSlider");
    const trackVal = document.getElementById("fontTrackVal");
    const scaleSlider = document.getElementById("fontScaleSlider");
    const scaleVal = document.getElementById("fontScaleVal");
    const copyFontBtn = document.getElementById("fontStudioCopyBtn");
    const quickWordBtns = Array.from(document.querySelectorAll(".font-quick-word"));

    const FONT_SPECIMENS = {
      kinetic: {
        meta: "Kanit · 900 Black Italic · 运动速度感主视觉",
        css: `font-family: "Kanit", "Noto Sans SC", sans-serif; font-weight: 900; font-style: italic; text-transform: uppercase;`
      },
      luxe: {
        meta: "Playfair Display · 700 Italic · 高定奢品画报风 (Vogue / Dior)",
        css: `font-family: "Playfair Display", Georgia, serif; font-weight: 700; font-style: italic; color: #FDE68A;`
      },
      avant: {
        meta: "Syne · 800 ExtraBold · 先锋潮牌与 Awwwards 展陈字效",
        css: `font-family: "Syne", "Noto Sans SC", sans-serif; font-weight: 800; text-transform: uppercase;`
      },
      swiss: {
        meta: "JetBrains Mono · 700 Bold · 瑞士网格工业蓝图风",
        css: `font-family: "JetBrains Mono", monospace; font-weight: 700; text-transform: uppercase;`
      }
    };

    let activeFontStyle = "kinetic";

    function syncFontWord(raw) {
      if (!previewWord) return;
      const clean = (raw || "").trim() || "ZHIXIA STUDIO";
      previewWord.textContent = clean;
    }

    function syncFontSliders() {
      if (!previewStage) return;
      const tr = Number(trackSlider?.value || "0.02");
      const sc = Number(scaleSlider?.value || "1");
      previewStage.style.setProperty("--fs-track", `${tr.toFixed(2)}em`);
      previewStage.style.setProperty("--fs-scale", sc.toFixed(2));
      if (trackVal) trackVal.textContent = `${tr >= 0 ? "+" : ""}${tr.toFixed(2)}em`;
      if (scaleVal) scaleVal.textContent = `${sc.toFixed(2)}x`;
    }

    fontInput?.addEventListener("input", () => {
      syncFontWord(fontInput.value);
      quickWordBtns.forEach((b) => b.classList.toggle("active", b.dataset.word === fontInput.value.trim()));
    });

    quickWordBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = btn.dataset.word || "ZHIXIA STUDIO";
        if (fontInput) fontInput.value = w;
        syncFontWord(w);
        quickWordBtns.forEach((b) => b.classList.toggle("active", b === btn));
        playSfx("tick");
      });
    });

    stylePills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".font-style-pill");
      if (!btn) return;
      activeFontStyle = btn.dataset.style || "kinetic";
      stylePills.querySelectorAll(".font-style-pill").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (previewStage) previewStage.setAttribute("data-font-style", activeFontStyle);
      if (specimenMeta) specimenMeta.textContent = FONT_SPECIMENS[activeFontStyle]?.meta || "";
      playSfx("switch");
    });

    trackSlider?.addEventListener("input", syncFontSliders);
    scaleSlider?.addEventListener("input", syncFontSliders);
    syncFontSliders();

    copyFontBtn?.addEventListener("click", (e) => {
      const tr = Number(trackSlider?.value || "0.02").toFixed(2);
      const spec = FONT_SPECIMENS[activeFontStyle] || FONT_SPECIMENS.kinetic;
      const snippet = `${spec.css} letter-spacing: ${tr}em;`;
      copyText(snippet, `🔤 已复制 ${activeFontStyle.toUpperCase()} 海报字体 CSS 样式`, e.currentTarget);
    });

    // B. Interactive Doodle Pad
    const canvas = document.getElementById("doodleCanvas");
    const wrap = document.getElementById("doodleCanvasWrap");
    const hintEl = document.getElementById("doodleHint");
    const undoBtn = document.getElementById("doodleUndoBtn");
    const clearBtn = document.getElementById("doodleClearBtn");
    const saveBtn = document.getElementById("doodleSaveBtn");
    const glowBtn = document.getElementById("doodleGlowToggle");
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let brushColor = "#2563EB";
    let brushSize = 7;
    let brushGlow = true;
    let strokes = [];
    let currentStroke = null;
    let isDrawing = false;

    function renderAllStrokes(targetCtx, w, h, withBg = false) {
      targetCtx.save();
      if (withBg) {
        targetCtx.fillStyle = "#090b11";
        targetCtx.fillRect(0, 0, w, h);
      } else {
        targetCtx.clearRect(0, 0, w, h);
      }
      targetCtx.lineCap = "round";
      targetCtx.lineJoin = "round";
      strokes.forEach((st) => {
        if (!st.points.length) return;
        targetCtx.strokeStyle = st.color;
        targetCtx.lineWidth = st.size;
        targetCtx.shadowColor = st.glow ? st.color : "transparent";
        targetCtx.shadowBlur = st.glow ? st.size * 2.1 : 0;
        targetCtx.beginPath();
        const pts = st.points;
        if (pts.length === 1) {
          targetCtx.arc(pts[0].x * w, pts[0].y * h, st.size * 0.5, 0, Math.PI * 2);
          targetCtx.fillStyle = st.color;
          targetCtx.fill();
          return;
        }
        targetCtx.moveTo(pts[0].x * w, pts[0].y * h);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = ((pts[i].x + pts[i + 1].x) * 0.5) * w;
          const my = ((pts[i].y + pts[i + 1].y) * 0.5) * h;
          targetCtx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, mx, my);
        }
        const last = pts[pts.length - 1];
        targetCtx.lineTo(last.x * w, last.y * h);
        targetCtx.stroke();
      });
      targetCtx.restore();
    }

    function resizeDoodle() {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderAllStrokes(ctx, rect.width, rect.height, false);
    }

    function getNormPt(e) {
      const rect = wrap.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)))
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDrawing = true;
      canvas.setPointerCapture?.(e.pointerId);
      currentStroke = { color: brushColor, size: brushSize, glow: brushGlow, points: [getNormPt(e)] };
      strokes.push(currentStroke);
      if (hintEl) hintEl.classList.add("is-hidden");
      const rect = wrap.getBoundingClientRect();
      renderAllStrokes(ctx, rect.width, rect.height, false);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || !currentStroke) return;
      currentStroke.points.push(getNormPt(e));
      const rect = wrap.getBoundingClientRect();
      renderAllStrokes(ctx, rect.width, rect.height, false);
    });

    const endStroke = () => {
      isDrawing = false;
      currentStroke = null;
    };
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    document.querySelectorAll(".doodle-swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        brushColor = btn.dataset.color || "#2563EB";
        document.querySelectorAll(".doodle-swatch-btn").forEach((b) => b.classList.toggle("active", b === btn));
        playSfx("tick");
      });
    });

    document.querySelectorAll(".doodle-size-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        brushSize = Number(btn.dataset.size || "7");
        document.querySelectorAll(".doodle-size-btn").forEach((b) => b.classList.toggle("active", b === btn));
        playSfx("tick");
      });
    });

    glowBtn?.addEventListener("click", () => {
      brushGlow = !brushGlow;
      glowBtn.classList.toggle("is-active", brushGlow);
      glowBtn.setAttribute("aria-pressed", brushGlow ? "true" : "false");
      playSfx("switch");
    });

    undoBtn?.addEventListener("click", () => {
      if (!strokes.length) return;
      strokes.pop();
      if (!strokes.length && hintEl) hintEl.classList.remove("is-hidden");
      const rect = wrap.getBoundingClientRect();
      renderAllStrokes(ctx, rect.width, rect.height, false);
      playSfx("tick");
    });

    clearBtn?.addEventListener("click", () => {
      strokes = [];
      if (hintEl) hintEl.classList.remove("is-hidden");
      const rect = wrap.getBoundingClientRect();
      renderAllStrokes(ctx, rect.width, rect.height, false);
      playSfx("switch");
    });

    saveBtn?.addEventListener("click", (e) => {
      const rect = wrap.getBoundingClientRect();
      const out = document.createElement("canvas");
      const scale = 2;
      out.width = Math.max(400, Math.round(rect.width * scale));
      out.height = Math.max(260, Math.round(rect.height * scale));
      const octx = out.getContext("2d");
      if (octx) {
        octx.setTransform(scale, 0, 0, scale, 0, 0);
        renderAllStrokes(octx, rect.width, rect.height, true);
        const link = document.createElement("a");
        link.download = "zhixia-doodle-sketch.png";
        link.href = out.toDataURL("image/png");
        link.click();
      }
      const r = e.currentTarget.getBoundingClientRect();
      emitSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 18, "#F59E0B");
      playSfx("chime");
      morphButtonFeedback(e.currentTarget);
      showToast("🎨 已导出高清灵感手绘草图 PNG！");
    });

    resizeDoodle();
    window.addEventListener("resize", resizeDoodle);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initFxSparks();
    initCustomCursor();
    initHeroWebglFluid();
    initHero3dParticles();
    initHeroParallaxAndMetrics();
    initMarqueeAndScroll();
    initInteractiveProps();
    initDesignGradingLab();
    initLanyardPhysics();
    initTypeAndDoodlePlayground();
    initWorksGallery();
    initSectionsAndCharts();
    initKineticHeadingsAndStagger();
    initTiltAndSpotlight();
    initMacosDock();
    bindGlobalModalsAndEvents();
  });
})();
