/**
 * Endfield AIC Blueprint Canvas 2D Renderer (Desktop 35×21 Horizontal + Mobile 16×42 Vertical)
 * - PC（> 768px）：横長 35×21 タイルグリッド（5×3 統一モジュール + 8×11 コア）
 * - スマホ（<= 768px）：縦長 16×42 タイルグリッド（横スクロール不要・上から下へ流れる縦型設計図）
 */
(() => {
  const DESKTOP_LAYOUT = {
    cols: 35,
    rows: 21,
    cell: 29,
    pad: 12,
    summary: 'GRID: 35×21 · UNIFORM 5×3 MODULES',
    zones: [
      { label: '01 // NETWORK', col: 0.5, row: 0.3, w: 12.0, h: 4.1, fill: 'rgba(148,163,184,0.05)', stroke: 'rgba(148,163,184,0.28)', pillBg: 'rgba(148,163,184,0.25)', pillFg: '#e2e8f0' },
      { label: '02 // INPUT DEVICES', col: 0.5, row: 4.6, w: 6.0, h: 15.9, fill: 'rgba(148,163,184,0.04)', stroke: 'rgba(148,163,184,0.24)', pillBg: 'rgba(148,163,184,0.22)', pillFg: '#e2e8f0' },
      { label: '03 // CORE HUB', col: 12.5, row: 4.3, w: 9.0, h: 12.2, fill: 'rgba(234,179,8,0.04)', stroke: 'rgba(234,179,8,0.35)', pillBg: 'rgba(234,179,8,0.24)', pillFg: '#facc15', dashed: true },
      { label: '04 // DISPLAYS', col: 22.5, row: 0.3, w: 6.0, h: 8.1, fill: 'rgba(34,211,238,0.05)', stroke: 'rgba(34,211,238,0.32)', pillBg: 'rgba(34,211,238,0.22)', pillFg: '#67e8f9' },
      { label: '05 // AUDIO CHAIN', col: 22.5, row: 8.6, w: 12.0, h: 11.9, fill: 'rgba(245,158,11,0.05)', stroke: 'rgba(245,158,11,0.34)', pillBg: 'rgba(245,158,11,0.24)', pillFg: '#fbbf24' },
    ],
    nodes: [
      { id: 'modem', layer: 'net', col: 1, row: 1, w: 5, h: 3, name: 'Modem', sub: 'Internet Uplink', badge: 'WAN', tierColor: '#9ca3af', url: null, inTxt: 'ISP Optical', outTxt: 'LAN → Router' },
      { id: 'router', layer: 'net', col: 7, row: 1, w: 5, h: 3, name: 'Router', sub: 'Local Network', badge: '10G', tierColor: '#9ca3af', url: null, inTxt: 'LAN (Modem)', outTxt: '10GbE → Main PC' },
      { id: 'keychron', layer: 'net', col: 1, row: 5, w: 5, h: 3, name: 'Keychron Q9', sub: 'Keyboard', badge: 'KB', tierColor: '#9ca3af', url: 'https://keychron.co.jp/products/keychron-q9-qmk-custom-mechanical-keyboard-us-ansi-layout?variant=42804347011243', inTxt: 'Manual Input', outTxt: 'USB Wired → Main PC' },
      { id: 'akitsu', layer: 'net', col: 1, row: 9, w: 5, h: 3, name: 'AKITSU 8K', sub: 'Wireless Mouse', badge: '8K', tierColor: '#60a5fa', url: 'https://arbiterstudio.com/products/akitsu-carbon-fiber-8k-wireless-gaming-mouse', inTxt: '8K Wireless', outTxt: '8K Dongle → Main PC' },
      { id: 'mxmaster', layer: 'net', col: 1, row: 13, w: 5, h: 3, name: 'MX Master 3S', sub: 'Productivity', badge: 'LOGI', tierColor: '#9ca3af', url: 'https://www.logicool.co.jp/ja-jp/products/mice/mx-master-3s.html', inTxt: 'Wireless', outTxt: 'Logi Bolt → Main PC' },
      { id: 'vader', layer: 'net', col: 1, row: 17, w: 5, h: 3, name: 'VADER4 PRO', sub: 'Gamepad', badge: 'PAD', tierColor: '#9ca3af', url: 'https://www.scythe.co.jp/category/product/gaming-accessories/gamepad/vader4pro/', inTxt: 'Controller', outTxt: 'USB Wired → Main PC' },
      { id: 'pc', layer: 'core', col: 13, row: 5, w: 8, h: 11, name: 'Main PC', sub: 'Ryzen 7 9700X · RX 9070 XT', badge: 'CORE', tierColor: '#facc15', url: '#gear', isCore: true, inTxt: '10GbE + 4× Input', outTxt: 'DP + HDMI + USB Audio' },
      { id: 'mon-main', layer: 'vid', col: 23, row: 1, w: 5, h: 3, name: 'Main Monitor', sub: '34" UWQHD 240Hz', badge: 'DP', tierColor: '#22d3ee', url: 'https://www.amazon.co.jp/dp/B0DZ6LG8PZ', inTxt: 'DisplayPort (Main PC)', outTxt: 'Primary Visual' },
      { id: 'mon-sub', layer: 'vid', col: 23, row: 5, w: 5, h: 3, name: 'Sub Monitor', sub: 'LG 27" WOLED', badge: 'HDMI', tierColor: '#22d3ee', url: 'https://www.lg.com/jp/monitors/gaming-monitors/27gx700a-b/', inTxt: 'HDMI (Main PC)', outTxt: 'Secondary Visual' },
      { id: 'sd1', layer: 'aud', col: 23, row: 9, w: 5, h: 3, name: 'UA SD-1', sub: 'Dynamic Mic', badge: 'MIC', tierColor: '#f59e0b', url: 'https://www.amazon.co.jp/dp/B0B8VGY3M7', inTxt: 'Voice Capture', outTxt: 'XLR → TOPPING IN 1L' },
      { id: 'topping', layer: 'aud', col: 23, row: 14, w: 5, h: 3, name: 'TOPPING E2×2', sub: 'Audio Interface', badge: 'I/F', tierColor: '#facc15', url: 'https://topping.pro/e2x2-otg/', inTxt: 'USB (PC) + XLR (SD-1)', outTxt: 'Analog (TZ700) + SPDIF (RX-V6A)' },
      { id: 'technics', layer: 'aud', col: 29, row: 9, w: 5, h: 3, name: 'Technics', sub: 'EAH-TZ700', badge: 'IEM', tierColor: '#f59e0b', url: 'https://jp.technics.com/products/tz700/', inTxt: 'Analog (TOPPING)', outTxt: 'Direct Monitor' },
      { id: 'yamaha', layer: 'aud', col: 29, row: 13, w: 5, h: 3, name: 'YAMAHA RX-V6A', sub: 'AV Receiver', badge: 'AMP', tierColor: '#a855f7', url: 'https://jp.yamaha.com/products/audio_visual/av_receivers_amps/rx-v6a/index.html', inTxt: 'SPDIF (TOPPING)', outTxt: 'Analog → Meze 99' },
      { id: 'meze', layer: 'aud', col: 29, row: 17, w: 5, h: 3, name: 'Meze Audio', sub: '99 Classics', badge: 'HP', tierColor: '#f59e0b', url: 'https://mezeaudio.jp/99-classics/', inTxt: 'Analog (RX-V6A)', outTxt: 'Headphones Output' },
    ],
    routes: [
      { from: 'modem', to: 'router', layer: 'net', kind: 'pipe-net', label: 'LAN', labelAt: 1, cells: [[5,2],[6,2],[7,2]] },
      { from: 'router', to: 'pc', layer: 'net', kind: 'pipe-net', label: '10GbE', labelAt: 2, cells: [[11,2],[12,2],[13,2],[14,2],[15,2],[15,3],[15,4],[15,5]] },
      { from: 'keychron', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'USB', labelAt: 3, cells: [[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],[11,6],[12,6],[13,6]] },
      { from: 'akitsu', to: 'pc', layer: 'net', kind: 'pipe-net', label: '8K', labelAt: 3, cells: [[5,10],[6,10],[7,10],[8,10],[9,10],[10,10],[11,10],[12,10],[13,10]] },
      { from: 'mxmaster', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'Bolt', labelAt: 3, cells: [[5,14],[6,14],[7,14],[8,14],[9,14],[10,14],[10,13],[11,13],[12,13],[13,13]] },
      { from: 'vader', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'USB', labelAt: 3, cells: [[5,18],[6,18],[7,18],[8,18],[9,18],[10,18],[11,18],[11,17],[11,16],[11,15],[12,15],[13,15]] },
      { from: 'pc', to: 'mon-main', layer: 'vid', kind: 'pipe-vid', label: 'DP', labelAt: 2, cells: [[20,6],[21,6],[21,5],[21,4],[21,3],[21,2],[22,2],[23,2]] },
      { from: 'pc', to: 'mon-sub', layer: 'vid', kind: 'pipe-vid', label: 'HDMI', labelAt: 1, cells: [[20,7],[21,7],[22,7],[23,7]] },
      { from: 'pc', to: 'topping', layer: 'aud', kind: 'belt', label: 'USB', labelAt: 1, cells: [[20,15],[21,15],[22,15],[23,15]] },
      { from: 'sd1', to: 'topping', layer: 'aud', kind: 'belt', label: 'XLR', labelAt: 1, cells: [[25,11],[25,12],[25,13],[25,14]] },
      { from: 'topping', to: 'technics', layer: 'aud', kind: 'belt', label: 'Analog', labelAt: 3, cells: [[27,14],[28,14],[28,13],[28,12],[28,11],[28,10],[29,10]] },
      { from: 'topping', to: 'yamaha', layer: 'aud', kind: 'belt', label: 'SPDIF', labelAt: 1, cells: [[27,15],[28,15],[29,15]] },
      { from: 'yamaha', to: 'meze', layer: 'aud', kind: 'belt', label: 'Analog', labelAt: 1, cells: [[31,15],[31,16],[31,17]] },
    ],
  };

  // スマホ縦長レイアウト（16×42 タイルグリッド：上から下へ信号が流れる設計図）
  const MOBILE_LAYOUT = {
    cols: 16,
    rows: 42,
    cell: 24,
    pad: 8,
    summary: 'GRID: 16×42 · VERTICAL PORTRAIT BLUEPRINT',
    zones: [
      { label: '01 // NETWORK', col: 0.5, row: 0.3, w: 15.0, h: 4.1, fill: 'rgba(148,163,184,0.05)', stroke: 'rgba(148,163,184,0.28)', pillBg: 'rgba(148,163,184,0.25)', pillFg: '#e2e8f0' },
      { label: '02 // INPUT DEVICES', col: 0.5, row: 5.2, w: 15.0, h: 8.2, fill: 'rgba(148,163,184,0.04)', stroke: 'rgba(148,163,184,0.24)', pillBg: 'rgba(148,163,184,0.22)', pillFg: '#e2e8f0' },
      { label: '03 // CORE HUB', col: 1.4, row: 13.4, w: 13.2, h: 10.1, fill: 'rgba(234,179,8,0.04)', stroke: 'rgba(234,179,8,0.35)', pillBg: 'rgba(234,179,8,0.24)', pillFg: '#facc15', dashed: true },
      { label: '04 // DISPLAYS', col: 0.5, row: 24.3, w: 15.0, h: 4.2, fill: 'rgba(34,211,238,0.05)', stroke: 'rgba(34,211,238,0.32)', pillBg: 'rgba(34,211,238,0.22)', pillFg: '#67e8f9' },
      { label: '05 // AUDIO CHAIN', col: 0.5, row: 29.2, w: 15.0, h: 12.3, fill: 'rgba(245,158,11,0.05)', stroke: 'rgba(245,158,11,0.34)', pillBg: 'rgba(245,158,11,0.24)', pillFg: '#fbbf24' },
    ],
    nodes: [
      // 01 Network
      { id: 'modem', layer: 'net', col: 1, row: 1, w: 5, h: 3, name: 'Modem', sub: 'Uplink', badge: 'WAN', tierColor: '#9ca3af', url: null, inTxt: 'ISP Optical', outTxt: 'LAN → Router' },
      { id: 'router', layer: 'net', col: 10, row: 1, w: 5, h: 3, name: 'Router', sub: 'Local LAN', badge: '10G', tierColor: '#9ca3af', url: null, inTxt: 'LAN (Modem)', outTxt: '10GbE → Main PC' },
      // 02 Input Devices (2×2)
      { id: 'keychron', layer: 'net', col: 1, row: 6, w: 5, h: 3, name: 'Keychron Q9', sub: 'Keyboard', badge: 'KB', tierColor: '#9ca3af', url: 'https://keychron.co.jp/products/keychron-q9-qmk-custom-mechanical-keyboard-us-ansi-layout?variant=42804347011243', inTxt: 'Manual Input', outTxt: 'USB Wired → Main PC' },
      { id: 'akitsu', layer: 'net', col: 10, row: 6, w: 5, h: 3, name: 'AKITSU 8K', sub: 'Mouse', badge: '8K', tierColor: '#60a5fa', url: 'https://arbiterstudio.com/products/akitsu-carbon-fiber-8k-wireless-gaming-mouse', inTxt: '8K Wireless', outTxt: '8K Dongle → Main PC' },
      { id: 'mxmaster', layer: 'net', col: 1, row: 10, w: 5, h: 3, name: 'MX Master 3S', sub: 'Mouse', badge: 'LOGI', tierColor: '#9ca3af', url: 'https://www.logicool.co.jp/ja-jp/products/mice/mx-master-3s.html', inTxt: 'Wireless', outTxt: 'Logi Bolt → Main PC' },
      { id: 'vader', layer: 'net', col: 10, row: 10, w: 5, h: 3, name: 'VADER4 PRO', sub: 'Gamepad', badge: 'PAD', tierColor: '#9ca3af', url: 'https://www.scythe.co.jp/category/product/gaming-accessories/gamepad/vader4pro/', inTxt: 'Controller', outTxt: 'USB Wired → Main PC' },
      // 03 Core Hub (12×9)
      { id: 'pc', layer: 'core', col: 2, row: 14, w: 12, h: 9, name: 'Main PC', sub: 'Ryzen 7 9700X · RX 9070 XT', badge: 'CORE', tierColor: '#facc15', url: '#gear', isCore: true, inTxt: '10GbE + 4× Input', outTxt: 'DP + HDMI + USB Audio' },
      // 04 Displays (左右並び)
      { id: 'mon-main', layer: 'vid', col: 1, row: 25, w: 5, h: 3, name: 'Main Monitor', sub: '34" 240Hz', badge: 'DP', tierColor: '#22d3ee', url: 'https://www.amazon.co.jp/dp/B0DZ6LG8PZ', inTxt: 'DisplayPort (Main PC)', outTxt: 'Primary Visual' },
      { id: 'mon-sub', layer: 'vid', col: 10, row: 25, w: 5, h: 3, name: 'Sub Monitor', sub: 'LG WOLED', badge: 'HDMI', tierColor: '#22d3ee', url: 'https://www.lg.com/jp/monitors/gaming-monitors/27gx700a-b/', inTxt: 'HDMI (Main PC)', outTxt: 'Secondary Visual' },
      // 05 Audio Chain
      { id: 'topping', layer: 'aud', col: 1, row: 30, w: 5, h: 3, name: 'TOPPING E2×2', sub: 'Interface', badge: 'I/F', tierColor: '#facc15', url: 'https://topping.pro/e2x2-otg/', inTxt: 'USB (PC) + XLR (SD-1)', outTxt: 'Analog (TZ700) + SPDIF (RX-V6A)' },
      { id: 'sd1', layer: 'aud', col: 10, row: 30, w: 5, h: 3, name: 'UA SD-1', sub: 'Dynamic Mic', badge: 'MIC', tierColor: '#f59e0b', url: 'https://www.amazon.co.jp/dp/B0B8VGY3M7', inTxt: 'Voice Capture', outTxt: 'XLR → TOPPING IN 1L' },
      { id: 'technics', layer: 'aud', col: 1, row: 35, w: 5, h: 3, name: 'Technics', sub: 'EAH-TZ700', badge: 'IEM', tierColor: '#f59e0b', url: 'https://jp.technics.com/products/tz700/', inTxt: 'Analog (TOPPING)', outTxt: 'Direct Monitor' },
      { id: 'yamaha', layer: 'aud', col: 10, row: 34, w: 5, h: 3, name: 'YAMAHA', sub: 'RX-V6A', badge: 'AMP', tierColor: '#a855f7', url: 'https://jp.yamaha.com/products/audio_visual/av_receivers_amps/rx-v6a/index.html', inTxt: 'SPDIF (TOPPING)', outTxt: 'Analog → Meze 99' },
      { id: 'meze', layer: 'aud', col: 10, row: 38, w: 5, h: 3, name: 'Meze Audio', sub: '99 Classics', badge: 'HP', tierColor: '#f59e0b', url: 'https://mezeaudio.jp/99-classics/', inTxt: 'Analog (RX-V6A)', outTxt: 'Headphones Output' },
    ],
    routes: [
      // Network
      { from: 'modem', to: 'router', layer: 'net', kind: 'pipe-net', label: 'LAN', labelAt: 2, cells: [[5,2],[6,2],[7,2],[8,2],[9,2],[10,2]] },
      { from: 'router', to: 'pc', layer: 'net', kind: 'pipe-net', label: '10GbE', labelAt: 5, cells: [[12,3],[12,4],[11,4],[10,4],[9,4],[8,4],[8,5],[8,6],[8,7],[8,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14]] },
      // Input -> Main PC (Keychron=col 7, MX Master=col 6, AKITSU=col 9, VADER=col 12 で完全分離＆全連続)
      { from: 'keychron', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'USB', labelAt: 3, cells: [[5,7],[6,7],[7,7],[7,8],[7,9],[7,10],[7,11],[7,12],[7,13],[7,14]] },
      { from: 'mxmaster', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'Bolt', labelAt: 2, cells: [[5,11],[6,11],[6,12],[6,13],[6,14]] },
      { from: 'akitsu', to: 'pc', layer: 'net', kind: 'pipe-net', label: '8K', labelAt: 2, cells: [[10,7],[9,7],[9,8],[9,9],[9,10],[9,11],[9,12],[9,13],[9,14]] },
      { from: 'vader', to: 'pc', layer: 'net', kind: 'pipe-net', label: 'USB', labelAt: 1, cells: [[12,12],[12,13],[12,14]] },
      // Main PC -> Displays (col:5 を通すことで 04 // DISPLAYS ピルと重ならない)
      { from: 'pc', to: 'mon-main', layer: 'vid', kind: 'pipe-vid', label: 'DP', labelAt: 1, cells: [[5,22],[5,23],[5,24],[5,25]] },
      { from: 'pc', to: 'mon-sub', layer: 'vid', kind: 'pipe-vid', label: 'HDMI', labelAt: 1, cells: [[12,22],[12,23],[12,24],[12,25]] },
      // Audio Chain (60%幅イエローベルト！中央 col 7 を縦貫して TOPPING へ)
      { from: 'pc', to: 'topping', layer: 'aud', kind: 'belt', label: 'USB', labelAt: 4, cells: [[7,22],[7,23],[7,24],[7,25],[7,26],[7,27],[7,28],[7,29],[6,29],[5,29],[4,29],[4,30]] },
      { from: 'sd1', to: 'topping', layer: 'aud', kind: 'belt', label: 'XLR', labelAt: 2, cells: [[10,31],[9,31],[8,31],[7,31],[6,31],[5,31]] },
      { from: 'topping', to: 'technics', layer: 'aud', kind: 'belt', label: 'Analog', labelAt: 1, cells: [[3,32],[3,33],[3,34],[3,35]] },
      { from: 'topping', to: 'yamaha', layer: 'aud', kind: 'belt', label: 'SPDIF', labelAt: 4, cells: [[5,32],[5,33],[6,33],[7,33],[8,33],[9,33],[10,33],[11,33],[12,33],[12,34]] },
      { from: 'yamaha', to: 'meze', layer: 'aud', kind: 'belt', label: 'Analog', labelAt: 1, cells: [[12,36],[12,37],[12,38]] },
    ],
  };

  function initBlueprintCanvas() {
    const canvas = document.getElementById('bp-grid-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const inspBadge = document.getElementById('bp-insp-badge');
    const inspTitle = document.getElementById('bp-insp-title');
    const inspBody = document.getElementById('bp-insp-body');
    const lunaDialog = document.getElementById('luna-dialog');

    let activeLayer = 'all';
    let showLabels = true;
    let hoveredNode = null;
    let isMobileMode = window.innerWidth <= 768;
    let layout = isMobileMode ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
    let logicalW = 0;
    let logicalH = 0;
    let dpr = 1;

    function setupLayout() {
      isMobileMode = window.innerWidth <= 768;
      layout = isMobileMode ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
      logicalW = layout.cols * layout.cell + layout.pad * 2;
      logicalH = layout.rows * layout.cell + layout.pad * 2;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = logicalW * dpr;
      canvas.height = logicalH * dpr;
      if (isMobileMode) {
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
      } else {
        canvas.style.width = `${logicalW}px`;
        canvas.style.height = `${logicalH}px`;
      }
      hoveredNode = null;
      resetInspector();
    }

    function resetInspector() {
      if (inspBadge && inspTitle && inspBody) {
        inspBadge.textContent = 'BLUEPRINT';
        inspTitle.textContent = isMobileMode ? 'Tap block to open / inspect' : 'Hover any block to inspect';
        inspBody.innerHTML = `<span>${layout.summary}</span><span>AUDIO: 60% BELT · DISPLAY/NET: 32% PIPE</span>`;
      }
    }

    setupLayout();

    const cx = (col) => layout.pad + col * layout.cell;
    const cy = (row) => layout.pad + row * layout.cell;

    function drawTileSegment(col, row, inDir, outDir, kind, dimmed, active) {
      const CELL = layout.cell;
      const x = cx(col);
      const y = cy(row);
      const isBelt = kind === 'belt';
      const gap = isBelt ? 0.2 : 0.34;
      const rIn = CELL * gap;
      const rOut = CELL * (1 - gap);

      let bodyColor = '#94a3b8';
      let railColor = '#475569';
      let arrowColor = '#f1f5f9';
      if (kind === 'belt') {
        bodyColor = active ? '#facc15' : '#eab308';
        railColor = '#713f12';
        arrowColor = '#fef9c3';
      } else if (kind === 'pipe-vid') {
        bodyColor = active ? '#67e8f9' : '#22d3ee';
        railColor = '#155e75';
        arrowColor = '#ecfeff';
      }

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.16 : 1.0;

      const isStraight = (inDir[0] === outDir[0] && inDir[1] === outDir[1]);

      if (isStraight) {
        const horiz = outDir[0] !== 0;
        if (isBelt) {
          ctx.fillStyle = railColor;
          if (horiz) ctx.fillRect(x, y + CELL * 0.13, CELL, CELL * 0.74);
          else ctx.fillRect(x + CELL * 0.13, y, CELL * 0.74, CELL);
        }
        ctx.fillStyle = bodyColor;
        if (horiz) ctx.fillRect(x, y + rIn, CELL, rOut - rIn);
        else ctx.fillRect(x + rIn, y, rOut - rIn, CELL);
      } else {
        const side1 = [-inDir[0], -inDir[1]];
        const side2 = [outDir[0], outDir[1]];
        const pivotX = x + (side1[0] + side2[0] > 0 ? CELL : 0);
        const pivotY = y + (side1[1] + side2[1] > 0 ? CELL : 0);

        const a1 = Math.atan2((y + CELL * 0.5 + side1[1] * CELL * 0.5) - pivotY, (x + CELL * 0.5 + side1[0] * CELL * 0.5) - pivotX);
        const a2 = Math.atan2((y + CELL * 0.5 + side2[1] * CELL * 0.5) - pivotY, (x + CELL * 0.5 + side2[0] * CELL * 0.5) - pivotX);

        let diff = a2 - a1;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const ccw = diff < 0;

        if (isBelt) {
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, CELL * 0.87, a1, a2, ccw);
          ctx.arc(pivotX, pivotY, CELL * 0.13, a2, a1, !ccw);
          ctx.closePath();
          ctx.fillStyle = railColor;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(pivotX, pivotY, rOut, a1, a2, ccw);
        ctx.arc(pivotX, pivotY, rIn, a2, a1, !ccw);
        ctx.closePath();
        ctx.fillStyle = bodyColor;
        ctx.fill();
      }

      const offRatio = isBelt ? 0.24 : 0.2;
      const arrSize = CELL * (isBelt ? 0.22 : 0.17);
      const ax = x + CELL * 0.5 + outDir[0] * CELL * offRatio;
      const ay = y + CELL * 0.5 + outDir[1] * CELL * offRatio;
      const angle = Math.atan2(outDir[1], outDir[0]);

      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.fillStyle = arrowColor;
      ctx.beginPath();
      ctx.moveTo(arrSize * 0.65, 0);
      ctx.lineTo(-arrSize * 0.45, arrSize * 0.48);
      ctx.lineTo(-arrSize * 0.45, -arrSize * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    function drawPortChevron(col, row, dir, isInput, color, dimmed) {
      const CELL = layout.cell;
      const px = cx(col) + CELL * 0.5 + dir[0] * CELL * 0.25;
      const py = cy(row) + CELL * 0.5 + dir[1] * CELL * 0.25;
      const angle = Math.atan2(dir[1], dir[0]) + (isInput ? Math.PI : 0) + Math.PI * 0.5;
      const r = isMobileMode ? 4.4 : 5.2;

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.2 : 0.95;
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = isMobileMode ? 1.8 : 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, r * 0.25);
      ctx.lineTo(0, -r * 0.42);
      ctx.lineTo(r * 0.65, r * 0.25);
      ctx.stroke();
      ctx.restore();
    }

    function isNodeActive(node) {
      if (hoveredNode) {
        if (node.id === hoveredNode.id) return true;
        return layout.routes.some((r) => (r.from === hoveredNode.id && r.to === node.id) || (r.to === hoveredNode.id && r.from === node.id));
      }
      if (activeLayer === 'all') return true;
      if (node.id === 'pc') return true;
      return node.layer === activeLayer;
    }

    function isRouteActive(route) {
      if (hoveredNode) {
        return route.from === hoveredNode.id || route.to === hoveredNode.id;
      }
      return activeLayer === 'all' || route.layer === activeLayer;
    }

    function render() {
      const { cols: COLS, rows: ROWS, cell: CELL, pad: PAD } = layout;
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. 背景
      ctx.fillStyle = '#101012';
      ctx.fillRect(0, 0, logicalW, logicalH);
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(PAD, PAD, COLS * CELL, ROWS * CELL);

      // 2. 極細スクエアグリッド（0.5px, #333333）
      ctx.beginPath();
      for (let c = 0; c <= COLS; c++) {
        const x = Math.floor(cx(c)) + 0.5;
        ctx.moveTo(x, PAD);
        ctx.lineTo(x, PAD + ROWS * CELL);
      }
      for (let r = 0; r <= ROWS; r++) {
        const y = Math.floor(cy(r)) + 0.5;
        ctx.moveTo(PAD, y);
        ctx.lineTo(PAD + COLS * CELL, y);
      }
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // 3. ゾーン半透明オーバーレイ
      layout.zones.forEach((z) => {
        const x = cx(z.col);
        const y = cy(z.row);
        const w = z.w * CELL;
        const h = z.h * CELL;
        ctx.save();
        ctx.fillStyle = z.fill;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = z.stroke;
        ctx.lineWidth = 1;
        if (z.dashed) ctx.setLineDash([5, 4]);
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        ctx.setLineDash([]);

        ctx.font = `700 ${isMobileMode ? 9 : 10}px "Space Grotesk", sans-serif`;
        const tw = ctx.measureText(z.label).width;
        ctx.fillStyle = z.pillBg;
        ctx.fillRect(x, y, tw + 12, 15);
        ctx.fillStyle = z.pillFg;
        ctx.textBaseline = 'middle';
        ctx.fillText(z.label, x + 6, y + 8);
        ctx.restore();
      });

      // 4. 外周イエローフレーム + シアン三角ティック
      ctx.strokeStyle = 'rgba(255, 200, 0, 0.6)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(PAD, PAD, COLS * CELL, ROWS * CELL);

      ctx.fillStyle = 'rgba(103, 232, 249, 0.65)';
      for (let c = 1; c < COLS; c += 2) {
        const tx = cx(c) + CELL * 0.5;
        ctx.beginPath();
        ctx.moveTo(tx, PAD - 2);
        ctx.lineTo(tx - 3, PAD - 6);
        ctx.lineTo(tx + 3, PAD - 6);
        ctx.closePath();
        ctx.fill();
        const by = PAD + ROWS * CELL;
        ctx.beginPath();
        ctx.moveTo(tx, by + 2);
        ctx.lineTo(tx - 3, by + 6);
        ctx.lineTo(tx + 3, by + 6);
        ctx.closePath();
        ctx.fill();
      }

      // 5. Ground層：機器ブロック
      layout.nodes.forEach((n) => {
        const active = isNodeActive(n);
        const isHov = hoveredNode && hoveredNode.id === n.id;
        const x = cx(n.col) + 1;
        const y = cy(n.row) + 1;
        const w = n.w * CELL - 2;
        const h = n.h * CELL - 2;

        ctx.save();
        ctx.globalAlpha = active ? 1.0 : 0.28;

        ctx.fillStyle = n.isCore ? '#14171f' : '#111111';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = isHov ? '#facc15' : (n.isCore ? '#facc15' : '#e2e8f0');
        ctx.lineWidth = n.isCore ? 1.5 : 1;
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

        if (n.isCore) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x + 1, y + 1, w - 2, 22);
          ctx.fillStyle = '#111317';
          ctx.font = '700 11px "Space Grotesk", sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText('CENTRAL HUB // MAIN PC', x + 10, y + 12);

          if (isMobileMode) {
            // モバイル横長コアレイアウト（左にCOREバッジ、右にスペック、下部にUA LUNAボタン）
            const midX = x + 46;
            const midY = y + 86;
            ctx.beginPath();
            ctx.arc(midX, midY, 22, 0, Math.PI * 2);
            ctx.fillStyle = '#2a2a2a';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#facc15';
            ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.font = '700 11px "Space Grotesk", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('CORE', midX, midY + 1);

            const specs = [
              ['CPU', 'Ryzen 7 9700X'],
              ['GPU', 'RX 9070 XT'],
              ['MB', 'B850 LiveMixer'],
              ['LAN', 'RTL8127 10GbE'],
            ];
            let sy = y + 52;
            specs.forEach(([k, v]) => {
              ctx.textAlign = 'left';
              ctx.fillStyle = 'rgba(226,232,240,0.55)';
              ctx.font = '700 10px "Space Grotesk", sans-serif';
              ctx.fillText(k, x + 84, sy);
              ctx.textAlign = 'right';
              ctx.fillStyle = '#f8fafc';
              ctx.font = '600 10px "Space Grotesk", sans-serif';
              ctx.fillText(v, x + w - 12, sy);
              sy += 22;
            });
          } else {
            const midX = x + w * 0.5;
            const midY = y + 84;
            ctx.beginPath();
            ctx.arc(midX, midY, 24, 0, Math.PI * 2);
            ctx.fillStyle = '#2a2a2a';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#facc15';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(midX, midY, 26.5, 0, Math.PI * 2);
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#1a1a1a';
            ctx.stroke();

            ctx.fillStyle = '#facc15';
            ctx.font = '700 12px "Space Grotesk", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('CORE', midX, midY + 1);

            const specs = [
              ['CPU', 'Ryzen 7 9700X'],
              ['GPU', 'RX 9070 XT'],
              ['MB', 'B850 LiveMixer'],
              ['LAN', 'RTL8127 10GbE'],
            ];
            let sy = y + 132;
            specs.forEach(([k, v]) => {
              ctx.textAlign = 'left';
              ctx.fillStyle = 'rgba(226,232,240,0.55)';
              ctx.font = '700 11px "Space Grotesk", sans-serif';
              ctx.fillText(k, x + 14, sy);
              ctx.textAlign = 'right';
              ctx.fillStyle = '#f8fafc';
              ctx.font = '600 11px "Space Grotesk", sans-serif';
              ctx.fillText(v, x + w - 14, sy);
              sy += 23;
            });
          }

          const bx = x + 12;
          const by = y + h - 52;
          const bw = w - 24;
          const bh = 38;
          ctx.fillStyle = '#1e2430';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(bx, by, 4, bh);
          ctx.strokeStyle = 'rgba(250,204,21,0.5)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

          ctx.textAlign = 'left';
          ctx.fillStyle = '#facc15';
          ctx.font = '700 9px "Space Grotesk", sans-serif';
          ctx.fillText('INTERNAL AUDIO FX (TAP)', bx + 11, by + 12);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 11px "Space Grotesk", sans-serif';
          ctx.fillText('UA LUNA → Loopback  >', bx + 11, by + 27);
        } else {
          // 5×3 統一モジュール
          const headH = isMobileMode ? 18 : 22;
          ctx.fillStyle = 'rgba(255,255,255,0.035)';
          ctx.fillRect(x + 1, y + 1, w - 2, headH);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#f1f5f9';
          ctx.font = `700 ${isMobileMode ? 10 : 11}px "Space Grotesk", "Noto Sans JP", sans-serif`;
          const titleLabel = n.url ? `${n.name} ↗` : n.name;
          ctx.fillText(titleLabel, x + w * 0.5, y + headH * 0.5 + 1);

          const badgeR = isMobileMode ? 11.5 : 14;
          const badgeX = x + w * 0.5;
          const badgeY = y + h * 0.54;

          ctx.beginPath();
          ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
          ctx.fillStyle = '#2a2a2a';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = n.tierColor;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(badgeX, badgeY, badgeR + 2, 0, Math.PI * 2);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#1a1a1a';
          ctx.stroke();

          ctx.fillStyle = '#f8fafc';
          ctx.font = `700 ${isMobileMode ? 8 : 9}px "Space Grotesk", sans-serif`;
          ctx.fillText(n.badge, badgeX, badgeY + 0.5);

          ctx.fillStyle = 'rgba(226,232,240,0.68)';
          ctx.font = `500 ${isMobileMode ? 9 : 10}px "Space Grotesk", "Noto Sans JP", sans-serif`;
          ctx.fillText(n.sub, x + w * 0.5, y + h - (isMobileMode ? 8 : 10));
        }

        if (isHov) {
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
          ctx.setLineDash([]);
        }
        ctx.restore();
      });

      // 6. Belt層 → Pipe層
      const drawOrder = [
        ...layout.routes.filter((r) => r.kind === 'belt'),
        ...layout.routes.filter((r) => r.kind !== 'belt'),
      ];

      drawOrder.forEach((route) => {
        const active = isRouteActive(route);
        const dimmed = !active;
        const cells = route.cells;

        for (let i = 1; i < cells.length - 1; i++) {
          const prev = cells[i - 1];
          const curr = cells[i];
          const next = cells[i + 1];
          const inDir = [curr[0] - prev[0], curr[1] - prev[1]];
          const outDir = [next[0] - curr[0], next[1] - curr[1]];
          drawTileSegment(curr[0], curr[1], inDir, outDir, route.kind, dimmed, active && hoveredNode !== null);
        }

        const startDir = [cells[1][0] - cells[0][0], cells[1][1] - cells[0][1]];
        const endDir = [cells[cells.length - 2][0] - cells[cells.length - 1][0], cells[cells.length - 2][1] - cells[cells.length - 1][1]];
        const portCol = route.kind === 'belt' ? '#fde047' : (route.kind === 'pipe-vid' ? '#67e8f9' : '#ffffff');
        drawPortChevron(cells[0][0], cells[0][1], startDir, false, portCol, dimmed);
        drawPortChevron(cells[cells.length - 1][0], cells[cells.length - 1][1], endDir, true, portCol, dimmed);
      });

      // 7. 信号ラベル
      if (showLabels) {
        layout.routes.forEach((route) => {
          const active = isRouteActive(route);
          const idx = Math.min(route.labelAt, route.cells.length - 2);
          const cell = route.cells[idx];
          const lx = cx(cell[0]) + CELL * 0.5;
          const ly = cy(cell[1]) + CELL * 0.5;

          ctx.save();
          ctx.globalAlpha = active ? 1.0 : 0.2;
          ctx.font = `700 ${isMobileMode ? 9 : 10}px "Space Grotesk", sans-serif`;
          const tw = ctx.measureText(route.label).width;
          const bw = tw + 8;
          const bh = isMobileMode ? 14 : 16;
          ctx.fillStyle = 'rgba(11, 13, 18, 0.92)';
          ctx.fillRect(lx - bw * 0.5, ly - bh * 0.5, bw, bh);
          ctx.strokeStyle = route.kind === 'belt' ? '#eab308' : (route.kind === 'pipe-vid' ? '#22d3ee' : 'rgba(255,255,255,0.28)');
          ctx.lineWidth = 1;
          ctx.strokeRect(lx - bw * 0.5 + 0.5, ly - bh * 0.5 + 0.5, bw - 1, bh - 1);
          ctx.fillStyle = route.kind === 'belt' ? '#facc15' : (route.kind === 'pipe-vid' ? '#67e8f9' : '#e2e8f0');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(route.label, lx, ly + 0.5);
          ctx.restore();
        });
      }

      ctx.restore();
    }

    function hitTestNode(mx, my) {
      const CELL = layout.cell;
      for (const n of layout.nodes) {
        const x = cx(n.col);
        const y = cy(n.row);
        if (mx >= x && mx <= x + n.w * CELL && my >= y && my <= y + n.h * CELL) {
          return n;
        }
      }
      return null;
    }

    function isHitLunaButton(mx, my) {
      const CELL = layout.cell;
      const pc = layout.nodes.find((n) => n.id === 'pc');
      const x = cx(pc.col) + 13;
      const y = cy(pc.row) + pc.h * CELL - 53;
      const w = pc.w * CELL - 26;
      const h = 38;
      return mx >= x && mx <= x + w && my >= y && my <= y + h;
    }

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (logicalW / r.width);
      const my = (e.clientY - r.top) * (logicalH / r.height);
      const hit = hitTestNode(mx, my);

      if (hit !== hoveredNode) {
        hoveredNode = hit;
        canvas.style.cursor = hit && (hit.url || hit.isCore) ? 'pointer' : 'default';
        if (hit && inspBadge && inspTitle && inspBody) {
          inspBadge.textContent = hit.layer.toUpperCase();
          inspTitle.textContent = hit.name;
          inspBody.innerHTML = `<span>IN: ${hit.inTxt}</span><span>OUT: ${hit.outTxt}</span>`;
        } else {
          resetInspector();
        }
        render();
      }
    });

    canvas.addEventListener('pointerleave', () => {
      if (hoveredNode) {
        hoveredNode = null;
        canvas.style.cursor = 'default';
        resetInspector();
        render();
      }
    });

    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (logicalW / r.width);
      const my = (e.clientY - r.top) * (logicalH / r.height);

      if (isHitLunaButton(mx, my) && lunaDialog) {
        lunaDialog.showModal();
        return;
      }
      const hit = hitTestNode(mx, my);
      if (!hit || !hit.url) return;
      if (hit.url.startsWith('#')) {
        const target = document.querySelector(hit.url);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.open(hit.url, '_blank', 'noopener');
      }
    });

    document.querySelectorAll('.bp-btn[data-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLayer = btn.dataset.layer;
        document.querySelectorAll('.bp-btn[data-layer]').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    const lblBtn = document.getElementById('bp-toggle-labels');
    if (lblBtn) {
      lblBtn.addEventListener('click', () => {
        showLabels = !showLabels;
        lblBtn.classList.toggle('is-active', showLabels);
        lblBtn.textContent = showLabels ? 'LABELS: ON' : 'LABELS: OFF';
        render();
      });
    }

    window.addEventListener('resize', () => {
      const nextMobile = window.innerWidth <= 768;
      if (nextMobile !== isMobileMode) {
        setupLayout();
        render();
      }
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBlueprintCanvas);
  } else {
    initBlueprintCanvas();
  }
})();
