/**
 * Liquid Glass Cards + Film Slideshow + Right Control Rail (WebGL 2 / Zero Dependencies)
 * - 複数の背景画像を Ken Burns（緩やかなズーム＆パン）＋ WebGL クロスフェードで連続再生
 * - 全 .card をクリア＆強屈折・色収差・極細コーナーハイライトの Liquid Glass として描画
 * - 右端：Refraction / Dispersion / Glass blur ダイヤル + 設定パネル
 * - 下部：Film 風 再生/一時停止ボタン + スライドドット
 */
(() => {
  // ==========================================
  // 初期設定（スライド画像や秒数をここで指定）
  // ==========================================
  const DEFAULTS = {
    cardSelector: '.card',

    // スライドショーに使う画像ファイル（何枚でも追加できます）
    slides: [
      'bg1.jpg',
      'bg2.jpg',
      'bg3.jpg',
    ],
    slideDuration: 7.0,   // 1枚あたりの表示時間（秒）
    fadeDuration: 1.5,    // クロスフェードにかける時間（秒）
    kenBurnsZoom: 0.08,   // ゆっくりズームする量（0 で静止）
    autoPlay: true,       // 自動再生 ON / OFF

    // Liquid Glass 初期パラメータ
    refraction: 100,      // 0〜145 (%)
    dispersion: 63,       // 0〜250 (%)
    blur: 0,              // 0〜24 (px, 0.5刻み)
    highlight: 100,       // 0〜200 (%)
    bevelWidth: 44,       // フチの屈折帯の幅 (px)
  };

  const state = {
    refraction: DEFAULTS.refraction,
    dispersion: DEFAULTS.dispersion,
    blur: DEFAULTS.blur,
    highlight: DEFAULTS.highlight,
    bevelWidth: DEFAULTS.bevelWidth,
    playing: DEFAULTS.autoPlay,
  };

  const MAX_CARDS = 16;

  // ==========================================
  // シェーダーユーティリティ
  // ==========================================
  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vsSource, fsSource) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  // 画像未配置時でもすぐスライドショーを試せる3種の高コントラスト・フォールバック画像
  function createFallbackCanvas(variant) {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 1000;
    const ctx = c.getContext('2d');

    const palettes = [
      { bg: ['#0018a8', '#0b38d6', '#06133a'], wave1: 'rgba(196, 232, 42, 0.88)', wave2: 'rgba(34, 197, 94, 0.72)' },
      { bg: ['#1a0b2e', '#6d28d9', '#be185d'], wave1: 'rgba(251, 146, 60, 0.88)', wave2: 'rgba(244, 63, 94, 0.75)' },
      { bg: ['#042f2e', '#0f766e', '#083344'], wave1: 'rgba(56, 189, 248, 0.86)', wave2: 'rgba(167, 243, 208, 0.72)' },
    ];
    const pal = palettes[variant % palettes.length];

    const grad = ctx.createLinearGradient(0, 0, 1600, 1000);
    grad.addColorStop(0, pal.bg[0]);
    grad.addColorStop(0.55, pal.bg[1]);
    grad.addColorStop(1, pal.bg[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1600, 1000);

    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const yBase = 100 + i * 70;
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= 1600; x += 40) {
        const y = yBase + Math.sin(x * 0.0045 + i * 0.85 + variant * 2) * 95
                        + Math.cos(x * 0.01 - i + variant) * 35;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = 26 + (i % 3) * 16;
      ctx.strokeStyle = i % 2 === 0 ? pal.wave1 : pal.wave2;
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1600; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1000); ctx.stroke();
    }
    for (let y = 0; y < 1000; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1600, y); ctx.stroke();
    }
    return c;
  }

  // ==========================================
  // GLSL ES 3.00 シェーダー
  // ==========================================
  const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

  const LIQUID_GLASS_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uBgTexA;
uniform sampler2D uBgTexB;
uniform vec2 uBgSizeA;
uniform vec2 uBgSizeB;
uniform vec3 uMotionA; // (zoom, panX, panY)
uniform vec3 uMotionB;
uniform float uBlend;  // 0.0 = A, 1.0 = B

uniform vec2 uResolution;
uniform vec2 uCssRes;
uniform float uDpr;

uniform int uCardCount;
uniform vec4 uCards[${MAX_CARDS}];
uniform float uRadii[${MAX_CARDS}];

uniform float uBevelWidth;
uniform float uRefraction;
uniform float uDispersion;
uniform float uBlur;
uniform float uHighlight;

vec2 toCoverUv(vec2 screenUv, vec2 imgSize, vec3 motion) {
  float screenAspect = uCssRes.x / max(uCssRes.y, 1.0);
  float imgAspect = imgSize.x / max(imgSize.y, 1.0);
  vec2 uv = screenUv;
  if (screenAspect > imgAspect) {
    float scale = imgAspect / screenAspect;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  } else {
    float scale = screenAspect / imgAspect;
    uv.x = (uv.x - 0.5) * scale + 0.5;
  }
  uv = (uv - 0.5) / motion.x + 0.5 + motion.yz;
  return vec2(clamp(uv.x, 0.001, 0.999), clamp(1.0 - uv.y, 0.001, 0.999));
}

vec3 sampleSlides(vec2 screenUv) {
  if (uBlend <= 0.001) {
    return texture(uBgTexA, toCoverUv(screenUv, uBgSizeA, uMotionA)).rgb;
  }
  if (uBlend >= 0.999) {
    return texture(uBgTexB, toCoverUv(screenUv, uBgSizeB, uMotionB)).rgb;
  }
  vec3 colA = texture(uBgTexA, toCoverUv(screenUv, uBgSizeA, uMotionA)).rgb;
  vec3 colB = texture(uBgTexB, toCoverUv(screenUv, uBgSizeB, uMotionB)).rgb;
  return mix(colA, colB, uBlend);
}

vec3 sampleBg(vec2 screenUv, float blurPx) {
  if (blurPx <= 0.05) {
    return sampleSlides(screenUv);
  }
  const float GOLDEN_ANGLE = 2.39996323;
  vec2 radiusUv = blurPx / uCssRes;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float r = sqrt((fi + 0.5) / 16.0);
    float theta = fi * GOLDEN_ANGLE;
    vec2 offset = vec2(cos(theta), sin(theta)) * r * radiusUv;
    acc += sampleSlides(screenUv + offset);
  }
  return acc / 16.0;
}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  float cr = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + cr;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - cr;
}

void main() {
  vec3 bgColor = sampleSlides(vUv);
  vec2 fragCss = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;

    float minD = 1e6;
  int hitIdx = -1;

  for (int i = 0; i < ${MAX_CARDS}; i++) {
    if (i >= uCardCount) break;
    vec4 card = uCards[i];
    float d = sdRoundedBox(fragCss - card.xy, card.zw, uRadii[i]);
    if (d < minD) {
      minD = d;
      hitIdx = i;
    }
  }

  vec3 baseBg = bgColor;

  if (hitIdx < 0 || minD > 1.5) {
    fragColor = vec4(baseBg, 1.0);
    return;
  }

  vec4 card = uCards[hitIdx];
  float radius = uRadii[hitIdx];
  vec2 localP = fragCss - card.xy;

  float eps = 1.0;
  float dx = sdRoundedBox(localP + vec2(eps, 0.0), card.zw, radius)
           - sdRoundedBox(localP - vec2(eps, 0.0), card.zw, radius);
  float dy = sdRoundedBox(localP + vec2(0.0, eps), card.zw, radius)
           - sdRoundedBox(localP - vec2(0.0, eps), card.zw, radius);
  vec2 normalCss = normalize(vec2(dx, dy) + 1e-6);
  vec2 normalUv = vec2(normalCss.x, -normalCss.y);

  float edgeDepth = max(-minD, 0.0);
  float t = clamp(edgeDepth / uBevelWidth, 0.0, 1.0);
  float invT = 1.0 - t;

  float domeCurve = pow(invT, 2.35);
  float steepEdge = pow(invT, 5.5) * 0.65;
  float bendStrength = (domeCurve + steepEdge) * (uRefraction * 58.0);
  vec2 refractUv = normalUv * bendStrength / uCssRes;

  float disp = uDispersion * 0.22;
  vec3 cR = sampleBg(vUv + refractUv * (1.0 + disp),       uBlur);
  vec3 cY = sampleBg(vUv + refractUv * (1.0 + disp * 0.5), uBlur);
  vec3 cG = sampleBg(vUv + refractUv,                      uBlur);
  vec3 cC = sampleBg(vUv + refractUv * (1.0 - disp * 0.5), uBlur);
  vec3 cB = sampleBg(vUv + refractUv * (1.0 - disp),       uBlur);

  vec3 glassCol;
  glassCol.r = cR.r * 0.55 + cY.r * 0.45;
  glassCol.g = cY.g * 0.25 + cG.g * 0.50 + cC.g * 0.25;
  glassCol.b = cC.b * 0.45 + cB.b * 0.55;

  glassCol = mix(glassCol, glassCol * 1.04 + vec3(0.015), invT * 0.5);

  float crispEdge = smoothstep(1.6, 0.0, edgeDepth);
  float innerRim = smoothstep(5.5, 0.8, edgeDepth) * smoothstep(0.0, 0.8, edgeDepth);

  float tlLight = pow(max(dot(normalUv, normalize(vec2(-0.62,  0.78))), 0.0), 3.0);
  float brLight = pow(max(dot(normalUv, normalize(vec2( 0.62, -0.78))), 0.0), 3.5) * 0.72;

  float edgeSpec = crispEdge * (0.14 + tlLight * 0.95 + brLight * 0.85)
                 + innerRim * (tlLight * 0.26 + brLight * 0.18);

  glassCol += vec3(1.0) * edgeSpec * uHighlight;

  float mask = smoothstep(0.8, -0.6, minD);
  vec3 finalCol = mix(baseBg, clamp(glassCol, 0.0, 1.0), mask);

  fragColor = vec4(finalCol, 1.0);
}
`;

  // ==========================================
  // UI 構築（右側ダイヤルレール + 下部 Film スライドバー）
  // ==========================================
  function createUI(callbacks) {
    const style = document.createElement('style');
    style.textContent = `
      #lg-rail {
        position: fixed;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 10000;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        padding: 12px 9px;
        background: rgba(10, 11, 15, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 34px;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        user-select: none;
        touch-action: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .lg-dial {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        cursor: ns-resize;
        padding: 2px;
      }
      .lg-ring-wrap {
        position: relative;
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
      }
      .lg-ring-wrap svg.lg-ring {
        position: absolute;
        inset: 0;
        transform: rotate(-90deg);
      }
      .lg-ring-bg { fill: none; stroke: rgba(255, 255, 255, 0.14); stroke-width: 3; }
      .lg-ring-fg { fill: none; stroke-width: 3; stroke-linecap: round; transition: stroke-dashoffset 0.04s linear; }
      .lg-icon { width: 18px; height: 18px; color: #f8fafc; pointer-events: none; }
      .lg-val {
        font-size: 10px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.85);
        font-variant-numeric: tabular-nums;
      }
      .lg-gear-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.15);
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        display: grid;
        place-items: center;
        cursor: pointer;
        margin-top: 2px;
        transition: background 0.18s, transform 0.2s;
      }
      .lg-gear-btn:hover { background: rgba(255, 255, 255, 0.18); transform: rotate(30deg); }

      #lg-panel {
        position: fixed;
        right: 84px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 10000;
        width: 232px;
        padding: 14px 16px;
        background: rgba(10, 11, 15, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 20px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(14px);
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        display: none;
        flex-direction: column;
        gap: 12px;
      }
      #lg-panel.open { display: flex; }
      .lg-p-row { display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
      .lg-p-head { display: flex; justify-content: space-between; color: rgba(255, 255, 255, 0.82); font-weight: 500; }
      #lg-panel input[type="range"] { width: 100%; accent-color: #ffffff; cursor: pointer; }
      .lg-p-btn {
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-align: center;
        transition: background 0.15s;
      }
      .lg-p-btn:hover { background: rgba(255, 255, 255, 0.18); }

      /* 下部 Film スライドショーバー */
      #lg-film-bar {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 14px 7px 10px;
        background: rgba(10, 11, 15, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 999px;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        user-select: none;
      }
      .lg-play-btn {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: background 0.15s;
      }
      .lg-play-btn:hover { background: rgba(255, 255, 255, 0.24); }
      .lg-dots {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .lg-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        border: none;
        padding: 0;
        background: rgba(255, 255, 255, 0.35);
        cursor: pointer;
        transition: width 0.25s ease, background 0.25s ease;
      }
      .lg-dot.active {
        width: 22px;
        background: #ffffff;
      }

      @media (max-width: 768px) {
        #lg-rail { right: 8px; padding: 8px 6px; gap: 6px; }
        .lg-ring-wrap { width: 36px; height: 36px; }
        #lg-panel { right: 62px; width: 204px; }
        #lg-film-bar { bottom: 12px; }
      }
    `;
    document.head.appendChild(style);

    // --- 右側レール ---
    const rail = document.createElement('aside');
    rail.id = 'lg-rail';
    rail.setAttribute('aria-label', 'Liquid Glass Controls');

    const CIRC = 2 * Math.PI * 19;
    const dials = [
      {
        key: 'refraction', label: 'Refraction', min: 0, max: 145, step: 1, unit: '%', color: '#f97316',
        icon: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
      },
      {
        key: 'dispersion', label: 'Dispersion', min: 0, max: 250, step: 1, unit: '%', color: '#22c55e',
        icon: '<polygon points="12 3 21 19 3 19"/><circle cx="12" cy="14" r="2"/>',
      },
      {
        key: 'blur', label: 'Glass blur', min: 0, max: 24, step: 0.5, unit: ' px', color: '#e2e8f0',
        icon: '<circle cx="9.5" cy="10" r="4.5"/><circle cx="14.5" cy="10" r="4.5"/><circle cx="12" cy="14.5" r="4.5"/>',
      },
    ];

    const dialUpdaters = {};
    dials.forEach((d) => {
      const el = document.createElement('div');
      el.className = 'lg-dial';
      el.title = `${d.label}（上下ドラッグまたはホイールで調整）`;
      el.innerHTML = `
        <div class="lg-ring-wrap">
          <svg class="lg-ring" viewBox="0 0 44 44">
            <circle class="lg-ring-bg" cx="22" cy="22" r="19"/>
            <circle class="lg-ring-fg" cx="22" cy="22" r="19" stroke="${d.color}"
              stroke-dasharray="${CIRC}" stroke-dashoffset="0"/>
          </svg>
          <svg class="lg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d.icon}</svg>
        </div>
        <span class="lg-val"></span>
      `;
      const fg = el.querySelector('.lg-ring-fg');
      const valEl = el.querySelector('.lg-val');

      function refresh() {
        const v = state[d.key];
        const ratio = (v - d.min) / (d.max - d.min);
        fg.style.strokeDashoffset = String(CIRC * (1 - ratio));
        valEl.textContent = (d.step < 1 ? (Number.isInteger(v) ? v : v.toFixed(1)) : Math.round(v)) + d.unit;
      }
      dialUpdaters[d.key] = refresh;
      refresh();

      function applyValue(next) {
        const clamped = Math.max(d.min, Math.min(d.max, next));
        state[d.key] = Math.round(clamped / d.step) * d.step;
        refresh();
      }

      let startY = 0;
      let startVal = 0;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        startY = e.clientY;
        startVal = state[d.key];
      });
      el.addEventListener('pointermove', (e) => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        applyValue(startVal + ((startY - e.clientY) / 140) * (d.max - d.min));
      });
      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        const dir = e.deltaY < 0 ? 1 : -1;
        applyValue(state[d.key] + dir * d.step * (d.max > 50 ? 5 : 1));
      }, { passive: false });

      rail.appendChild(el);
    });

    const gearBtn = document.createElement('button');
    gearBtn.className = 'lg-gear-btn';
    gearBtn.type = 'button';
    gearBtn.title = '詳細設定・背景画像変更';
    gearBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
    rail.appendChild(gearBtn);

    const panel = document.createElement('div');
    panel.id = 'lg-panel';
    panel.innerHTML = `
      <div class="lg-p-row">
        <div class="lg-p-head"><span>Highlight</span><span id="lg-hl-val">${state.highlight}%</span></div>
        <input id="lg-hl-range" type="range" min="0" max="200" step="1" value="${state.highlight}">
      </div>
      <label class="lg-p-btn">
        複数の背景画像を選んで試す
        <input id="lg-file-input" type="file" accept="image/*" multiple style="display:none">
      </label>
      <button id="lg-reset-btn" class="lg-p-btn" type="button">Reset glass</button>
    `;
    gearBtn.addEventListener('click', () => panel.classList.toggle('open'));

    const hlRange = panel.querySelector('#lg-hl-range');
    const hlVal = panel.querySelector('#lg-hl-val');
    hlRange.addEventListener('input', () => {
      state.highlight = Number(hlRange.value);
      hlVal.textContent = `${state.highlight}%`;
    });

    panel.querySelector('#lg-file-input').addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) callbacks.onSelectFiles(files);
    });

    panel.querySelector('#lg-reset-btn').addEventListener('click', () => {
      state.refraction = DEFAULTS.refraction;
      state.dispersion = DEFAULTS.dispersion;
      state.blur = DEFAULTS.blur;
      state.highlight = DEFAULTS.highlight;
      hlRange.value = String(state.highlight);
      hlVal.textContent = `${state.highlight}%`;
      Object.values(dialUpdaters).forEach((fn) => fn());
    });

    // --- 下部 Film コントロールバー ---
    const filmBar = document.createElement('div');
    filmBar.id = 'lg-film-bar';
    filmBar.innerHTML = `
      <button class="lg-play-btn" type="button" title="再生 / 一時停止"></button>
      <div class="lg-dots"></div>
    `;
    const playBtn = filmBar.querySelector('.lg-play-btn');
    const dotsWrap = filmBar.querySelector('.lg-dots');

    function updatePlayIcon() {
      playBtn.innerHTML = state.playing
        ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>'
        : '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    }
    updatePlayIcon();

    playBtn.addEventListener('click', () => {
      state.playing = !state.playing;
      updatePlayIcon();
    });

    function rebuildDots(count, activeIdx) {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'lg-dot' + (i === activeIdx ? ' active' : '');
        dot.title = `スライド ${i + 1}`;
        dot.addEventListener('click', () => callbacks.onJumpSlide(i));
        dotsWrap.appendChild(dot);
      }
    }

    function setActiveDot(activeIdx) {
      const dots = dotsWrap.querySelectorAll('.lg-dot');
      dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    }

    document.body.appendChild(rail);
    document.body.appendChild(panel);
    document.body.appendChild(filmBar);

    return { rebuildDots, setActiveDot };
  }

  // ==========================================
  // メイン初期化
  // ==========================================
  function initLiquidGlassFilm() {
    const canvas = document.getElementById('liquid-glass-bg');
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const prog = createProgram(gl, FULLSCREEN_VS, LIQUID_GLASS_FS);
    if (!prog) return;

    document.documentElement.classList.add('liquid-glass-active');

    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, cssW <= 768 ? 1.5 : 2);
    let physW = Math.floor(cssW * dpr);
    let physH = Math.floor(cssH * dpr);
    canvas.width = physW;
    canvas.height = physH;

    // テクスチャ作成ヘルパー
    function makeSlideTexture(source, w, h) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { tex, w, h };
    }

    function replaceSlideTexture(slideObj, source, w, h) {
      try {
        gl.bindTexture(gl.TEXTURE_2D, slideObj.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        slideObj.w = w;
        slideObj.h = h;
      } catch (err) {
        console.warn('画像のWebGL読み込みに失敗しました:', err);
      }
    }

    // 初期スライド群をフォールバック画像で即座に生成し、実画像を非同期ロード
    let slideTextures = DEFAULTS.slides.map((src, idx) => {
      const fb = createFallbackCanvas(idx);
      const slideObj = makeSlideTexture(fb, fb.width, fb.height);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => replaceSlideTexture(slideObj, img, img.naturalWidth, img.naturalHeight);
      img.src = src;
      return slideObj;
    });

    if (slideTextures.length === 0) {
      const fb = createFallbackCanvas(0);
      slideTextures = [makeSlideTexture(fb, fb.width, fb.height)];
    }

    // スライドショー状態管理
    let currentIdx = 0;
    let nextIdx = slideTextures.length > 1 ? 1 : 0;
    let slideTimer = 0;
    let isFading = false;
    let fadeTimer = 0;

    function triggerJump(targetIdx) {
      if (slideTextures.length <= 1) return;
      const safeIdx = ((targetIdx % slideTextures.length) + slideTextures.length) % slideTextures.length;
      if (safeIdx === currentIdx && !isFading) return;
      if (isFading) currentIdx = nextIdx;
      nextIdx = safeIdx;
      isFading = true;
      fadeTimer = 0;
      slideTimer = 0;
      ui.setActiveDot(nextIdx);
    }

    const ui = createUI({
      onJumpSlide: triggerJump,
      onSelectFiles: (files) => {
        // 選んだローカル画像をまとめて新スライドショーとして読み込み
        const loaded = [];
        let remaining = files.length;
        files.forEach((file, i) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              loaded[i] = makeSlideTexture(img, img.naturalWidth, img.naturalHeight);
              remaining--;
              if (remaining === 0) {
                const valid = loaded.filter(Boolean);
                if (valid.length > 0) {
                  slideTextures.forEach((s) => gl.deleteTexture(s.tex));
                  slideTextures = valid;
                  currentIdx = 0;
                  nextIdx = valid.length > 1 ? 1 : 0;
                  slideTimer = 0;
                  isFading = false;
                  fadeTimer = 0;
                  ui.rebuildDots(slideTextures.length, 0);
                }
              }
            };
            img.src = reader.result;
          };
          reader.readAsDataURL(file);
        });
      },
    });
    ui.rebuildDots(slideTextures.length, 0);

    // キーボード ← / → でスライド切替
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') triggerJump((isFading ? nextIdx : currentIdx) + 1);
      if (e.key === 'ArrowLeft') triggerJump((isFading ? nextIdx : currentIdx) - 1);
    });

    const emptyVao = gl.createVertexArray();
    const loc = {
      uBgTexA: gl.getUniformLocation(prog, 'uBgTexA'),
      uBgTexB: gl.getUniformLocation(prog, 'uBgTexB'),
      uBgSizeA: gl.getUniformLocation(prog, 'uBgSizeA'),
      uBgSizeB: gl.getUniformLocation(prog, 'uBgSizeB'),
      uMotionA: gl.getUniformLocation(prog, 'uMotionA'),
      uMotionB: gl.getUniformLocation(prog, 'uMotionB'),
      uBlend: gl.getUniformLocation(prog, 'uBlend'),
      uResolution: gl.getUniformLocation(prog, 'uResolution'),
      uCssRes: gl.getUniformLocation(prog, 'uCssRes'),
      uDpr: gl.getUniformLocation(prog, 'uDpr'),
      uCardCount: gl.getUniformLocation(prog, 'uCardCount'),
      uCards: gl.getUniformLocation(prog, 'uCards'),
      uRadii: gl.getUniformLocation(prog, 'uRadii'),
      uBevelWidth: gl.getUniformLocation(prog, 'uBevelWidth'),
      uRefraction: gl.getUniformLocation(prog, 'uRefraction'),
      uDispersion: gl.getUniformLocation(prog, 'uDispersion'),
      uBlur: gl.getUniformLocation(prog, 'uBlur'),
      uHighlight: gl.getUniformLocation(prog, 'uHighlight'),
    };

    const cardEls = Array.from(document.querySelectorAll(DEFAULTS.cardSelector));
    const cardRectsBuf = new Float32Array(MAX_CARDS * 4);
    const cardRadiiBuf = new Float32Array(MAX_CARDS);
    const cachedRadii = cardEls.map((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24);

    window.addEventListener('resize', () => {
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, cssW <= 768 ? 1.5 : 2);
      physW = Math.floor(cssW * dpr);
      physH = Math.floor(cssH * dpr);
      canvas.width = physW;
      canvas.height = physH;
      cardEls.forEach((el, i) => {
        cachedRadii[i] = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24;
      });
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isTabHidden = false;
    document.addEventListener('visibilitychange', () => { isTabHidden = document.hidden; });

    let lastTime = performance.now();
    let motionClock = 0;

    // 各スライドごとの緩やかな Ken Burns ズーム＆パン
    function computeMotion(idx, t) {
      if (reducedMotion || DEFAULTS.kenBurnsZoom <= 0) return [1.0, 0.0, 0.0];
      const phase = idx * 2.1;
      const zoom = 1.04 + (0.5 + 0.5 * Math.sin(t * 0.22 + phase)) * DEFAULTS.kenBurnsZoom;
      const panX = Math.sin(t * 0.17 + phase) * 0.015;
      const panY = Math.cos(t * 0.14 + phase) * 0.015;
      return [zoom, panX, panY];
    }

    function renderLoop(now) {
      requestAnimationFrame(renderLoop);
      if (isTabHidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (state.playing) {
        motionClock += dt;
        if (slideTextures.length > 1) {
          if (!isFading) {
            slideTimer += dt;
            if (slideTimer >= DEFAULTS.slideDuration) {
              nextIdx = (currentIdx + 1) % slideTextures.length;
              isFading = true;
              fadeTimer = 0;
              ui.setActiveDot(nextIdx);
            }
          }
        }
      }

      let blend = 0.0;
      if (isFading) {
        fadeTimer += dt;
        const raw = Math.min(fadeTimer / Math.max(DEFAULTS.fadeDuration, 0.05), 1.0);
        // smoothstep イージング
        blend = raw * raw * (3.0 - 2.0 * raw);
        if (raw >= 1.0) {
          currentIdx = nextIdx;
          isFading = false;
          slideTimer = 0;
          blend = 0.0;
        }
      }

      const slideA = slideTextures[currentIdx];
      const slideB = slideTextures[nextIdx] || slideA;
      const motA = computeMotion(currentIdx, motionClock);
      const motB = computeMotion(nextIdx, motionClock);

      let visibleCount = 0;
      for (let i = 0; i < cardEls.length && visibleCount < MAX_CARDS; i++) {
        const r = cardEls[i].getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        if (r.bottom < -50 || r.top > cssH + 50) continue;

        cardRectsBuf[visibleCount * 4 + 0] = r.left + r.width * 0.5;
        cardRectsBuf[visibleCount * 4 + 1] = r.top + r.height * 0.5;
        cardRectsBuf[visibleCount * 4 + 2] = r.width * 0.5;
        cardRectsBuf[visibleCount * 4 + 3] = r.height * 0.5;
        cardRadiiBuf[visibleCount] = cachedRadii[i];
        visibleCount++;
      }

      gl.viewport(0, 0, physW, physH);
      gl.useProgram(prog);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, slideA.tex);
      gl.uniform1i(loc.uBgTexA, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, slideB.tex);
      gl.uniform1i(loc.uBgTexB, 1);

      gl.uniform2f(loc.uBgSizeA, slideA.w, slideA.h);
      gl.uniform2f(loc.uBgSizeB, slideB.w, slideB.h);
      gl.uniform3f(loc.uMotionA, motA[0], motA[1], motA[2]);
      gl.uniform3f(loc.uMotionB, motB[0], motB[1], motB[2]);
      gl.uniform1f(loc.uBlend, blend);

      gl.uniform2f(loc.uResolution, physW, physH);
      gl.uniform2f(loc.uCssRes, cssW, cssH);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform1i(loc.uCardCount, visibleCount);
      gl.uniform4fv(loc.uCards, cardRectsBuf);
      gl.uniform1fv(loc.uRadii, cardRadiiBuf);
      gl.uniform1f(loc.uBevelWidth, state.bevelWidth);
      gl.uniform1f(loc.uRefraction, state.refraction / 100.0);
      gl.uniform1f(loc.uDispersion, state.dispersion / 100.0);
      gl.uniform1f(loc.uBlur, state.blur);
      gl.uniform1f(loc.uHighlight, state.highlight / 100.0);

      gl.bindVertexArray(emptyVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    requestAnimationFrame(renderLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLiquidGlassFilm);
  } else {
    initLiquidGlassFilm();
  }
})();