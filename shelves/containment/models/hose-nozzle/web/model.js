// @lib scadlive.js
// @lib ./spray.js
// C6-26 hose-nozzle — LIVE: OpenSCAD runs in the page (SOLID-SPEC). mm. 2026-10-30.
// The nozzle, the washer and the hose's male end are the meshes hose-nozzle.scad renders in the browser; every size slider
// re-runs it, and the page draws nothing of its own. The water is spray.js: published correlations for the flow, the cone and the
// drop size from the SCAD's own DERIVED numbers and the pressure, then each drop flown through still air to the ground. ESTIMATED,
// all of it; no nozzle has been printed or tested. Beside the page when built: scad-worker.js, openscad.js + openscad.wasm (the
// OpenSCAD 2026.11-RC0 WebAssembly web build), libraries.json (tools/scad_libs.py), hose-nozzle.scad and swirl.scad (its include).
(function () {
  const A = Atlas, S = Spray;
  const GEO = ['D0', 'LO', 'SWIRL_N', 'SLOT_W', 'SLOT_H', 'DS', 'HS', 'CONV'];
  const live = A.scad.open({ src: 'hose-nozzle.scad', files: ['hose-nozzle.scad', 'swirl.scad'], parts: ['nozzle', 'washer', 'hose', 'water'], keys: GEO, libs: 'libraries.json' });
  const num = (d, k) => { const m = new RegExp('(?:^| )' + k + '=([-\\d.]+)').exec(d || ''); return m ? +m[1] : NaN; };

  const params = { look: 'The spray', D0: 2, LO: 1, SWIRL_N: 3, SLOT_W: 1.5, SLOT_H: 1.5, DS: 10, HS: 4, CONV: 90,
                   psi: 40, aim: -30, h: 1.0, slow: 'Slow, 1/8', s: 0 };
  const SLOW = { 'Real time': 1, 'Slow, 1/8': 8, 'Slower, 1/30': 30 };

  function derive(P) {
    const r = live.get(P), d = r && r.echo.DERIVED;
    // the shape on screen is the SCAD's last render; the water is worked from ITS numbers, so the two always agree
    // (until the first render lands, the sliders' own values, so the page opens with its water: Atlas looks for it then)
    const g = d ? { d0: num(d, 'd0'), ds: num(d, 'ds'), ap: num(d, 'ap'), swirl_n: num(d, 'swirl_n') }
                : { d0: P.D0, ds: P.DS, ap: P.SWIRL_N * P.SLOT_W * P.SLOT_H, swirl_n: P.SWIRL_N };
    const D = { r, fresh: live.current(P), g, k: num(d, 'k'), arm: num(d, 'arm'), height: num(d, 'height'), bodyD: num(d, 'body_d'),
                pitch: num(d, 'pitch'), turns: num(d, 'turns'), travel: num(d, 'travel'), seatLedge: num(d, 'seat_ledge'),
                spray: P.look === 'The spray', on: P.s < 0.02 };
    if (!isFinite(D.height)) D.height = 40;
    const dp = P.psi * S.PSI;
    D.F = S.flow(g, dp);
    // the spray from the nozzle at height h, tilted `aim` above level: 300 equal shares of the water for the footprint, 70 drawn
    // flying. A share still in the air after 8 s (the finest drops, drifting) is counted apart, never as landed
    D.W = S.spray(g, dp, P.h, P.aim, 300, 1, { dt: 4e-4, every: 0.01 });
    const n = D.W.drops.length, land = D.W.drops.filter(x => x.landed).map(x => Math.hypot(x.land[0], x.land[1])).sort((a, b) => a - b);
    D.aloft = 1 - land.length / n;
    const at = f => land[Math.min(land.length - 1, Math.floor(f * n))];   // a fraction of ALL the water, landed or not
    D.reach = land.length ? land[land.length - 1] : 0; D.p50 = land.length / n > 0.5 ? at(0.5) : NaN; D.p90 = land.length / n > 0.9 ? at(0.9) : NaN;
    // close up: the same drops leaving the tip straight up, the first 90 mm of each
    D.N = S.spray(g, dp, 10, 90, 36, 1, { dt: 5e-5, every: 0.0005, tMax: 0.03 });
    return D;
  }

  // the nozzle frame (z up, thread on the bed) → the spray frame: axis along the aim, exit at height h
  const aimGeo = (geo, P, D) => {
    const g = geo.clone();
    if (!D.spray) return g;
    g.translate(0, 0, -D.height);
    g.rotateY(Math.PI / 2 - P.aim * Math.PI / 180);
    g.translate(0, 0, P.h * 1000);
    return g;
  };

  function pieces(P, D) {
    if (!D.r || !D.r.geo.nozzle) return [];
    const hose = D.r.geo.hose.clone();
    if (isFinite(D.turns)) { hose.rotateZ(-2 * Math.PI * D.turns * P.s); hose.translate(0, 0, -D.pitch * D.turns * P.s); }
    return [
      { part: 1, tag: 'nozzle', geos: [aimGeo(D.r.geo.nozzle, P, D)], at: [0, 0, 0] },
      { part: 2, tag: 'washer', geos: [aimGeo(D.r.geo.washer, P, D)], at: [0, 0, 0] },
      { part: 3, tag: "hose's male end", geos: [aimGeo(hose, P, D)], at: [0, 0, 0] },
    ];
  }

  // X-ray: the water inside the nozzle, the SCAD's PART="water" (one connected volume from the seat to the exit)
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
      points: x.path.map(p => [p[0] * 1000, p[1] * 1000, p[2] * 1000]), widths: x.path.map(() => 4),
      loopSeconds: Math.max(0.05, x.t) * slow, count: 6, size: Math.min(60, Math.max(22, x.d * 1e3 * 20)), tok: '--water' }));
    return D.N.drops.map(x => {
      const pts = []; let tEnd = 0;
      for (const p of x.path) { const z = (p[2] - 10) * 1000; if (Math.hypot(p[0], p[1]) * 1000 > 60 || z > 90) break; pts.push([p[0] * 1000, p[1] * 1000, D.height + z]); tEnd = p[3]; }
      if (pts.length < 3) pts.push(pts[pts.length - 1].map((v, j) => v + (j === 2 ? 1 : 0)));
      // the loop takes the drop's own time over that stretch (slowed); along it, Atlas moves it at an even pace
      return { points: pts, widths: pts.map(() => 0.4), loopSeconds: Math.max(0.001, tEnd) * slow * 30, count: 6, size: 2.2, tok: '--water' };
    });
  }

  function context(P, D) {
    if (!D.spray || !D.W) return [];
    const R = Math.max(400, (D.reach + 0.25) * 1000);
    const ground = new THREE.CircleGeometry(R, 72);
    // scale on the ground: a ring every half metre round the point under the nozzle, the line it aims along, and the plumb line
    // (Atlas draws a 'line' entry as one closed loop, so each is its own entry)
    const loop = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return { geo: g, mat: 'line' }; };
    const out = [{ geo: ground, mat: 'context', opacity: 0.35 }];
    for (let r = 500; r <= R; r += 500) out.push(loop(Array.from({ length: 96 }, (_, k) => [r * Math.cos(k * Math.PI / 48), r * Math.sin(k * Math.PI / 48), 1])));
    out.push(loop([[0, 0, 1], [R, 0, 1]]), loop([[0, 0, 0], [0, 0, P.h * 1000]]));
    if (D.on) {   // where the drops land: a small hexagon each, 2 mm off the ground
      const pos = [], s = 14;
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
    if (!D.on) return out.concat([['Water', 'not drawn: the hose is unscrewed ' + f2(P.s * D.travel, 1) + ' mm, so nothing presses the washer and it would leak at the thread', 'warn']]);
    const swirl = F.kind === 'swirl';
    out.push(
      ['Flow', `${f2(F.q * S.LPM)} L/min · ${f2(F.q * S.GPM, 3)} gal/min`, 'ok', `Cd ${f2(F.cd, 3)} × orifice area × √(2 × ${P.psi} psi ÷ water's density)`],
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
      ['Lands', (isFinite(D.p50) ? `half the water within ${f2(D.p50)} m` : 'less than half of it lands') + (isFinite(D.p90) ? `, nine-tenths within ${f2(D.p90)} m` : '') + `, the farthest ${f2(D.reach)} m`, 'ok',
       `${D.W.drops.length} equal shares of the water from ${f2(P.h)} m up, aimed ${P.aim}° from level, in still air; the spray's own draught is ignored, so fine drops fall shorter here than in a garden`],
      ...(D.aloft > 0.005 ? [['Still in the air', `${f2(D.aloft * 100, 0)}% of the water, after 8 s`, 'warn', 'the finest drops: they drift on any breeze, and are left off the ground']] : []),
      ['Nozzle', `${f2(D.bodyD, 1)} × ${f2(D.height, 1)} mm, from the SCAD`, 'ok'],
      ['Washer seat', `${f2(D.seatLedge)} mm ledge`, D.seatLedge <= 2 ? 'ok' : 'warn', 'a ledge printed in mid-air; 2 mm is the print gate\'s limit'],
    );
    if (P.CONV > 90) out.push(['Roof angle', `${P.CONV}°: past 45° overhang, it needs support to print`, 'warn']);
    return out;
  }

  function elevation(svg, P, D) {   // no WebGL: the water seen from the side, from the same drops
    if (!D.W) { svg.innerHTML = '<text x="0" y="0" font-size="40" fill="var(--ink)">rendering…</text>'; return; }
    const X = Math.max(0.5, D.reach) * 1000, H = P.h * 1000, pad = 80;
    svg.setAttribute('viewBox', `${-pad - 200} ${-H - pad} ${X + 2 * pad + 200} ${H + 2 * pad}`);
    const lines = D.on ? D.W.drops.filter(x => x.landed).slice(0, 60).map(x => `<polyline fill="none" stroke="var(--water)" stroke-width="2" opacity="0.6" points="${x.path.map(p => `${(p[0] * 1000).toFixed(0)},${(-p[2] * 1000).toFixed(0)}`).join(' ')}"/>`) : [];
    svg.innerHTML = [`<line x1="${-pad - 200}" y1="0" x2="${X + pad}" y2="0" stroke="var(--ink)" stroke-width="3"/>`,
      `<circle cx="0" cy="${-H}" r="12" fill="var(--p3)"/>`, ...lines].join('');
  }

  A.run({
    title: 'Hose spray nozzle', eyebrow: 'design-library / containment / hose-nozzle',
    blurb: 'A printed spray nozzle that screws onto a garden hose.',
    params,
    controls: [
      { type: 'choice', key: 'look', label: 'Look at', affects: 'all',
        options: [{ label: 'The spray', set: { look: 'The spray' } }, { label: 'The nozzle', set: { look: 'The nozzle' } }] },
      { key: 'psi', label: 'Pressure at the nozzle', min: 10, max: 80, step: 1, unit: ' psi', affects: 'context',
        note: 'A house spigot is usually 40–60 psi standing; flowing through a hose, less reaches the nozzle.' },
      { key: 'aim', label: 'Aim', min: -90, max: 45, step: 5, unit: '°', affects: 'all', note: '0 is level; −90 points straight down.' },
      { key: 'h', label: 'Held at', min: 0.3, max: 2, step: 0.1, unit: ' m', affects: 'all' },
      { type: 'choice', key: 'slow', label: 'Water', affects: 'context',
        options: Object.keys(SLOW).map(k => ({ label: k, set: { slow: k } })) },
      { key: 'D0', label: 'Orifice Ø', min: 0.8, max: 4, step: 0.1, unit: ' mm', affects: 'all' },
      { key: 'SWIRL_N', label: 'Swirl slots', min: 0, max: 6, step: 1, affects: 'all', note: '0 makes it a plain jet.' },
      { key: 'SLOT_W', label: 'Slot width', min: 0.8, max: 3, step: 0.1, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'SLOT_H', label: 'Slot height', min: 0.8, max: 3, step: 0.1, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'DS', label: 'Swirl chamber Ø', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'HS', label: 'Swirl chamber height', min: 3.5, max: 8, step: 0.5, unit: ' mm', affects: 'all', when: P => P.SWIRL_N > 0 },
      { key: 'CONV', label: 'Roof to the orifice', min: 60, max: 150, step: 5, unit: '° included', affects: 'all',
        note: '90° is the steepest that prints without support.' },
      { key: 'LO', label: 'Orifice length', min: 0.4, max: 3, step: 0.1, unit: ' mm', affects: 'all' },
      { key: 's', label: 'Screw it on', min: 0, max: 1, step: 0.01, affects: 'all',
        note: 'Turns the hose off the thread along its real helix. The spray is drawn only while it is seated: off the washer, it would leak at the thread.' },
    ],
    derive, readouts, pieces, xray, air, airLabel: 'Water', context, contextLabel: 'Ground', elevation, elevationBox: '-300 -1100 1600 1200',
    explode: false, shadows: false,
    parts: [
      { n: 1, name: 'nozzle — printed, PETG', tok: '--p3', status: 'design' },
      { n: 2, name: 'washer — 3/4" garden hose, bought', tok: '--p5', status: 'design' },
      { n: 3, name: "hose's male end, 3/4-11.5 NH — bought", tok: '--p4', status: 'design', opacity: 0.55 },
    ],
    at: [0, 0, 0],
    view: (P, D) => {
      if (!D.spray) return { center: [0, 0, 22], span: 110, theta: -0.85, phi: 1.1 };
      const X = Math.max(0.6, (D.reach || 1) + 0.2) * 1000, H = P.h * 1000;
      return { center: [X * 0.42, 0, H * 0.45], span: Math.max(X, H) * 1.3, theta: -1.3, phi: 1.3 };
    },
    meta: [['INDEX', 'C6-26'], ['SOURCE', 'hose-nozzle.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
    public: {
      title: 'Hose spray nozzle',
      eyebrow: 'Containment · C6 flow control · C6-26',
      blurb: 'A spray nozzle you print and screw onto a garden hose. Water climbs through three holes into a small chamber, ' +
             'is thrown in sideways by three slots so it spins, and leaves a 2 mm hole as a hollow cone of drops. ' +
             'Every size is a slider: the real OpenSCAD file renders again in your browser, and the spray is worked from its numbers.',
      meta: [['INDEX', 'C6-26'], ['SOURCE', 'hose-nozzle.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
      how: [
        '<b>The part.</b> A standard female hose thread (3/4-11.5 NH) and a flat seat for the ordinary rubber hose washer. ' +
        'The hose\'s own end crushes the washer on that seat; that ring is the only seal. Above it the bore closes in a 45° cone, ' +
        'and small holes lift the water to a ring-shaped gallery around the swirl chamber. Tangential slots throw it into the chamber, ' +
        'and the roof funnels the spinning water to the orifice. Every roof inside is a 45° cone or a short bridge, so it prints ' +
        'thread-end down with no supports. Set the swirl slots to 0 and it becomes a plain jet. Tick X-ray to see the water ' +
        'inside it, or Section to cut it open.',
        '<b>The water is estimated.</b> Flow, cone angle and film thickness come from Rizk &amp; Lefebvre (1985) and drop size from ' +
        'Wang &amp; Lefebvre (1987), published formulas for pressure-swirl nozzles fitted on small fuel and water nozzles, worked ' +
        'from the sizes the OpenSCAD file reports. Nobody has printed this one and measured it. The formulas were fitted apart: where ' +
        'they ask for more speed than the pressure can give, the page caps it and says so. The plain jet flies whole for its break-up ' +
        'length (Grant &amp; Middleman 1966), then breaks into drops. Each drop is flown through still air with gravity and drag, and ' +
        'each stands for an equal share of the water, so the landing figures are fractions of the water. In a real garden the spray ' +
        'drags air along with it, which carries the fine drops further than drawn here.',
        '<b>The sliders.</b> Pressure, aim and height only re-work the water. The sizes re-run the OpenSCAD file, a few seconds ' +
        'each, and the water follows the new part. Each drop follows its computed path, but moves along it at an even pace, slowed ' +
        'by the Water setting (the close-up 30 times more); the readouts give the real speeds. "Screw it on" turns the hose along the ' +
        'thread\'s real helix; the spray is drawn only while the hose presses the washer.',
        '<b>Where it came from.</b> The thread, seat and grip were first drawn by an open-weights model running offline, ' +
        'from a one-line request; the swirl stage was added by hand. Checked for clashes at 12 positions of the thread, ' +
        'and for walls, overhangs and ledges as it prints.',
      ],
    },
  });
})();
