// @lib scadlive.js
// @lib ../../hose-nozzle/web/spray.js
// C6-27 teejet-cap-tip — LIVE: OpenSCAD runs in the page (SOLID-SPEC). mm. 2026-10-31.
// The cap, the gasket and the Quick TeeJet body are the meshes teejet-cap-tip.scad renders in the browser; every size slider re-runs
// it, and the page draws nothing of its own. The body is moved along the SCAD's own twist path (pose_turn, pose_drop), worked here
// from its DERIVED numbers. The water is C6-26's spray.js, the same published correlations, from this tip's DERIVED numbers: ESTIMATED,
// all of it; nothing has been printed or tested. Beside the page when built: scad-worker.js, openscad.js + openscad.wasm (the OpenSCAD
// 2026.01.01 WebAssembly web build), libraries.json (tools/scad_libs.py), teejet-cap-tip.scad, and swirl.scad (its include, served
// at ../hose-nozzle/swirl.scad: the one copy, beside the hose nozzle's page).
(function () {
  const A = Atlas, S = Spray;
  const GEO = ['D0', 'LO', 'SWIRL_N', 'SLOT_W', 'SLOT_H', 'DS', 'HS', 'CONV', 'TURN', 'RAMP', 'CLR'];
  const live = A.scad.open({ src: 'teejet-cap-tip.scad', files: ['teejet-cap-tip.scad', '../hose-nozzle/swirl.scad'],
                             parts: ['cap', 'gasket', 'body', 'water'], keys: GEO, libs: 'libraries.json' });
  const num = (d, k) => { const m = new RegExp('(?:^| )' + k + '=([-\\d.e]+)').exec(d || ''); return m ? +m[1] : NaN; };

  const params = { look: 'The spray', D0: 1.2, LO: 0.6, SWIRL_N: 3, SLOT_W: 1, SLOT_H: 1, DS: 7, HS: 3, CONV: 90,
                   TURN: 60, RAMP: 1, CLR: 0.3, psi: 40, aim: -90, h: 0.5, slow: 'Slow, 1/8', s: 0 };
  const SLOW = { 'Real time': 1, 'Slow, 1/8': 8, 'Slower, 1/30': 30 };
  // TeeJet's VisiFlo ConeJet TXVK exit holes (data sheet 36393, inches converted): the nearest names the size class
  const TXVK = [[3, 0.86], [4, 1.04], [6, 1.19], [8, 1.32], [10, 1.52], [12, 1.70], [18, 2.01], [26, 2.39]];

  // the body's path relative to the cap, as the SCAD's pose_turn and pose_drop: turn back from locked to the gaps (the lug riding
  // the ramp's top under its leading edge), then lift clear. s 0..1: 0 locked, 0.7 at the gaps, 1 off
  function pose(s, D) {
    const tabTop = u => u >= D.rampA ? D.tabT : D.tabT - D.ramp * (1 - Math.max(0, u) / D.rampA);
    const turn = s <= 0.7 ? -D.turn * s / 0.7 : -D.turn;
    const lead = D.lock + turn + D.lugW / 2;
    const drop = (lead < 0 ? D.ramp : D.tabT - tabTop(lead)) + (s <= 0.7 ? 0 : (s - 0.7) / 0.3 * (D.zFace + 2));
    return { turn, drop };
  }

  function derive(P) {
    const r = live.get(P), d = r && r.echo.DERIVED;
    // the shape on screen is the SCAD's last render; the water is worked from ITS numbers, so the two always agree
    // (until the first render lands, the sliders' own values, so the page opens with its water)
    const g = d ? { d0: num(d, 'd0'), ds: num(d, 'ds'), ap: num(d, 'ap'), swirl_n: num(d, 'swirl_n') }
                : { d0: P.D0, ds: P.DS, ap: P.SWIRL_N * P.SLOT_W * P.SLOT_H, swirl_n: P.SWIRL_N };
    const D = { r, fresh: live.current(P), g, k: num(d, 'k'), height: num(d, 'height'), bodyD: num(d, 'body_d'),
                seatLedge: num(d, 'seat_ledge'), squeeze: num(d, 'gasket_squeeze'), turn: num(d, 'turn'), ramp: num(d, 'ramp'),
                lock: num(d, 'lock'), rampA: num(d, 'ramp_a'), tabT: num(d, 'tab_t'), lugW: num(d, 'lug_w'), zFace: num(d, 'z_face'),
                spray: P.look === 'The spray' };
    if (!isFinite(D.height)) D.height = 30;
    D.moves = [D.turn, D.ramp, D.lock, D.rampA, D.tabT, D.lugW, D.zFace].every(isFinite);
    // the water runs while the lugs still rest on the lock seat: turned back, but not yet down the ramp
    D.on = D.moves ? pose(P.s, D).drop < 1e-6 : P.s < 0.02;
    const dp = P.psi * S.PSI;
    D.F = S.flow(g, dp);
    // the spray from the tip at height h, tilted `aim` from level (a boom tip points straight down): 300 equal shares of the water
    // for the footprint, 70 drawn flying. A share still in the air after 8 s (the finest drops, drifting) is counted apart
    D.W = S.spray(g, dp, P.h, P.aim, 300, 1, { dt: 4e-4, every: 0.01 });
    const n = D.W.drops.length, land = D.W.drops.filter(x => x.landed).map(x => Math.hypot(x.land[0], x.land[1])).sort((a, b) => a - b);
    D.aloft = 1 - land.length / n;
    const at = f => land[Math.min(land.length - 1, Math.floor(f * n))];   // a fraction of ALL the water, landed or not
    D.reach = land.length ? land[land.length - 1] : 0; D.p50 = land.length / n > 0.5 ? at(0.5) : NaN; D.p90 = land.length / n > 0.9 ? at(0.9) : NaN;
    // close up: the same drops leaving the tip straight up, the first 60 mm of each
    D.N = S.spray(g, dp, 10, 90, 36, 1, { dt: 5e-5, every: 0.0005, tMax: 0.03 });
    return D;
  }

  // the tip frame (z up, mouth on the bed) → the spray frame: axis along the aim, exit at height h
  const aimGeo = (geo, P, D) => {
    const g = geo.clone();
    if (!D.spray) return g;
    g.translate(0, 0, -D.height);
    g.rotateY(Math.PI / 2 - P.aim * Math.PI / 180);
    g.translate(0, 0, P.h * 1000);
    return g;
  };

  function pieces(P, D) {
    if (!D.r || !D.r.geo.cap) return [];
    const body = D.r.geo.body.clone();
    if (D.moves) { const m = pose(P.s, D); body.rotateZ(m.turn * Math.PI / 180); body.translate(0, 0, -m.drop); }
    return [
      { part: 1, tag: 'tip and cap', geos: [aimGeo(D.r.geo.cap, P, D)], at: [0, 0, 0] },
      { part: 2, tag: 'gasket', geos: [aimGeo(D.r.geo.gasket, P, D)], at: [0, 0, 0] },
      { part: 3, tag: 'nozzle body', geos: [aimGeo(body, P, D)], at: [0, 0, 0] },
    ];
  }

  // X-ray: the water inside the tip, the SCAD's PART="water" (one connected volume from the body to the exit)
  const xray = (P, D) => D.r && D.r.geo.water ? [{ geos: [aimGeo(D.r.geo.water, P, D)], at: [0, 0, 0] }] : [];

  function air(P, D) {
    if (!D.W || !D.on) return null;
    const slow = SLOW[P.slow] || 8;
    // Atlas sizes its FIRST stream once, when the page opens, and the two looks are a metre and a few mm across: so the first is a
    // single speck at the tip, the same in both, and the drops are the streams after it, which take their size on every change
    const tip = D.spray ? [0, 0, P.h * 1000] : [0, 0, D.height];
    const first = { points: [tip, tip.map((v, j) => v + (j === 2 ? 0.5 : 0))], widths: [0, 0], loopSeconds: 1, count: 1, size: 0.2, tok: '--water' };
    return [first].concat(drops(P, D, slow));
  }
  function drops(P, D, slow) {
    if (D.spray) return D.W.drops.slice(0, 70).map(x => ({
      points: x.path.map(p => [p[0] * 1000, p[1] * 1000, p[2] * 1000]), widths: x.path.map(() => 3),
      loopSeconds: Math.max(0.05, x.t) * slow, count: 6, size: Math.min(40, Math.max(14, x.d * 1e3 * 20)), tok: '--water' }));
    return D.N.drops.map(x => {
      const pts = []; let tEnd = 0;
      for (const p of x.path) { const z = (p[2] - 10) * 1000; if (Math.hypot(p[0], p[1]) * 1000 > 40 || z > 60) break; pts.push([p[0] * 1000, p[1] * 1000, D.height + z]); tEnd = p[3]; }
      if (pts.length < 3) pts.push(pts[pts.length - 1].map((v, j) => v + (j === 2 ? 1 : 0)));
      // the loop takes the drop's own time over that stretch (slowed); along it, Atlas moves it at an even pace
      return { points: pts, widths: pts.map(() => 0.3), loopSeconds: Math.max(0.001, tEnd) * slow * 30, count: 6, size: 1.5, tok: '--water' };
    });
  }

  function context(P, D) {
    if (!D.spray || !D.W) return [];
    const R = Math.max(300, (D.reach + 0.15) * 1000);
    const ground = new THREE.CircleGeometry(R, 72);
    // scale on the ground: a ring every 100 mm round the point under the tip, the line it aims along, and the plumb line
    // (Atlas draws a 'line' entry as one closed loop, so each is its own entry)
    const loop = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return { geo: g, mat: 'line' }; };
    const out = [{ geo: ground, mat: 'context', opacity: 0.35 }];
    for (let r = 100; r <= R; r += 100) out.push(loop(Array.from({ length: 96 }, (_, k) => [r * Math.cos(k * Math.PI / 48), r * Math.sin(k * Math.PI / 48), 1])));
    out.push(loop([[0, 0, 1], [R, 0, 1]]), loop([[0, 0, 0], [0, 0, P.h * 1000]]));
    if (D.on) {   // where the drops land: a small hexagon each, 2 mm off the ground
      const pos = [], s = 6;
      for (const x of D.W.drops.filter(x => x.landed)) {
        const cx = x.land[0] * 1000, cy = x.land[1] * 1000;
        for (let k = 0; k < 6; k++) {
          const a0 = k * Math.PI / 3, a1 = a0 + Math.PI / 3;
          pos.push(cx, cy, 2, cx + s * Math.cos(a0), cy + s * Math.sin(a0), 2, cx + s * Math.cos(a1), cy + s * Math.sin(a1), 2);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      out.push({ geo: g, mat: 'liquid', tok: '--water', opacity: 0.9 });
    }
    return out;
  }

  const f2 = (x, n = 2) => isFinite(x) ? x.toFixed(n) : '—';
  function readouts(P, D) {
    if (live.status === 'error') return [['OpenSCAD', live.error, 'warn']];
    if (!D.r) return [['OpenSCAD', 'loading the engine (11 MB), then rendering…', 'warn']];
    const F = D.F, out = [
      ['OpenSCAD', D.fresh ? `rendered in ${(D.r.ms / 1000).toFixed(1)} s` : 'rendering…', D.fresh ? 'ok' : 'warn'],
    ];
    if (!D.on) {
      const m = D.moves ? pose(P.s, D) : { turn: NaN, drop: NaN };
      return out.concat([['Water', `not drawn: the cap is turned ${f2(-m.turn, 0)}° back and ${f2(m.drop, 1)} mm off its seat, and the water is drawn only while the lugs rest on the lock seat`, 'warn']]);
    }
    const swirl = F.kind === 'swirl';
    const tx = TXVK.reduce((a, b) => Math.abs(b[1] - P.D0) < Math.abs(a[1] - P.D0) ? b : a);
    out.push(
      ['Flow', `${f2(F.q * S.LPM, 3)} L/min · ${f2(F.q * S.GPM, 3)} gal/min`, 'ok', `Cd ${f2(F.cd, 3)} × orifice area × √(2 × ${P.psi} psi ÷ water's density)`],
      ['Discharge coefficient', f2(F.cd, 3), 'ok', swirl ? `0.35 √K (Ds/d0)^0.25, Rizk & Lefebvre 1985; K = slot area ÷ (Ds × d0) = ${f2(D.k, 3)}` : 'a convergent nozzle, ASSUMED 0.9'],
      ['Spray', swirl ? `hollow cone, ${f2(F.cone, 0)}° across` : 'a solid jet', 'ok',
       swirl ? `6 K^-0.15 (ΔP d0² ρ / μ²)^0.11 degrees, Rizk & Lefebvre 1985` : 'no swirl: the water leaves straight'],
      ['Speed leaving', `${f2(F.v, 1)} m/s` + (F.capped ? ' — capped' : ''), F.capped ? 'warn' : 'ok',
       F.capped ? `the formulas ask more than ${P.psi} psi can give (${f2(F.vIdeal, 1)} m/s, Bernoulli): they were fitted apart, and these sizes are outside their range`
                : swirl ? `the film's axial speed ${f2(F.vAx, 1)} m/s ÷ cos(half the cone)` : 'flow ÷ orifice area'],
      swirl ? ['Water film in the orifice', `${f2(F.film * 1000, 2)} mm thick`, 'ok', '3.66 (d0 ṁ μ / (ρ ΔP))^0.25, Rizk & Lefebvre 1985; the core is air']
            : ['Jet stays whole for', `${f2(F.intact, 2)} m, then breaks into drops`, 'ok',
               F.turbulent ? `Grant & Middleman 1966, turbulent (Re ${f2(F.re, 0)}): L/d = 8.51 We^0.32` : 'Grant & Middleman 1966, laminar: L/d = 19.5 (√We (1 + 3 Oh))^0.85'],
      ['Drop size', swirl ? `${f2(F.smd * 1e6, 0)} µm Sauter mean` : `about ${f2(F.smd * 1000, 1)} mm`, 'ok',
       swirl ? 'Wang & Lefebvre 1987, from the film and the pressure; sizes spread by volume, Rosin-Rammler q 2.5 (ASSUMED)' : 'Rayleigh breakup, 1.89 × the jet (ASSUMED: a turbulent jet sheds smaller drops too)'],
      ['Lands', (isFinite(D.p50) ? `half the water within ${f2(D.p50 * 1000, 0)} mm` : 'less than half of it lands') + (isFinite(D.p90) ? `, nine-tenths within ${f2(D.p90 * 1000, 0)} mm` : '') + `, the farthest ${f2(D.reach * 1000, 0)} mm`, 'ok',
       `${D.W.drops.length} equal shares of the water from ${f2(P.h)} m up, aimed ${P.aim}° from level, in still air; the spray's own draught is ignored, so fine drops fall shorter here than under a moving boom`],
      ...(D.aloft > 0.005 ? [['Still in the air', `${f2(D.aloft * 100, 0)}% of the water, after 8 s`, 'warn', 'the finest drops: they drift on any breeze (spray drift), and are left off the ground']] : []),
      ['Orifice', `${f2(P.D0, 2)} mm, nearest TeeJet's TXVK-${tx[0]} (${f2(tx[1], 2)} mm)`, 'ok', 'TXVK exit holes from TeeJet data sheet 36393; the size class only, not their flow'],
      ['Twist lock', `${f2(D.turn, 0)}° turn, ${f2(D.ramp, 1)} mm ramp, then a flat seat and a stop`, 'ok',
       `the gasket squeezed ${f2(D.squeeze, 2)} mm when locked; ASSUMED, a fit print on the boom will tell`],
      ['Tip and cap', `${f2(D.bodyD, 1)} × ${f2(D.height, 1)} mm, one print, from the SCAD`, 'ok'],
      ['Gasket seat', `${f2(D.seatLedge)} mm ledge`, D.seatLedge <= 2 ? 'ok' : 'warn', 'a ledge printed in mid-air; 2 mm is the print gate\'s limit'],
    );
    if (P.CONV > 90) out.push(['Roof angle', `${P.CONV}°: past 45° overhang, it needs support to print`, 'warn']);
    return out;
  }

  function elevation(svg, P, D) {   // no WebGL: the water seen from the side, from the same drops
    if (!D.W) { svg.innerHTML = '<text x="0" y="0" font-size="40" fill="var(--ink)">rendering…</text>'; return; }
    const X = Math.max(0.3, D.reach) * 1000, H = P.h * 1000, pad = 50;
    svg.setAttribute('viewBox', `${-X - pad} ${-H - pad} ${2 * X + 2 * pad} ${H + 2 * pad}`);
    const lines = D.on ? D.W.drops.filter(x => x.landed).slice(0, 60).map(x => `<polyline fill="none" stroke="var(--water)" stroke-width="1.5" opacity="0.6" points="${x.path.map(p => `${(p[0] * 1000).toFixed(0)},${(-p[2] * 1000).toFixed(0)}`).join(' ')}"/>`) : [];
    svg.innerHTML = [`<line x1="${-X - pad}" y1="0" x2="${X + pad}" y2="0" stroke="var(--ink)" stroke-width="2"/>`,
      `<circle cx="0" cy="${-H}" r="8" fill="var(--p3)"/>`, ...lines].join('');
  }

  A.run({
    title: 'TeeJet spray tip', eyebrow: 'design-library / containment / teejet-cap-tip',
    blurb: 'A spray tip and its Quick TeeJet cap, printed as one piece.',
    params,
    controls: [
      { type: 'choice', key: 'look', label: 'Look at', affects: 'all',
        options: [{ label: 'The spray', set: { look: 'The spray' } }, { label: 'The tip', set: { look: 'The tip' } }] },
      { key: 'psi', label: 'Pressure at the tip', min: 10, max: 80, step: 1, unit: ' psi', affects: 'context',
        note: 'Boom sprayers commonly run 20–60 psi.' },
      { key: 'aim', label: 'Aim', min: -90, max: 0, step: 5, unit: '°', affects: 'all', note: '−90 points straight down, as on a boom; 0 is level.' },
      { key: 'h', label: 'Tip height', min: 0.2, max: 1.2, step: 0.05, unit: ' m', affects: 'all', note: 'Above the ground or the crop.' },
      { type: 'choice', key: 'slow', label: 'Water', affects: 'context',
        options: Object.keys(SLOW).map(k => ({ label: k, set: { slow: k } })) },
      { key: 'D0', label: 'Orifice Ø', min: 0.8, max: 2.4, step: 0.05, unit: ' mm', affects: 'all' },
      { key: 'SWIRL_N', label: 'Swirl slots', min: 0, max: 4, step: 1, affects: 'all', note: '0 makes it a plain jet.' },
      { key: 'SLOT_W', label: 'Slot width', min: 0.6, max: 2, step: 0.1, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'SLOT_H', label: 'Slot height', min: 0.6, max: 2, step: 0.1, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'DS', label: 'Swirl chamber Ø', min: 5, max: 10, step: 0.5, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'HS', label: 'Swirl chamber height', min: 2.5, max: 5, step: 0.5, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'CONV', label: 'Roof to the orifice', min: 60, max: 150, step: 5, unit: '° included', affects: 'all',
        note: '90° is the steepest that prints without support.' },
      { key: 'LO', label: 'Orifice length', min: 0.3, max: 2, step: 0.1, unit: ' mm', affects: 'all' },
      { key: 'TURN', label: 'Twist to lock', min: 45, max: 90, step: 5, unit: '°', affects: 'all' },
      { key: 'RAMP', label: 'Ramp rise', min: 0.5, max: 1.5, step: 0.1, unit: ' mm', affects: 'all',
        note: 'How far the twist pulls the cap onto the gasket.' },
      { key: 'CLR', label: 'Fit clearance', min: 0.15, max: 0.5, step: 0.05, unit: ' mm', affects: 'all',
        note: 'Room round the moulded body: more if your printer runs tight.' },
      { key: 's', label: 'Twist it off', min: 0, max: 1, step: 0.01, affects: 'all',
        note: 'Turns the body back along the ramp to the gaps, then lifts it out. The spray is drawn only while it is locked.' },
    ],
    derive, readouts, pieces, xray, air, airLabel: 'Water', context, contextLabel: 'Ground', elevation, elevationBox: '-400 -600 800 650',
    explode: false, shadows: false,
    parts: [
      { n: 1, name: 'tip and cap — one print, PETG', tok: '--p3', status: 'design' },
      { n: 2, name: 'gasket, 19 × 10 × 3.2 — bought', tok: '--p5', status: 'design' },
      { n: 3, name: 'Quick TeeJet nozzle body — on the boom', tok: '--p4', status: 'design', opacity: 0.55 },
    ],
    at: [0, 0, 0],
    view: (P, D) => {
      if (!D.spray) return { center: [0, 0, 8], span: 75, theta: -0.85, phi: 1.1 };
      const X = Math.max(0.3, (D.reach || 0.5) + 0.1) * 1000, H = P.h * 1000;
      return { center: [0, 0, H * 0.45], span: Math.max(2 * X, H) * 1.2, theta: -1.3, phi: 1.25 };
    },
    meta: [['INDEX', 'C6-27'], ['SOURCE', 'teejet-cap-tip.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
    public: {
      title: 'TeeJet spray tip',
      eyebrow: 'Containment · C6 flow control · C6-27',
      blurb: 'A spray tip and its cap printed as one piece, for a Quick TeeJet nozzle body on a sprayer boom. ' +
             'Drop in the rubber gasket, line the cap up with the body\'s two lugs and twist it on. ' +
             'Every size is a slider: the real OpenSCAD file renders again in your browser, and the spray is worked from its numbers.',
      meta: [['INDEX', 'C6-27'], ['SOURCE', 'teejet-cap-tip.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
      how: [
        '<b>The part.</b> A Quick TeeJet nozzle body ends in a round boss with a small sealing bead on its face and two lugs behind it. ' +
        'The cap\'s mouth takes both lugs through its open sides. Twisting it runs them up a ramp inside the cap, which pulls the cap ' +
        'down onto the gasket; they come to rest on a flat seat against a stop. The gasket, pressed between the bead and the cap\'s ' +
        'seat, is the only seal. Above it is the same swirl stage as the hose nozzle (C6-26): small holes lift the water to a ring ' +
        'around a chamber, tangential slots throw it in so it spins, and it leaves the orifice as a hollow cone. With the roof to the orifice ' +
        'at 90° or less it prints mouth-down with no supports. Tick X-ray to see the water inside it, or Section to cut it open.',
        '<b>What is measured and what is not.</b> The body\'s sizes (the boss, the bead, the lugs) were measured from the maker\'s own ' +
        'published 3D model of the QJ363C body; the body drawn here is a stand-in built from those sizes. The gasket\'s sizes come from ' +
        'resellers\' listings, which disagree on its thickness. The twist, the ramp and the clearances are this design\'s own, untested: ' +
        'on the real cap the body\'s lugs drop into notches; this one holds only by the gasket\'s push and the stop. Print a fit test on the boom first.',
        '<b>The water is estimated.</b> Flow, cone angle and film thickness come from Rizk &amp; Lefebvre (1985) and drop size from ' +
        'Wang &amp; Lefebvre (1987), published formulas for pressure-swirl nozzles, worked from the sizes the OpenSCAD file reports. ' +
        'Nobody has printed this tip and measured it. Where the formulas ask for more speed than the pressure can give, the page caps ' +
        'it and says so. Each drop is flown through still air with gravity and drag, and each stands for an equal share of the water, ' +
        'so the landing figures are fractions of the water. Under a real boom the spray drags air along with it, and the boom moves.',
        '<b>The sliders.</b> Pressure, aim and height only re-work the water. The sizes, the twist, the ramp and the clearance re-run ' +
        'the OpenSCAD file, a few seconds each, and the water follows the new part. Each drop follows its computed path, but moves ' +
        'along it at an even pace, slowed by the Water setting (the close-up 30 times more); the readouts give the real speeds. ' +
        '"Twist it off" turns the body back along the cap\'s ramp and lifts it out. Checked for clashes at 12 positions of the twist, ' +
        'and for walls, overhangs and ledges as it prints.',
      ],
    },
  });
})();
