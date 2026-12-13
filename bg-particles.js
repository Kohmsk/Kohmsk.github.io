import * as THREE from 'https://esm.sh/three@0.170.0';

// ==========================================
// 調整用パラメータ（お好みで微調整できます）
// ==========================================
const CONFIG = {
  // パーティクルの配色（Antigravity公式に近い青・赤・黄の3色）
  color1: '#2c64ed', // 青
  color2: '#f84242', // 赤
  color3: '#ffcf03', // 黄

  // 全体の不透明度（既存背景や文字とのバランス調整用: 0.0〜1.0）
  opacity: 0.85,

  // パーティクルの間隔（小さいほど高密度）
  spacingDesktop: 0.052,
  spacingMobile: 0.075,

  // パーティクルの基本サイズ（px相当）
  particleSizeDesktop: 16.0,
  particleSizeMobile: 12.0,

  // リングの大きさ・帯域幅・押し出し量
  ringRadius: 0.28,
  ringWidthInner: 0.02,
  ringWidthOuter: 0.32,
  displacement: 0.09,

  // カーソル追従の滑らかさ（小さいほどゆっくり遅れて追従）
  followEase: 0.045,
  driftEase: 0.015,
};

// ==========================================
// Poisson Disk Sampling（自然な均等配置）
// ==========================================
function generatePoissonPoints(width, height, minDist, maxTries = 20) {
  const cellSize = minDist / Math.SQRT2;
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const grid = new Int32Array(cols * rows).fill(-1);
  const points = [];
  const active = [];

  const first = [width * 0.5, height * 0.5];
  points.push(first);
  active.push(0);
  grid[Math.floor(first[1] / cellSize) * cols + Math.floor(first[0] / cellSize)] = 0;

  while (active.length > 0) {
    const randIdx = Math.floor(Math.random() * active.length);
    const point = points[active[randIdx]];
    let found = false;

    for (let i = 0; i < maxTries; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = minDist * (1 + Math.random());
      const nx = point[0] + Math.cos(angle) * radius;
      const ny = point[1] + Math.sin(angle) * radius;

      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

      const gx = Math.floor(nx / cellSize);
      const gy = Math.floor(ny / cellSize);
      let ok = true;

      for (let y = Math.max(0, gy - 2); y <= Math.min(rows - 1, gy + 2); y++) {
        for (let x = Math.max(0, gx - 2); x <= Math.min(cols - 1, gx + 2); x++) {
          const neighborIdx = grid[y * cols + x];
          if (neighborIdx !== -1) {
            const dx = points[neighborIdx][0] - nx;
            const dy = points[neighborIdx][1] - ny;
            if (dx * dx + dy * dy < minDist * minDist) {
              ok = false;
              break;
            }
          }
        }
        if (!ok) break;
      }

      if (ok) {
        const newIdx = points.length;
        points.push([nx, ny]);
        active.push(newIdx);
        grid[gy * cols + gx] = newIdx;
        found = true;
        break;
      }
    }

    if (!found) {
      active.splice(randIdx, 1);
    }
  }

  return points;
}

// ==========================================
// GLSL シェーダー定義
// ==========================================
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uRingPos;
  uniform float uRingRadius;
  uniform float uRingWidthInner;
  uniform float uRingWidthOuter;
  uniform float uDisplacement;
  uniform float uParticleSize;
  uniform float uPixelRatio;

  attribute float aRandomScale;
  attribute float aPhase;

  varying float vAngle;
  varying float vAlpha;
  varying float vColorMix;

  // 3D Simplex Noise (Ashima Arts / MIT License)
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g  = step(x0.yzx, x0.xyz);
    vec3 l  = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vec2 basePos = position.xy;

    // 空間・時間による有機的なノイズ
    float n1 = snoise(vec3(basePos * 1.35, uTime * 0.22));
    float n2 = snoise(vec3(basePos * 1.1 + 7.3, uTime * 0.18));

    // リング中心からの距離と方向
    vec2 toParticle = basePos - uRingPos;
    float dist = length(toParticle);
    vec2 dir = dist > 0.0001 ? toParticle / dist : vec2(1.0, 0.0);

    // リング半径のわずかな脈動とノイズ揺らぎ
    float currentRadius = uRingRadius + sin(uTime * 0.9) * 0.025 + n1 * 0.055;
    float ringDist = abs(dist - currentRadius);

    // リング帯域マスク（縁に近いほど 1.0、離れるほど 0.0）
    float ringMask = 1.0 - smoothstep(uRingWidthInner, uRingWidthOuter, ringDist);
    ringMask = pow(max(ringMask, 0.0), 1.35);

    // 放射方向への押し出し変位 + わずかな浮遊揺らぎ
    vec2 floatOffset = vec2(
      sin(uTime * 0.7 + aPhase),
      cos(uTime * 0.6 + aPhase * 1.3)
    ) * 0.012;
    vec2 displacedPos = basePos + dir * (ringMask * uDisplacement) + floatOffset;

    // 回転角度（リング中心から放射状に整列 + わずかな揺らぎ）
    vAngle = atan(dir.y, dir.x) + n2 * 0.35;

    // 不透明度と3色グラデーション係数
    vAlpha = ringMask;
    vColorMix = clamp(n2 * 0.5 + 0.5 + sin(uTime * 0.3 + basePos.x) * 0.12, 0.0, 1.0);

    // サイズ設定（リング外は 0 に縮小して描画コスト削減）
    gl_PointSize = uParticleSize * uPixelRatio * ringMask * aRandomScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPos, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform float uOpacity;

  varying float vAngle;
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    if (vAlpha < 0.02) discard;

    // gl_PointCoord を中心基準にし、Y軸をワールド座標と合わせる
    vec2 uv = gl_PointCoord - 0.5;
    uv.y = -uv.y;

    // 放射方向の角度に合わせて回転
    float c = cos(-vAngle);
    float s = sin(-vAngle);
    vec2 rotUv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);

    // 角丸カプセル（ダッシュ形状）の符号付き距離関数
    vec2 boxHalf = vec2(0.24, 0.035);
    float cornerRadius = 0.085;
    vec2 d = abs(rotUv) - boxHalf;
    float sdf = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - cornerRadius;

    // アンチエイリアス付きエッジ
    float shapeAlpha = 1.0 - smoothstep(-0.04, 0.04, sdf);
    float finalAlpha = shapeAlpha * vAlpha * uOpacity;

    if (finalAlpha < 0.01) discard;

    // 青 → 赤 → 黄 の3色グラデーション
    vec3 color = mix(uColor1, uColor2, smoothstep(0.15, 0.55, vColorMix));
    color = mix(color, uColor3, smoothstep(0.55, 0.88, vColorMix));

    gl_FragColor = vec4(color, finalAlpha);
  }
`;

// ==========================================
// 初期化・メインループ
// ==========================================
function initParticles() {
  const canvas = document.getElementById('bg-particles');
  if (!canvas) return;

  const isMobile = window.innerWidth <= 768;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

  // レンダラー（背景透明）
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  // カメラ（画面アスペクト比に一致する正射影）
  const scene = new THREE.Scene();
  let aspect = window.innerWidth / window.innerHeight;
  const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
  camera.position.z = 1;

  // 点群生成（横長画面でも途切れない広さに敷き詰め）
  const areaWidth = 4.6;
  const areaHeight = 2.4;
  const spacing = isMobile ? CONFIG.spacingMobile : CONFIG.spacingDesktop;
  const rawPoints = generatePoissonPoints(areaWidth, areaHeight, spacing);

  const count = rawPoints.length;
  const positions = new Float32Array(count * 3);
  const randomScales = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = rawPoints[i][0] - areaWidth * 0.5;
    positions[i * 3 + 1] = rawPoints[i][1] - areaHeight * 0.5;
    positions[i * 3 + 2] = 0;
    randomScales[i] = 0.65 + Math.random() * 0.7;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aRandomScale', new THREE.BufferAttribute(randomScales, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const uniforms = {
    uTime: { value: 0 },
    uRingPos: { value: new THREE.Vector2(0, 0) },
    uRingRadius: { value: CONFIG.ringRadius },
    uRingWidthInner: { value: CONFIG.ringWidthInner },
    uRingWidthOuter: { value: CONFIG.ringWidthOuter },
    uDisplacement: { value: CONFIG.displacement },
    uParticleSize: { value: isMobile ? CONFIG.particleSizeMobile : CONFIG.particleSizeDesktop },
    uPixelRatio: { value: pixelRatio },
    uColor1: { value: new THREE.Color(CONFIG.color1) },
    uColor2: { value: new THREE.Color(CONFIG.color2) },
    uColor3: { value: new THREE.Color(CONFIG.color3) },
    uOpacity: { value: CONFIG.opacity },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // カーソル追従と自律ドリフトの状態管理
  const targetPos = new THREE.Vector2(0, 0);
  let lastPointerMove = 0;
  let isPointerActive = false;

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    targetPos.set(nx * aspect, ny);
    lastPointerMove = performance.now();
    isPointerActive = true;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    isPointerActive = false;
  });

  // リサイズ対応
  window.addEventListener('resize', () => {
    aspect = window.innerWidth / window.innerHeight;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // タブ非表示時は停止して省電力化
  let isPaused = false;
  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
  });

  // アニメーションループ
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (isPaused) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const speed = reducedMotion ? 0.15 : 1.0;
    uniforms.uTime.value += dt * speed;
    const t = uniforms.uTime.value;

    // カーソルが一定時間動かない（またはYouTube iframe上など）場合は緩やかに自律ドリフト
    const idleMs = performance.now() - lastPointerMove;
    if (!isPointerActive || idleMs > 2500) {
      const driftX = Math.sin(t * 0.35) * aspect * 0.35;
      const driftY = Math.cos(t * 0.27) * 0.35;
      uniforms.uRingPos.value.x += (driftX - uniforms.uRingPos.value.x) * CONFIG.driftEase;
      uniforms.uRingPos.value.y += (driftY - uniforms.uRingPos.value.y) * CONFIG.driftEase;
    } else {
      uniforms.uRingPos.value.x += (targetPos.x - uniforms.uRingPos.value.x) * CONFIG.followEase;
      uniforms.uRingPos.value.y += (targetPos.y - uniforms.uRingPos.value.y) * CONFIG.followEase;
    }

    renderer.render(scene, camera);
  }

  animate();
}

initParticles();
