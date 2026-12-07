// L1-14 — folding-umbrella runner catch; coupon, not a teardown.
// Sprung TAB on the shaft pops through a window in a sliding RUNNER. Stroke presses the tab flush, then the runner drops.
// Load −Z (canopy springs, unknown N): upper-ring bottom of the window sits on the tab top. Tab is the catch.
// Tab translates −X as a stand-in; a real leaf curves, and this travel is the chord.
// Return 1→0: overlapAt ≈ .38; clickAt 0 is the tab snapping through the window (L5-04).
// +Y walls omitted (runner and shaft) so the tab sits in a real bore/window at s=0.
// Shaft is a sectioned square tube: walls miss the bore and a through-slot for the tab.
// Defaults: clr .20; shaft 16; proud 3.2; pressEnd .40; travel 24. Force unknown.
// Mould: runner 2-plate, through-window, side action N; production tab is stamped metal.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, shaft: 16, shaftL: 64, wall: 2.4, runL: 22, winW: 8, winH: 10,
    tabW: 4, tabT: 2.4, tabZ: 30, proud: 3.2, pressEnd: 0.40, travel: 24, low: 4, springL: 4 };
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  function derive(p) {
    const c = Math.max(0.05, p.clr), pressMax = p.proud + c;
    const press = pressMax * Math.min(1, p.s / p.pressEnd);
    const drop = p.s <= p.pressEnd ? 0 : p.travel * (p.s - p.pressEnd) / (1 - p.pressEnd);
    const tip = p.shaft / 2 + p.proud - press, overlapAt = p.pressEnd * p.proud / pressMax;
    const tabTop = p.tabZ + p.tabT, winBot = tabTop - p.winH, runZ = winBot - p.low;
    const s2 = p.shaft / 2, r2 = s2 + p.wall + c, inn = s2 - p.wall;
    return { c, press, pressMax, drop, tip, overlapAt, clickAt: 0, tabTop, winBot, runZ, s2, r2, inn,
      falseClick: overlapAt <= 0, eng: Math.max(0, tip - s2),
      slotLo: p.tabZ - 6, slotHi: tabTop + 8, spring: p.springL + pressMax - press,
      xRoot: -inn + p.springL + pressMax };
  }
  function shaftGeos(p, d) {
    const s2 = d.s2, inn = d.inn, L = p.shaftL, ySlot = -p.tabW - d.c;
    const g = [
      box(-s2, s2, -s2, -inn, 0, L),
      box(-s2, -inn, -inn, 0, 0, L),
      box(inn, s2, -inn, 0, 0, d.slotLo),
      box(inn, s2, -inn, 0, d.slotHi, L)
    ];
    if (ySlot > -inn + 0.05) g.push(box(inn, s2, -inn, ySlot, d.slotLo, d.slotHi));
    return g;
  }
  function runnerGeos(p, d) {
    const t = p.wall, r2 = d.r2, z0 = d.runZ, z1 = d.runZ + p.runL, w0 = d.winBot, w1 = d.tabTop;
    const xO = r2, xI = xO - t, yO = -r2, yI = yO + t, wy = p.winW / 2 + d.c;
    return [
      box(-r2, r2, yO, yI, z0, z1),
      box(-r2, -r2 + t, yI, 0, z0, z1),
      box(xI, xO, yI, 0, z0, w0),
      box(xI, xO, yI, 0, w1, z1),
      box(xI, xO, yI, -wy, w0, w1)
    ];
  }
  function pieces(p, d) {
    const s2 = d.s2, y0 = -p.tabW, xRoot = d.xRoot, xOut = s2, xTip = s2 + p.proud;
    const out = [[p.shaft + p.proud + p.wall, 0, 0], [0, 0, p.shaftL]];
    return [
      { part: 1, tag: 'sectioned runner sleeve / bore and tab window', geos: runnerGeos(p, d),
        at: [0, 0, -d.drop], explode: [0, 0, 0] },
      { part: 2, tag: 'tab leaf / actuator', geos: [box(xRoot, xOut, y0, 0, p.tabZ, p.tabZ + p.tabT)],
        at: [-d.press, 0, 0], jump: true, explode: out },
      { part: 3, tag: 'tab tooth / catch', geos: [box(xOut, xTip, y0, 0, p.tabZ, p.tabZ + p.tabT)],
        at: [-d.press, 0, 0], jump: true, explode: out },
      { part: 4, tag: 'shaft / through-slot for the tab', geos: shaftGeos(p, d),
        at: [0, 0, 0], stage: 1, explode: [[0, 0, -p.shaftL - p.runL], [p.shaft + p.wall, 0, 0]] },
      { part: 5, tag: 'leaf-spring envelope', geos: [box(-d.inn, -d.inn + d.spring, y0 + 0.6, -0.6, p.tabZ, p.tabZ + p.tabT)],
        at: [0, 0, 0], jump: true, explode: out }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 150 + x * k, Z = z => 220 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h, tok) => poly([[x, z], [x + w, z], [x + w, z + h], [x, z + h]], tok);
    const s2 = d.s2, r2 = d.r2, inn = d.inn, zR = d.runZ - d.drop, xT = -d.press;
    const state = p.s === 0 ? 'HELD · tab in the window'
      : (d.eng > 0 ? 'PRESSING · proud ' + d.eng.toFixed(2) + ' mm' : 'FLUSH · runner ' + (d.drop > 0 ? 'dropping' : 'ready'));
    svg.setAttribute('viewBox', '0 0 320 250');
    svg.innerHTML = `${rect(-s2, 0, p.wall, p.shaftL, '--p6')}${rect(inn, 0, p.wall, d.slotLo, '--p6')}
      ${rect(inn, d.slotHi, p.wall, p.shaftL - d.slotHi, '--p6')}
      ${rect(-r2, zR, 2 * r2, p.low, '--p3')}${rect(-r2, d.tabTop - d.drop, 2 * r2, p.runL - p.low - p.winH, '--p3')}
      ${rect(-r2, zR, p.wall, p.runL, '--p3')}${rect(r2 - p.wall, zR, p.wall, p.low, '--p3')}
      ${rect(r2 - p.wall, d.tabTop - d.drop, p.wall, p.runL - p.low - p.winH, '--p3')}
      ${rect(d.xRoot + xT, p.tabZ, s2 - d.xRoot, p.tabT, '--p4')}
      ${rect(s2 + xT, p.tabZ, p.proud, p.tabT, '--p5')}
      ${rect(-inn, p.tabZ, d.spring, p.tabT, '--p1')}
      <path d="M${X(0)} ${Z(p.shaftL + 4)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load ↓ −Z · window top sits on the tab</text>
      <text x="8" y="242" font-size="9" fill="var(--ink)">${state}</text>`;
  }
  Atlas.run({
    title: 'Umbrella runner catch', eyebrow: 'design-library / latches / umbrella-runner-catch',
    blurb: 'A sprung tab on the shaft pops through a window in the runner. Press the tab flush and the runner slides down.',
    meta: [['Row', 'L1-14'], ['Exemplar', 'folding umbrella'], ['Force', 'unknown']],
    how: [
      '<b>Load −Z.</b> Canopy springs (unknown N) pull the runner down. The upper edge of the window sits on the tab top. The tab is the catch; the shaft only carries it.',
      '<b>Stroke.</b> 0–0.4 presses the tab −X until it is flush with the shaft. 0.4–1 drops the runner down the shaft. Keep the tab in while the window passes.',
      '<b>Click.</b> Tab snapping through the window on return (L5-04). overlapAt is when the tooth last clears the bore; clickAt is 0 when it reseats. The tab translates −X as a stand-in; a real leaf curves.',
      '<b>Teaching pose.</b> +Y walls of runner and shaft are cut away. The shaft is a square tube whose walls miss the bore and a through-slot; the tab and spring sit in that void.',
      '<b>Print / mould.</b> Runner on its section face; tab on its broad face. Runner is 2-plate with a through-window, side action N. Production tab is stamped; buy a leaf. The cube is a length envelope.',
      '<b>Colour.</b> Runner --p3 Overture red PETG; tab leaf --p4 Overture white PETG; tooth --p5 Overture green PETG; shaft --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG.'
    ],
    public: {
      title: 'Umbrella runner catch', eyebrow: 'Moraine Works / latches / umbrella runner',
      blurb: 'A sprung tab on the shaft pops through a window in the runner and holds the canopy up. Press the tab flush to let the runner down.',
      meta: [['Mechanism', 'tab through a runner window'], ['Force', 'unmeasured']],
      how: [
        '<b>What it holds.</b> The runner against the canopy springs. The window’s upper edge sits on the tab. Press the tab in and the runner can slide down.',
        '<b>Release.</b> Stroke first presses the tab flush with the shaft, then drops the runner. Keep pressing while the window passes the tab.',
        '<b>The click.</b> The tab snapping back through the window on the way up. The drawing translates the tab; a real leaf curves.',
        '<b>What you are looking at.</b> Runner and shaft are sectioned. The shaft is a tube with a through-slot; the tab lives in the bore and pops through the window.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — press tab, then drop runner', min: 0, max: 1, step: 0.01, note: 'First part presses the tab flush; after that the runner slides down.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.40, step: 0.05, unit: ' mm', note: 'Runner bore, window and shaft slot.', affects: 'all' },
      { key: 'proud', label: 'Tab proud at rest', min: 2.0, max: 5.0, step: 0.1, unit: ' mm', note: 'How far the tooth sticks through the window at s=0.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 320 250',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Tab proud now', d.eng.toFixed(2) + ' mm past shaft', p.s === 0 && d.eng < 2 ? 'warn' : 'ok'],
      ['Runner drop', d.drop.toFixed(1) + ' mm −Z', p.s === 1 && d.drop <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — never holds'
        : 'return 1→0: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Window snap', d.falseClick ? 'FALSE CLICK' : (p.s === 0 ? 'CLICK — tab in the window' : (d.eng > 0 ? 'pressing; still proud' : 'flush; runner can pass')), d.falseClick ? 'warn' : 'ok'],
      ['Spring length', d.spring.toFixed(2) + ' mm envelope; force unknown', d.spring < 2 ? 'warn' : 'ok']
    ],
    works: { touch: [['tab tooth', 'sectioned runner']], moves: ['tab leaf', 'tab tooth', 'sectioned runner'], stays: ['shaft'] },
    parts: [
      { n: 1, name: 'Runner sleeve — sectioned window', tok: '--p3' },
      { n: 2, name: 'Tab leaf / actuator', tok: '--p4' },
      { n: 3, name: 'Tab tooth / catch', tok: '--p5' },
      { n: 4, name: 'Shaft / through-slot', tok: '--p6' },
      { n: 5, name: 'Leaf-spring envelope', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [2, -4, 32], span: 72, theta: 0.95, phi: 1.05 }
  });
})();
