/**
 * Photography Section — Full-Frame (No-Crop) + WebGL 2 Liquid Glass Optical Magnifier Loupe
 * - 写真を切り抜きゼロ（contain）で全体表示 + 余白は暗めの Ambient Blur
 * - Liquid Glass レンズが実用的な光学拡大鏡（1.0×〜4.0×、初期2.0×）として機能
 * - ドラッグで自由移動、レンズ上ホイールまたは右ダイヤルで拡大率・屈折・色収差を調整可能
 */
(() => {
  const SLIDES = [
    { src: 'images/photo1.jpg', title: 'Moment 1' },
    { src: 'images/photo2.jpg', title: 'Moment 2' },
    { src: 'images/photo3.jpg', title: 'Moment 3' },
  ];

  const state = {
    zoom: 2.0,        // 拡大率 1.0×〜4.0×
    refraction: 100,  // フチの光学屈折 0%〜145%
    dispersion: 63,   // 色収差 0%〜250%
    highlight: 100,   // フチの極細光沢
    playing: true,
    loupeEnabled: true,
    lensX: 0.44,
    lensY: 0.5,
    lensW: 250,
    lensH: 250,
    lensR: 34,
  };

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  const VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

  const FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uSizeA;
uniform vec2 uSizeB;
uniform float uBlend;

uniform vec2 uResolution;
uniform vec2 uCssRes;
uniform float uDpr;

uniform vec4 uLens;      // (centerX, centerY, halfW, halfH) in CSS px
uniform float uRadius;
uniform float uZoom;     // Magnification factor (1.0 - 4.0)
uniform float uRefraction;
uniform float uDispersion;
uniform float uHighlight;

vec3 sampleContainSlide(sampler2D tex, vec2 uv, vec2 imgSize) {
  float sAspect = uCssRes.x / max(uCssRes.y, 1.0);
  float iAspect = imgSize.x / max(imgSize.y, 1.0);

  vec2 c = uv;
  if (sAspect > iAspect) {
    float scale = sAspect / iAspect;
    c.x = (c.x - 0.5) * scale + 0.5;
  } else {
    float scale = iAspect / sAspect;
    c.y = (c.y - 0.5) * scale + 0.5;
  }

  if (c.x >= 0.0 && c.x <= 1.0 && c.y >= 0.0 && c.y <= 1.0) {
    return texture(tex, vec2(clamp(c.x, 0.001, 0.999), clamp(1.0 - c.y, 0.001, 0.999))).rgb;
  }

  // 余白部分：同じ写真の暗め Ambient Blur
  vec2 bg = uv;
  if (sAspect > iAspect) {
    bg.y = (bg.y - 0.5) * (iAspect / sAspect) + 0.5;
  } else {
    bg.x = (bg.x - 0.5) * (sAspect / iAspect) + 0.5;
  }
  vec2 bgUv = vec2(clamp(bg.x, 0.02, 0.98), clamp(1.0 - bg.y, 0.02, 0.98));
  vec3 amb = vec3(0.0);
  const float GA = 2.39996323;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float r = sqrt((fi + 0.5) / 12.0) * 0.06;
    float th = fi * GA;
    amb += texture(tex, clamp(bgUv + vec2(cos(th), sin(th)) * r, 0.01, 0.99)).rgb;
  }
  amb /= 12.0;
  return amb * 0.28 + vec3(0.03, 0.035, 0.05);
}

vec3 sampleSlides(vec2 uv) {
  if (uBlend <= 0.001) return sampleContainSlide(uTexA, uv, uSizeA);
  if (uBlend >= 0.999) return sampleContainSlide(uTexB, uv, uSizeB);
  return mix(
    sampleContainSlide(uTexA, uv, uSizeA),
    sampleContainSlide(uTexB, uv, uSizeB),
    uBlend
  );
}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  float cr = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + cr;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - cr;
}

void main() {
  vec3 bg = sampleSlides(vUv);
  vec2 fragCss = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  vec2 localP = fragCss - uLens.xy;
  float d = sdRoundedBox(localP, uLens.zw, uRadius);

  if (uLens.z <= 0.5 || d > 1.5) {
    fragColor = vec4(bg, 1.0);
    return;
  }

  float eps = 1.0;
  float dx = sdRoundedBox(localP + vec2(eps, 0.0), uLens.zw, uRadius)
           - sdRoundedBox(localP - vec2(eps, 0.0), uLens.zw, uRadius);
  float dy = sdRoundedBox(localP + vec2(0.0, eps), uLens.zw, uRadius)
           - sdRoundedBox(localP - vec2(0.0, eps), uLens.zw, uRadius);
  vec2 nCss = normalize(vec2(dx, dy) + 1e-6);
  vec2 nUv = vec2(nCss.x, -nCss.y);

  // レンズ中心（画面UV空間: Y上向き）を基準にした光学拡大
  vec2 lensCenterUv = vec2(uLens.x / uCssRes.x, 1.0 - uLens.y / uCssRes.y);
  vec2 zoomedUv = lensCenterUv + (vUv - lensCenterUv) / max(uZoom, 1.0);

  // フチ（ベベル帯）の強い凸レンズ屈折 + RGB色収差（レンズサイズに比例してスケール）
  float edgeDepth = max(-d, 0.0);
  float bevelW = min(40.0, min(uLens.z, uLens.w) * 0.42);
  float t = clamp(edgeDepth / max(bevelW, 1.0), 0.0, 1.0);
  float invT = 1.0 - t;

  float bendScale = min(1.0, min(uLens.z, uLens.w) / 110.0);
  float bend = (pow(invT, 2.3) + pow(invT, 5.2) * 0.65) * (uRefraction * 52.0 * bendScale);
  vec2 refractUv = nUv * bend / uCssRes;

  float disp = uDispersion * 0.22;
  vec3 cR = sampleSlides(zoomedUv + refractUv * (1.0 + disp));
  vec3 cY = sampleSlides(zoomedUv + refractUv * (1.0 + disp * 0.5));
  vec3 cG = sampleSlides(zoomedUv + refractUv);
  vec3 cC = sampleSlides(zoomedUv + refractUv * (1.0 - disp * 0.5));
  vec3 cB = sampleSlides(zoomedUv + refractUv * (1.0 - disp));

  vec3 glass;
  glass.r = cR.r * 0.55 + cY.r * 0.45;
  glass.g = cY.g * 0.25 + cG.g * 0.50 + cC.g * 0.25;
  glass.b = cC.b * 0.45 + cB.b * 0.55;

  // レンズ内部のクリアな艶と極細コーナーハイライト
  glass = mix(glass, glass * 1.04 + vec3(0.012), invT * 0.45);

  float crispEdge = smoothstep(1.6, 0.0, edgeDepth);
  float innerRim = smoothstep(5.5, 0.8, edgeDepth) * smoothstep(0.0, 0.8, edgeDepth);
  float tl = pow(max(dot(nUv, normalize(vec2(-0.62,  0.78))), 0.0), 3.0);
  float br = pow(max(dot(nUv, normalize(vec2( 0.62, -0.78))), 0.0), 3.5) * 0.72;
  float spec = crispEdge * (0.16 + tl * 0.95 + br * 0.85) + innerRim * (tl * 0.25 + br * 0.18);
  glass += vec3(1.0) * spec * uHighlight;

  float mask = smoothstep(0.8, -0.6, d);
  fragColor = vec4(mix(bg, clamp(glass, 0.0, 1.0), mask), 1.0);
}
`;

  function init() {
    const stage = document.getElementById('photo-glass-stage');
    const canvas = document.getElementById('photo-glass-canvas');
    const captionEl = document.getElementById('lens-caption');
    const magReadoutEl = document.getElementById('lens-mag-readout');
    const indexEl = document.getElementById('lens-index');
    const capNumEl = document.getElementById('cap-num');
    const capNameEl = document.getElementById('cap-name');
    const prevBtn = document.getElementById('photo-prev-btn');
    const nextBtn = document.getElementById('photo-next-btn');
    const playBtn = document.getElementById('photo-play-btn');
    const loupeBtn = document.getElementById('photo-loupe-btn');
    const segBtns = Array.from(document.querySelectorAll('.prog-seg'));
    if (!stage || !canvas) return;

    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;
    const prog = createProgram(gl, VS, FS);
    if (!prog) return;

    function createPlaceholder(idx) {
      const c = document.createElement('canvas');
      c.width = 1000; c.height = 1000;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 1000, 1000);
      g.addColorStop(0, ['#1e293b', '#18181b', '#0f172a'][idx % 3]);
      g.addColorStop(1, '#0b0d12');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1000, 1000);
      return c;
    }

    const slideTextures = SLIDES.map((s, idx) => {
      const tex = gl.createTexture();
      const ph = createPlaceholder(idx);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ph);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const entry = { tex, w: ph.width, h: ph.height };

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        entry.w = img.naturalWidth;
        entry.h = img.naturalHeight;
      };
      img.src = s.src;
      return entry;
    });

    const vao = gl.createVertexArray();
    const loc = {
      uTexA: gl.getUniformLocation(prog, 'uTexA'),
      uTexB: gl.getUniformLocation(prog, 'uTexB'),
      uSizeA: gl.getUniformLocation(prog, 'uSizeA'),
      uSizeB: gl.getUniformLocation(prog, 'uSizeB'),
      uBlend: gl.getUniformLocation(prog, 'uBlend'),
      uResolution: gl.getUniformLocation(prog, 'uResolution'),
      uCssRes: gl.getUniformLocation(prog, 'uCssRes'),
      uDpr: gl.getUniformLocation(prog, 'uDpr'),
      uLens: gl.getUniformLocation(prog, 'uLens'),
      uRadius: gl.getUniformLocation(prog, 'uRadius'),
      uZoom: gl.getUniformLocation(prog, 'uZoom'),
      uRefraction: gl.getUniformLocation(prog, 'uRefraction'),
      uDispersion: gl.getUniformLocation(prog, 'uDispersion'),
      uHighlight: gl.getUniformLocation(prog, 'uHighlight'),
    };

    const CIRC = 2 * Math.PI * 19;
    const dialSyncers = {};

    stage.querySelectorAll('.lg-dial').forEach((dial) => {
      const key = dial.dataset.key;
      const min = Number(dial.dataset.min);
      const max = Number(dial.dataset.max);
      const step = Number(dial.dataset.step);
      const unit = dial.dataset.unit;
      const fg = dial.querySelector('.lg-ring-fg');
      const valEl = dial.querySelector('.lg-val');
      fg.setAttribute('stroke-dasharray', String(CIRC));

      function sync() {
        const v = state[key];
        fg.style.strokeDashoffset = String(CIRC * (1 - (v - min) / (max - min)));
        const formatted = step < 1 ? v.toFixed(1) : String(Math.round(v));
        valEl.textContent = formatted + unit;
        if (key === 'zoom' && magReadoutEl) {
          magReadoutEl.textContent = `${v.toFixed(1)}× MAG`;
        }
      }
      dialSyncers[key] = sync;
      sync();

      function apply(next) {
        const c = Math.max(min, Math.min(max, next));
        state[key] = Math.round(c / step) * step;
        sync();
      }

      let sy = 0;
      let sv = 0;
      dial.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        dial.setPointerCapture(e.pointerId);
        sy = e.clientY;
        sv = state[key];
      });
      dial.addEventListener('pointermove', (e) => {
        if (!dial.hasPointerCapture(e.pointerId)) return;
        apply(sv + ((sy - e.clientY) / 140) * (max - min));
      });
      dial.addEventListener('wheel', (e) => {
        e.preventDefault();
        const mult = step < 1 ? 1 : 5;
        apply(state[key] + (e.deltaY < 0 ? 1 : -1) * step * mult);
      }, { passive: false });
    });

    // レンズ上でのホイールでも拡大率を調整可能
    canvas.addEventListener('wheel', (e) => {
      const r = stage.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const cx = state.lensX * r.width;
      const cy = state.lensY * r.height;
      if (Math.abs(px - cx) <= state.lensW * 0.5 && Math.abs(py - cy) <= state.lensH * 0.5) {
        e.preventDefault();
        const next = Math.max(1.0, Math.min(4.0, state.zoom + (e.deltaY < 0 ? 0.2 : -0.2)));
        state.zoom = Math.round(next * 10) / 10;
        if (dialSyncers.zoom) dialSyncers.zoom();
      }
    }, { passive: false });

    // Drag or click anywhere on photo to move the magnifier loupe
    let dragging = false;
    let dragOffX = 0;
    let dragOffY = 0;

    function clampLensPos(nx, ny, w, h) {
      const hw = state.lensW * 0.5;
      const hh = state.lensH * 0.5;
      state.lensX = Math.max(hw + 10, Math.min(w - hw - 84, nx)) / w;
      state.lensY = Math.max(hh + 10, Math.min(h - hh - 10, ny)) / h;
    }

    canvas.addEventListener('pointerdown', (e) => {
      const r = stage.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const cx = state.lensX * r.width;
      const cy = state.lensY * r.height;
      dragging = true;
      canvas.setPointerCapture(e.pointerId);

      // レンズ内を掴んだ場合は相対オフセット維持、外をクリックしたらその場所へ即移動
      if (Math.abs(px - cx) <= state.lensW * 0.5 && Math.abs(py - cy) <= state.lensH * 0.5) {
        dragOffX = px - cx;
        dragOffY = py - cy;
      } else {
        dragOffX = 0;
        dragOffY = 0;
        clampLensPos(px, py, r.width, r.height);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const r = stage.getBoundingClientRect();
      clampLensPos(e.clientX - r.left - dragOffX, e.clientY - r.top - dragOffY, r.width, r.height);
    });

    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    // Slideshow state
    let cur = 0;
    let nxt = 1;
    let slideT = 0;
    let fading = false;
    let fadeT = 0;

    function updateMeta(idx) {
      if (indexEl) indexEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(SLIDES.length).padStart(2, '0')}`;
      if (capNumEl) capNumEl.textContent = String(idx + 1);
      if (capNameEl) capNameEl.textContent = SLIDES[idx].title;
      segBtns.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', String(i === idx));
      });
    }
    updateMeta(0);

    function jumpTo(target) {
      const idx = ((target % SLIDES.length) + SLIDES.length) % SLIDES.length;
      if (idx === cur && !fading) return;
      if (fading) cur = nxt;
      nxt = idx;
      fading = true;
      fadeT = 0;
      slideT = 0;
      updateMeta(nxt);
    }

    segBtns.forEach((b) => b.addEventListener('click', () => jumpTo(Number(b.dataset.slide))));
    if (prevBtn) prevBtn.addEventListener('click', () => jumpTo((fading ? nxt : cur) - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => jumpTo((fading ? nxt : cur) + 1));
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        state.playing = !state.playing;
        playBtn.textContent = state.playing ? 'PAUSE' : 'PLAY';
      });
    }
    if (loupeBtn) {
      loupeBtn.addEventListener('click', () => {
        state.loupeEnabled = !state.loupeEnabled;
        loupeBtn.textContent = state.loupeEnabled ? 'LOUPE: ON' : 'LOUPE: OFF';
        loupeBtn.classList.toggle('is-on', state.loupeEnabled);
        captionEl.style.display = state.loupeEnabled ? '' : 'none';
      });
    }

    let cssW = stage.clientWidth;
    let cssH = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      cssW = stage.clientWidth;
      cssH = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, cssW <= 640 ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      if (cssW <= 640) {
        state.lensW = 108;
        state.lensH = 108;
        state.lensR = 22;
      } else {
        state.lensW = 250;
        state.lensH = 250;
        state.lensR = 34;
      }
    }
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now();

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;

      if (state.playing && !fading) {
        slideT += dt;
        if (slideT >= 6.5) {
          nxt = (cur + 1) % slideTextures.length;
          fading = true;
          fadeT = 0;
          updateMeta(nxt);
        }
      }

      let blend = 0.0;
      if (fading) {
        fadeT += dt;
        const p = Math.min(fadeT / 1.2, 1.0);
        blend = p * p * (3.0 - 2.0 * p);
        if (p >= 1.0) {
          cur = nxt;
          fading = false;
          slideT = 0;
          blend = 0.0;
        }
      }

      const cx = state.lensX * cssW;
      const cy = state.lensY * cssH;
      const hw = state.lensW * 0.5;
      const hh = state.lensH * 0.5;

      captionEl.style.left = `${cx - hw}px`;
      captionEl.style.top = `${cy - hh}px`;
      captionEl.style.width = `${state.lensW}px`;
      captionEl.style.height = `${state.lensH}px`;

      const sA = slideTextures[cur];
      const sB = slideTextures[nxt];

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sA.tex);
      gl.uniform1i(loc.uTexA, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, sB.tex);
      gl.uniform1i(loc.uTexB, 1);

      gl.uniform2f(loc.uSizeA, sA.w, sA.h);
      gl.uniform2f(loc.uSizeB, sB.w, sB.h);
      gl.uniform1f(loc.uBlend, blend);

      gl.uniform2f(loc.uResolution, canvas.width, canvas.height);
      gl.uniform2f(loc.uCssRes, cssW, cssH);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform4f(loc.uLens, cx, cy, state.loupeEnabled ? hw : 0.0, state.loupeEnabled ? hh : 0.0);
      gl.uniform1f(loc.uRadius, state.lensR);
      gl.uniform1f(loc.uZoom, state.zoom);
      gl.uniform1f(loc.uRefraction, state.refraction / 100.0);
      gl.uniform1f(loc.uDispersion, state.dispersion / 100.0);
      gl.uniform1f(loc.uHighlight, state.highlight / 100.0);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
