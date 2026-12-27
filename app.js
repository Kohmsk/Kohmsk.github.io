/**
 * KŌH × Endfield — Gear Wiki Tabs, Side Rail Scroll Sync & Right Slide-in UA LUNA Drawer
 */
(() => {
  const GEAR_DATA = [
    {
      id: 'pc',
      idx: '01',
      label: 'PC',
      items: [
        { role: 'OS', name: 'Microsoft Windows 11 Home', url: 'https://www.microsoft.com/ja-jp/d/windows-11-home/dg7gmgf0krt0/000P', img: 'images/os.jpg' },
        { role: 'CPU', name: 'AMD Ryzen™ 7 9700X', url: 'https://www.amd.com/ja/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html', img: 'images/cpu.jpg' },
        { role: 'GPU', name: 'ASRock AMD Radeon™ RX 9070 XT Steel Legend Dark 16GB', url: 'https://www.asrock.com/Graphics-Card/AMD/Radeon%20RX%209070%20XT%20Steel%20Legend%20Dark%2016GB/index.jp.asp', img: 'images/gpu.jpg' },
        { role: 'Motherboard', name: 'ASRock B850 LiveMixer WiFi', url: 'https://www.asrock.com/mb/AMD/B850%20LiveMixer%20WiFi/index.jp.asp', img: 'images/mb.jpg' },
        { role: 'CPU Cooler', name: 'ARCTIC Liquid Freezer III 360', url: 'https://www.arctic.de/en/Liquid-Freezer-III-360/ACFRE00136A', img: 'images/cooler.jpg' },
        { role: 'Memory', name: 'Crucial Pro DDR5-6400 CL38 32GB Kit (16GBx2)', url: 'https://www.crucial.jp/memory/ddr5/cp2k16g64c38u5b', img: 'images/ram.jpg' },
        { role: 'Storage', name: 'Crucial T500 1TB PCIe Gen4 NVMe M.2 SSD', url: 'https://www.crucial.jp/ssd/t500/ct1000t500ssd8', img: 'images/ssd.jpg' },
        { role: 'Power Supply', name: 'ASRock Steel Legend SL-850G', url: 'https://www.asrock.com/Power-Supply/SteelLegend/SL-850G', img: 'images/psu.jpg' },
        { role: 'PC Case', name: 'NZXT H6 Flow', url: 'https://nzxt.com/ja-intl/products/h6-flow', img: 'images/case.jpg' },
        { role: 'Case Fan', name: 'ASIA HORSE NYOTA 120mm (3-Pack & Reverse x1)', url: 'https://www.asiahorse.com.cn/products/nyota-120mm-case-fans-3-pack', img: 'images/fan120.jpg' },
        { role: 'Case Fan', name: 'ASIA HORSE Nyota Mega 140mm Reverse x2', url: 'https://www.asiahorse.com.cn/products/nyota-mega-a14-140mm-pc-case-fan-1pack?variant=51017575858489', img: 'images/fan140.jpg' },
        { role: 'Network', name: 'Realtek RTL8127 10GbE PCIe LAN Card', url: 'https://ja.aliexpress.com/item/1005009878908843.html', img: 'images/nic.jpg' },
      ],
    },
    {
      id: 'monitor',
      idx: '02',
      label: 'MONITOR',
      items: [
        { role: 'Main Display', name: 'Amzfast UWQHD / 34" / 240Hz / 1500R Curved', url: 'https://www.amazon.co.jp/dp/B0DZ6LG8PZ', img: 'images/monitor_main.jpg' },
        { role: 'Sub Display', name: 'LG 27GX700A-B WQHD / 26.5" / 280Hz / WOLED', url: 'https://www.lg.com/jp/monitors/gaming-monitors/27gx700a-b/', img: 'images/monitor_sub.jpg' },
      ],
    },
    {
      id: 'input',
      idx: '03',
      label: 'INPUT DEVICES',
      items: [
        { role: 'Gaming Mouse', name: 'Arbiter Studio AKITSU 38g Carbon Fiber 8K', url: 'https://arbiterstudio.com/products/akitsu-carbon-fiber-8k-wireless-gaming-mouse', img: 'images/akitsu.jpg' },
        { role: 'Productivity Mouse', name: 'MX Master 3S', url: 'https://www.logicool.co.jp/ja-jp/products/mice/mx-master-3s.html', img: 'images/mxmaster3s.jpg' },
        { role: 'Gamepad', name: 'Flydigi VADER4 PRO', url: 'https://www.scythe.co.jp/category/product/gaming-accessories/gamepad/vader4pro/', img: 'images/vader4pro.jpg' },
        { role: 'Split Keyboard', name: 'Corne V4 Chocolate', url: 'https://shop.yushakobo.jp/products/8962', img: 'images/cornev4.jpg' },
        { role: 'Keyboard', name: 'Keychron Q9 Plus Shell White', url: 'https://keychron.co.jp/products/keychron-q9-qmk-custom-mechanical-keyboard-us-ansi-layout?variant=42804347011243', img: 'images/keychron_q9.jpg' },
        { role: 'Microphone', name: 'Universal Audio SD-1', url: 'https://www.amazon.co.jp/dp/B0B8VGY3M7', img: 'images/sd1.jpg' },
      ],
    },
    {
      id: 'audio',
      idx: '04',
      label: 'AUDIO',
      items: [
        { role: 'Earphones', name: 'Technics EAH-TZ700', url: 'https://jp.technics.com/products/tz700/', img: 'images/tz700.jpg' },
        { role: 'Earphones', name: 'final E3000', url: 'https://final-inc.com/products/e3000-jp', img: 'images/e3000.jpg' },
        { role: 'IEM', name: 'Meze Audio RAI Penta', url: 'https://mezeaudio.jp/rai-penta/', img: 'images/raipenta.jpg' },
        { role: 'Headphones', name: 'Meze Audio 99 Classics', url: 'https://mezeaudio.jp/99-classics/', img: 'images/meze99.jpg' },
        { role: 'Audio Interface', name: 'TOPPING Professional E2×2 OTG', url: 'https://topping.pro/e2x2-otg/', img: 'images/e2x2.jpg' },
        { role: 'Live Streaming Mixer', name: 'YAMAHA AG03MK2', url: 'https://jp.yamaha.com/products/proaudio/live_streaming_gaming/ag/ag03mk2/index.html', img: 'images/ag03mk2.jpg' },
        { role: 'AV Receiver', name: 'YAMAHA RX-V6A', url: 'https://jp.yamaha.com/products/audio_visual/av_receivers_amps/rx-v6a/index.html', img: 'images/rxv6a.jpg' },
      ],
    },
    {
      id: 'desk',
      idx: '05',
      label: 'DESK ACCESSORY',
      items: [
        { role: 'Glass Mousepad', name: 'WALLHACK SP-004', url: 'https://wallhack.com/ja-jp/products/sp-004-white', img: 'images/sp004.jpg' },
        { role: 'Monitor Arm', name: 'DA112 Monitor Arm', url: 'https://kaiteki-work.com/products/detail.php?product_id=47', img: 'images/da112.jpg' },
        { role: 'Mic Arm', name: 'FIFINE BM88 Low-profile Mic Arm Stand', url: 'https://fifinemicrophone.com/products/fifine-bm88-low-profile-mic-arm', img: 'images/bm88.jpg' },
        { role: 'Keebmat', name: 'KEEBMAT™ Premium Felt Edition (Medium Gray / 65%)', url: 'https://keebmat.com/', img: 'images/keebmat.jpg' },
      ],
    },
    {
      id: 'chair',
      idx: '06',
      label: 'CHAIR',
      items: [
        { role: 'Ergonomic Chair', name: 'Steelcase Gesture', url: 'https://jp.steelcase.com/products/gesture', img: 'images/gesture.jpg' },
      ],
    },
    {
      id: 'wishlist',
      idx: '07',
      label: 'WISH LIST',
      items: [
        { role: 'Keyboard Kit', name: 'NINX NX60OG', url: 'https://hypeshop.jp/collections/pcba-1/products/ninx-studio-nx60og', img: 'images/nx60og.jpg' },
        { role: 'Keyboard Case', name: 'TOFU60 3.0 HHKB Top & Bottom Case', url: 'https://kbdfans.cn/ja/products/tofu60-3-0', img: 'images/tofu60.jpg' },
        { role: 'LED Desk Light', name: 'LEDIC EXARM DIVA', url: 'https://www.amazon.co.jp/dp/B0C5X6DCDJ/', img: 'images/exarm-diva.jpg' },
        { role: 'Studio Monitor', name: 'Kali Audio LP-6 V2 (White)', url: 'https://www.amazon.co.jp/dp/B0HMVPMJP1', img: 'images/lp6v2.jpg' },
        { role: 'Headphones', name: 'audio-technica ATH-R70xa', url: 'https://www.audio-technica.co.jp/product/ATH-R70xa', img: 'images/r70xa.jpg' },
        { role: 'Smart Speaker', name: 'Apple HomePod mini 2', url: 'https://www.apple.com/jp/homepod-mini/', img: 'images/homepodmini.jpg' },
        { role: 'Smart Hub', name: 'Aqara Hub M3', url: 'https://www.aqara.com/jp/product/hub-m3/', img: 'images/hubm3.jpg' },
        { role: 'Smart Plug', name: 'IKEA GRILLPLATS スマートプラグ', url: 'https://www.ikea.com/jp/ja/p/grillplats-plug-smart-10624743', img: 'images/grillplats.jpg' },
        { role: 'Keyboard Cable', name: 'Braided (Utility Series)', url: 'https://wiredin.design/products/braided-utility-cable?variant=67755622301850', img: 'images/braided-utility-pearl-1-5m-silver.jpg' },
      ],
    },
  ];

  const LUNA_INSERTS = [
    { stage: 'INSERT 01 // MIC MODELING (BYPASSED)', name: 'UA Hemisphere Mic Modeling', params: 'State: Bypass / Target: SD-1 Dynamic', img: null },
    { stage: 'INSERT 02 // NOISE REDUCTION', name: 'Bertom Denoiser Classic', params: 'Threshold: -45.0 dB / 25Hz: -10.6 dB / 16kHz: -11.0 dB / HF BIAS: ON', img: 'images/luna_denoiser.png' },
    { stage: 'INSERT 03 // FET COMPRESSOR', name: 'Universal Audio 1176LN', params: 'Ratio: 4:1 / Attack: ~4 / Release: ~5', img: 'images/luna_1176.png' },
    { stage: 'INSERT 04 // ANALOG PREAMP COLOR', name: 'Waves Rogue Pre-Focus', params: 'Module: SILK / Bass Relief: ON', img: 'images/luna_prefocus.png' },
    { stage: 'INSERT 05 // DE-ESSER', name: 'Techivation T-De-Esser 2', params: 'Range: Hi-End / Threshold: -41.9 dB / Intensity: 4.0:1 / Sharpness: 10dB', img: 'images/luna_deesser.png' },
    { stage: 'INSERT 06 // PLATE REVERB', name: 'UA Pure Plate Reverb', params: 'Reverb Time: ~1.5s / Pre Delay: 0ms / Mix: Subtle (~18%)', img: 'images/luna_pureplate.png' },
  ];

  const tabsEl = document.getElementById('gear-tabs');
  const listEl = document.getElementById('gear-list');

  function renderGear(catId) {
    const cat = GEAR_DATA.find((c) => c.id === catId) || GEAR_DATA[0];

    tabsEl.querySelectorAll('.gear-tab').forEach((btn) => {
      const isCurrent = btn.dataset.id === cat.id;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', String(isCurrent));
    });

    listEl.innerHTML = cat.items
      .map(
        (item, i) => `
      <a class="gear-item" href="${item.url}" target="_blank" rel="noopener">
        <span class="gear-wm" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <img class="gear-thumb" src="${item.img}" alt="${item.name}" loading="lazy" />
        <div class="gear-info">
          <span class="gear-role">${item.role}</span>
          <span class="gear-name">${item.name}</span>
        </div>
        <span class="gear-arrow" aria-hidden="true">↗</span>
      </a>`
      )
      .join('');
  }

  GEAR_DATA.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gear-tab';
    btn.dataset.id = cat.id;
    btn.setAttribute('role', 'tab');
    btn.innerHTML = `<span class="tab-idx">${cat.idx} /</span><span>${cat.label} (${cat.items.length})</span>`;
    btn.addEventListener('click', () => renderGear(cat.id));
    tabsEl.appendChild(btn);
  });
  renderGear('pc');

  const jumpPc = document.getElementById('jump-pc-parts');
  if (jumpPc) jumpPc.addEventListener('click', () => renderGear('pc'));

  // Right Slide-in Native <dialog> for UA LUNA
  const dialog = document.getElementById('luna-dialog');
  const openBtn = document.getElementById('open-luna-dialog');
  const closeBtn = document.getElementById('close-luna-dialog');
  const chainEl = document.getElementById('luna-chain-list');

  if (chainEl) {
    chainEl.innerHTML = LUNA_INSERTS.map(
      (ins) => `
      <div class="luna-insert">
        <div>
          <span class="luna-insert-stage">${ins.stage}</span>
          <h4 class="luna-insert-name">${ins.name}</h4>
          <p class="luna-insert-params">${ins.params}</p>
        </div>
        ${ins.img ? `<img class="luna-insert-img" src="${ins.img}" alt="${ins.name}" />` : ''}
      </div>`
    ).join('');
  }

  if (dialog && closeBtn) {
    if (openBtn) openBtn.addEventListener('click', () => dialog.showModal());
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Left Side Rail Active State on Scroll
  const railLinks = Array.from(document.querySelectorAll('.rail-link'));
  const secIds = ['top', 'photography', 'gear', 'routing', 'videos'];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id || 'top';
        railLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.sec === id));
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  secIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // ==========================================================
  // DaVinci Resolve Style Node Graph Dynamic SVG Wiring
  // ==========================================================
  const CONNECTIONS = [
    // Network
    { from: 'modem-out', to: 'router-in', fromNode: 'modem', toNode: 'router', type: 'net', label: 'LAN' },
    { from: 'router-out', to: 'pc-in-lan', fromNode: 'router', toNode: 'pc', type: 'net', label: '10GbE' },
    // Input Devices
    { from: 'keychron-out', to: 'pc-in-usb1', fromNode: 'keychron', toNode: 'pc', type: 'net', label: 'USB Wired' },
    { from: 'akitsu-out', to: 'pc-in-lg1', fromNode: 'akitsu', toNode: 'pc', type: 'net', label: '8K Dongle' },
    { from: 'mxmaster-out', to: 'pc-in-lg2', fromNode: 'mxmaster', toNode: 'pc', type: 'net', label: 'Logi Bolt' },
    { from: 'vader-out', to: 'pc-in-usb2', fromNode: 'vader', toNode: 'pc', type: 'net', label: 'USB Wired' },
    // Displays
    { from: 'pc-out-dp', to: 'mon-main-in', fromNode: 'pc', toNode: 'mon-main', type: 'vid', label: 'DisplayPort' },
    { from: 'pc-out-hdmi', to: 'mon-sub-in', fromNode: 'pc', toNode: 'mon-sub', type: 'vid', label: 'HDMI' },
    // Audio Chain
    { from: 'pc-out-usb', to: 'topping-in-usb', fromNode: 'pc', toNode: 'topping', type: 'aud', label: 'USB' },
    { from: 'sd1-out', to: 'topping-in-xlr', fromNode: 'sd1', toNode: 'topping', type: 'aud', label: 'XLR', loopOut: true },
    { from: 'topping-out-ana', to: 'technics-in', fromNode: 'topping', toNode: 'technics', type: 'aud', label: 'Analog' },
    { from: 'topping-out-spdif', to: 'yamaha-in', fromNode: 'topping', toNode: 'yamaha', type: 'aud', label: 'SPDIF' },
    { from: 'yamaha-out', to: 'meze-in', fromNode: 'yamaha', toNode: 'meze', type: 'aud', label: 'Analog', loopDown: true },
  ];

  function drawNodeWires() {
    const canvas = document.getElementById('node-graph-canvas');
    const svg = document.getElementById('node-wires-svg');
    if (!canvas || !svg) return;

    const cRect = canvas.getBoundingClientRect();
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    // Arrowhead markers
    const defs = document.createElementNS(NS, 'defs');
    [
      { id: 'arr-net', color: '#94a3b8' },
      { id: 'arr-vid', color: '#38bdf8' },
      { id: 'arr-aud', color: '#fcee0a' },
    ].forEach((m) => {
      const marker = document.createElementNS(NS, 'marker');
      marker.setAttribute('id', m.id);
      marker.setAttribute('viewBox', '0 0 10 10');
      marker.setAttribute('refX', '8');
      marker.setAttribute('refY', '5');
      marker.setAttribute('markerWidth', '6');
      marker.setAttribute('markerHeight', '6');
      marker.setAttribute('orient', 'auto-start-reverse');
      const poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute('points', '0,1 10,5 0,9');
      poly.setAttribute('fill', m.color);
      marker.appendChild(poly);
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    // Helper: Orthogonal Blueprint polyline with smooth rounded 90-degree fillet bends (gameheads.gg style)
    function buildFilletPath(pts, radius = 8) {
      if (pts.length < 2) return '';
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const next = pts[i + 1];
        const v1x = curr[0] - prev[0];
        const v1y = curr[1] - prev[1];
        const v2x = next[0] - curr[0];
        const v2y = next[1] - curr[1];
        const len1 = Math.hypot(v1x, v1y);
        const len2 = Math.hypot(v2x, v2y);
        const r = Math.min(radius, len1 * 0.45, len2 * 0.45);
        if (r > 0.5) {
          const p1x = curr[0] - (v1x / len1) * r;
          const p1y = curr[1] - (v1y / len1) * r;
          const p2x = curr[0] + (v2x / len2) * r;
          const p2y = curr[1] + (v2y / len2) * r;
          d += ` L ${p1x} ${p1y} Q ${curr[0]} ${curr[1]} ${p2x} ${p2y}`;
        } else {
          d += ` L ${curr[0]} ${curr[1]}`;
        }
      }
      const last = pts[pts.length - 1];
      d += ` L ${last[0]} ${last[1]}`;
      return d;
    }

    const NODE_SPECS = {
      modem: { badge: 'NET', title: 'Modem', inTxt: 'ISP Optical Line', outTxt: 'LAN → Router' },
      router: { badge: 'NET', title: 'Router', inTxt: 'LAN (Modem)', outTxt: '10GbE LAN → Main PC' },
      keychron: { badge: 'INPUT', title: 'Keychron Q9 Plus', inTxt: 'Manual Input', outTxt: 'USB Wired → Main PC' },
      akitsu: { badge: 'INPUT', title: 'Arbiter Studio AKITSU', inTxt: '8K Wireless', outTxt: '8K Dongle → Lightning Gaming' },
      mxmaster: { badge: 'INPUT', title: 'MX Master 3S', inTxt: 'Wireless', outTxt: 'Logi Bolt → Lightning Gaming' },
      vader: { badge: 'INPUT', title: 'Flydigi VADER4 PRO', inTxt: 'Controller', outTxt: 'USB Wired → Main PC' },
      pc: { badge: 'CORE', title: 'Main PC (Central Hub)', inTxt: '10GbE + 4x Input Devices', outTxt: 'DP + HDMI + USB (Audio)' },
      'mon-main': { badge: 'DISPLAY', title: 'Main Monitor (34" UWQHD)', inTxt: 'DisplayPort (240Hz)', outTxt: 'Visual Output' },
      'mon-sub': { badge: 'DISPLAY', title: 'Sub Monitor (LG WOLED)', inTxt: 'HDMI (280Hz)', outTxt: 'Visual Output' },
      sd1: { badge: 'AUDIO', title: 'Universal Audio SD-1', inTxt: 'Voice Capture', outTxt: 'XLR → TOPPING IN 1L' },
      topping: { badge: 'AUDIO', title: 'TOPPING E2×2 OTG', inTxt: 'USB (PC) + XLR (SD-1)', outTxt: 'Analog (TZ700) + SPDIF (RX-V6A)' },
      technics: { badge: 'AUDIO', title: 'Technics EAH-TZ700', inTxt: 'Analog (TOPPING)', outTxt: 'Direct Monitor Earphones' },
      yamaha: { badge: 'AUDIO', title: 'YAMAHA RX-V6A', inTxt: 'SPDIF (TOPPING)', outTxt: 'Analog → Meze 99 Classics' },
      meze: { badge: 'AUDIO', title: 'Meze Audio 99 Classics', inTxt: 'Analog (YAMAHA RX-V6A)', outTxt: 'Headphones Output' },
    };

    const wireEls = [];

    // Lane offsets so parallel orthogonal traces stay crisply separated like an AIC schematic
    const laneShift = {
      'router-out': 0,
      'keychron-out': -14,
      'akitsu-out': -4,
      'mxmaster-out': 6,
      'vader-out': 16,
      'pc-out-dp': -8,
      'pc-out-hdmi': 8,
      'pc-out-usb': 0,
      'topping-out-ana': -6,
      'topping-out-spdif': 6,
    };

    CONNECTIONS.forEach((conn) => {
      const p1El = canvas.querySelector(`[data-port="${conn.from}"]`);
      const p2El = canvas.querySelector(`[data-port="${conn.to}"]`);
      if (!p1El || !p2El) return;

      const r1 = p1El.getBoundingClientRect();
      const r2 = p2El.getBoundingClientRect();
      const x1 = r1.left - cRect.left + r1.width * 0.5;
      const y1 = r1.top - cRect.top + r1.height * 0.5;
      const x2 = r2.left - cRect.left + r2.width * 0.5;
      const y2 = r2.top - cRect.top + r2.height * 0.5;

      let pts = [];
      let lx = (x1 + x2) * 0.5;
      let ly = (y1 + y2) * 0.5;

      if (conn.loopOut) {
        const midY = 352;
        const rightX = x1 + 22;
        const leftX = x2 - 22;
        pts = [[x1, y1], [rightX, y1], [rightX, midY], [leftX, midY], [leftX, y2], [x2, y2]];
        lx = (rightX + leftX) * 0.5;
        ly = midY;
      } else if (conn.loopDown) {
        const midY = 492;
        const rightX = x1 + 16;
        const leftX = x2 - 18;
        pts = [[x1, y1], [rightX, y1], [rightX, midY], [leftX, midY], [leftX, y2], [x2, y2]];
        lx = (rightX + leftX) * 0.5;
        ly = midY;
      } else if (Math.abs(y2 - y1) < 3) {
        pts = [[x1, y1], [x2, y2]];
        lx = (x1 + x2) * 0.5;
        ly = y1;
      } else {
        const shift = laneShift[conn.from] || 0;
        const midX = (x1 + x2) * 0.5 + shift;
        pts = [[x1, y1], [midX, y1], [midX, y2], [x2, y2]];
        lx = midX;
        ly = (y1 + y2) * 0.5;
      }

      const d = buildFilletPath(pts, 8);

      // Conveyor-style Ribbon Backing for Audio & Display paths
      let ribbon = null;
      if (conn.type === 'aud' || conn.type === 'vid') {
        ribbon = document.createElementNS(NS, 'path');
        ribbon.setAttribute('d', d);
        ribbon.setAttribute('class', `ng-ribbon ng-ribbon--${conn.type}`);
        svg.appendChild(ribbon);
      }

      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', `ng-wire ng-wire--${conn.type}`);
      path.setAttribute('marker-end', `url(#arr-${conn.type})`);
      path.dataset.fromNode = conn.fromNode;
      path.dataset.toNode = conn.toNode;
      svg.appendChild(path);

      // Signal label pill on wire
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `ng-wire-label ng-wire-label--${conn.type}`);
      const w = conn.label.length * 6.5 + 14;
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', String(lx - w * 0.5));
      rect.setAttribute('y', String(ly - 9));
      rect.setAttribute('width', String(w));
      rect.setAttribute('height', '18');
      rect.setAttribute('class', 'ng-wire-label-bg');
      const text = document.createElementNS(NS, 'text');
      text.setAttribute('x', String(lx));
      text.setAttribute('y', String(ly));
      text.setAttribute('class', 'ng-wire-label-text');
      text.textContent = conn.label;
      g.appendChild(rect);
      g.appendChild(text);
      svg.appendChild(g);

      wireEls.push({ path, ribbon, labelGroup: g, conn });
    });

    // Layer Filter & Label Toggle
    const nodes = Array.from(canvas.querySelectorAll('.dr-node'));
    let activeLayer = 'all';
    let showLabels = true;

    function applyLayerFilter() {
      const layerNodeMap = {
        aud: new Set(['pc', 'sd1', 'topping', 'technics', 'yamaha', 'meze']),
        vid: new Set(['pc', 'mon-main', 'mon-sub']),
        net: new Set(['modem', 'router', 'keychron', 'akitsu', 'mxmaster', 'vader', 'pc']),
      };
      wireEls.forEach(({ path, ribbon, labelGroup, conn }) => {
        const hit = activeLayer === 'all' || conn.type === activeLayer;
        path.classList.toggle('is-dimmed', !hit);
        path.classList.toggle('is-active', activeLayer !== 'all' && hit);
        if (ribbon) {
          ribbon.classList.toggle('is-dimmed', !hit);
          ribbon.classList.toggle('is-active', activeLayer !== 'all' && hit);
        }
        labelGroup.classList.toggle('is-hidden', !showLabels);
        labelGroup.classList.toggle('is-dimmed', !hit);
      });
      nodes.forEach((n) => {
        const hit = activeLayer === 'all' || (layerNodeMap[activeLayer] && layerNodeMap[activeLayer].has(n.dataset.node));
        n.classList.toggle('is-dimmed', !hit);
        n.classList.remove('is-highlighted');
      });
    }

    document.querySelectorAll('.bp-btn[data-layer]').forEach((btn) => {
      btn.onclick = () => {
        activeLayer = btn.dataset.layer;
        document.querySelectorAll('.bp-btn[data-layer]').forEach((b) => b.classList.toggle('is-active', b === btn));
        applyLayerFilter();
      };
    });

    const lblBtn = document.getElementById('bp-toggle-labels');
    if (lblBtn) {
      lblBtn.onclick = () => {
        showLabels = !showLabels;
        lblBtn.classList.toggle('is-active', showLabels);
        lblBtn.textContent = showLabels ? 'LABELS: ON' : 'LABELS: OFF';
        applyLayerFilter();
      };
    }

    // Hover highlighting + Floating Spec Inspector
    const inspBadge = document.getElementById('bp-insp-badge');
    const inspTitle = document.getElementById('bp-insp-title');
    const inspBody = document.getElementById('bp-insp-body');

    nodes.forEach((node) => {
      node.onmouseenter = () => {
        const id = node.dataset.node;
        const connectedNodes = new Set([id]);
        wireEls.forEach(({ path, ribbon, labelGroup, conn }) => {
          const hit = conn.fromNode === id || conn.toNode === id;
          path.classList.toggle('is-active', hit);
          path.classList.toggle('is-dimmed', !hit);
          if (ribbon) {
            ribbon.classList.toggle('is-active', hit);
            ribbon.classList.toggle('is-dimmed', !hit);
          }
          labelGroup.classList.toggle('is-dimmed', !hit);
          if (hit) {
            connectedNodes.add(conn.fromNode);
            connectedNodes.add(conn.toNode);
          }
        });
        nodes.forEach((n) => {
          const hit = connectedNodes.has(n.dataset.node);
          n.classList.toggle('is-highlighted', hit);
          n.classList.toggle('is-dimmed', !hit);
        });

        const spec = NODE_SPECS[id];
        if (spec && inspBadge && inspTitle && inspBody) {
          inspBadge.textContent = spec.badge;
          inspTitle.textContent = spec.title;
          inspBody.innerHTML = `<span>IN: ${spec.inTxt}</span><span>OUT: ${spec.outTxt}</span>`;
        }
      };
      node.onmouseleave = () => {
        applyLayerFilter();
        if (inspBadge && inspTitle && inspBody) {
          inspBadge.textContent = 'READY';
          inspTitle.textContent = 'Hover any node to inspect';
          inspBody.innerHTML = '<span>IN: —</span><span>OUT: —</span>';
        }
      };
    });

    applyLayerFilter();
  }

  drawNodeWires();
  window.addEventListener('resize', drawNodeWires);
})();
