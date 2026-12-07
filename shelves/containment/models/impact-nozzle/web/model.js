// @lib scadlive.js
// @lib ./impact.js
// C6-28 impact-nozzle — LIVE: OpenSCAD runs in the page (SOLID-SPEC). mm. 2026-10-31.
// The head, its arm and both printed nozzles are the meshes impact-nozzle.scad renders in the browser (VIEW "head"); every size
// slider re-runs it. The head turns and the arm swings on the runtime's clock (atlas `turn.fn`, impact.js headAngle and armAngle), and
// the water turns with the head. The water is impact.js: Kincaid's drop sizes, each drop flown from the SCAD's own nozzle positions,
// the head turned through a full circle, then laid over a block of three lines at 60 x 60, 60 x 40 or 60 x 30 ft, the heads placed
// by an optimizer. ESTIMATED, all of it, in still air; nothing printed or tested. The head is a stand-in drawn to place the nozzles.
// Beside the page when built: scad-worker.js, openscad.js + openscad.wasm (the OpenSCAD 2026.11-RC0 WebAssembly web build),
// libraries.json (tools/scad_libs.py), impact-nozzle.scad.
(function () {
  const A = Atlas, I = Impact;
  const GEO = ['VIEW', 'M_D', 'S_D', 'S_DEFLECT', 'M_VANES', 'TRAJ', 'S_PORT', 'CONV'];
  const live = A.scad.open({ src: 'impact-nozzle.scad', files: ['impact-nozzle.scad', '../npt.scad'], parts: ['main', 'spreader', 'head', 'arm'],
                             keys: GEO, libs: 'libraries.json' });
  const num = (d, k) => { const m = new RegExp('(?:^| )' + k + '=([-\\d.e]+)').exec(d || ''); return m ? +m[1] : NaN; };
  const IN = 25.4, FT = I.FT, AC = 43560;

  const params = { look: 'The spray', VIEW: 'head', M_D: 4.366, S_D: 3.175, S_DEFLECT: 20, M_VANES: 3, TRAJ: 27, S_PORT: 27, CONV: 30,
                   run: 'Main and spreader', psi: 45, riser: 2, fan: 40, keep: 0.9, slow: 'Slow, 1/4', spin: 'Real speed',
                   spacing: '60 × 60', acres: 2.5, width: 180, layout: 'Optimized', stagger: 0.5, x0: 30, x1: 30,
                   spoon: 0.12, spoon_el: 10, spoon_az: 25 };
  // ⭐ THE ARM'S SPOON (the owner, 2026-10-31: "the impact part of the sprinkler also distributes water in the short the medium range
  // angled ahead of the primary nozzle. model it too", then "the other spray should only happen when the impact hits it, otherwise the
  // entire flow should go with the single flow"). For the first `spoon` of each stroke (impact.js spoonIn) the spoon is in the main
  // stream and turns ALL of it into a spray, short, low and off to the side opposite the arm's kick; the rest of the stroke ALL of it
  // goes to the main stream. Both streams are gated on the stroke (atlas `gate`), so the page lets each out in its own bursts; over a
  // stroke the spray carries `spoon` of the main nozzle's water. The time in the stream (12 %, either side of the strike: the drawn arm
  // within about 3 deg of the stream, ~4 mm at the spoon, a jet's width), the spray's angles, its speed kept (0.8) and spread (30 deg)
  // are ASSUMED. Its drops are Kincaid's for the main
  // bore, broken at the nozzle (von Bernuth & Gilley and Vories: the arm-struck water breaks at once).
  const SPOON_KEEP = 0.8, SPOON_FAN = 30;
  const SLOW = { 'Real time': 1, 'Slow, 1/4': 4, 'Slower, 1/15': 15 };
  // the head's motion (ASSUMED: no impact head's rate was measured): the arm strikes once a second and the head goes round in 90 s,
  // 4 deg a strike. "4x faster" runs the clock 4 times as fast; "Stopped" stops it. The step never changes, so neither jumps: the
  // runtime carries the reference angle across a speed change (a review found Stopped, done by a zero step, snapped the head to 0)
  const STEP = 4, SPIN = { 'Real speed': 60, '4× faster': 240, 'Stopped': 0 }, ARM_AMP = 75;
  const SPACINGS = { '60 × 60': 60, '60 × 40': 40, '60 × 30': 30 };   // ft along a line; the lines are 60 ft apart
  const LINES = 3, SY = 60;
  // the head's own chart (IrrigationKing RK-32, 11/64 x 1/8 in): psi, radius ft, gpm
  const CHART = [[28.4, 37.4, 6.8], [35.6, 42.7, 7.6], [42.7, 45.9, 8.6], [49.8, 47.6, 9.1], [56.9, 49.5, 9.7], [64.0, 50.9, 10.4], [71.1, 51.8, 11.0]];
  function chartAt(psi) {
    if (psi < CHART[0][0] || psi > CHART[CHART.length - 1][0]) return null;
    for (let i = 1; i < CHART.length; i++) if (psi <= CHART[i][0]) {
      const [p0, r0, q0] = CHART[i - 1], [p1, r1, q1] = CHART[i], f = (psi - p0) / (p1 - p0);
      return { r: r0 + f * (r1 - r0), q: q0 + f * (q1 - q0) };
    }
    return null;
  }

  // the water and the block, cached on what they depend on: the optimizer runs only when one of those changes
  let memo = { key: null };
  function water(P, g) {
    const key = JSON.stringify([g, P.run, P.psi, P.riser, P.fan, P.keep, P.acres, P.width, P.layout, P.spacing, P.stagger, P.x0, P.x1, P.spoon, P.spoon_el, P.spoon_az]);
    if (memo.key === key) return memo;
    const H = P.riser * FT * 1000, both = P.run === 'Main and spreader';
    const mainO = { d: g.md, psi: P.psi, elev: g.traj, at: [g.ex / 1000, 0, (H + g.ez) / 1000], n: 240 };
    // the spreader faces back (az 180), from the back of the head
    const sprO = { d: g.sd, psi: P.psi, elev: g.sport - g.defl, az: 180, fan: g.defl > 0 ? P.fan : 0, keep: g.defl > 0 ? P.keep : 1,
                   at: [-g.sx / 1000, 0, (H + g.sz) / 1000], n: 160 };
    // the main nozzle's water, split: (1 - spoon) flies whole for a metre and on; the spoon's share breaks at once, short and to the side
    const spoonO = { d: g.md, psi: P.psi, elev: P.spoon_el, az: -P.spoon_az, fan: SPOON_FAN, keep: SPOON_KEEP, intact: 0, at: mainO.at, n: 120 };
    const M = I.nozzle(mainO), K = P.spoon > 0 ? I.nozzle(spoonO) : null;
    for (const x of M.drops) x.q *= 1 - P.spoon;
    if (K) for (const x of K.drops) x.q *= P.spoon;
    const S = both ? I.nozzle(sprO) : null;
    const mainAll = K ? M.drops.concat(K.drops) : M.drops, all = both ? mainAll.concat(S.drops) : mainAll;
    const prof = I.profile(all, 0.25, Math.max(...all.map(x => x.r)) + 1), profMain = both ? I.profile(mainAll, 0.25, prof.rate.length * 0.25) : prof;
    // the block: W across the three lines, L along them, so L x W is the block's area
    const W = P.width * FT, L = P.acres * AC / P.width * FT, fp = I.footprint(all, 1, 0.25);
    const blocks = {};
    for (const [name, sx] of Object.entries(SPACINGS)) {
      const o = { L, W, Sx: sx * FT, Sy: SY * FT, lines: LINES };
      blocks[name] = I.optimize(fp, o);
      blocks[name].lap = I.overlap(all, sx * FT, 0.5, 0.25, SY * FT);
    }
    const sx = SPACINGS[P.spacing] * FT;
    const set = { stagger: P.stagger, x0: P.x0 * FT, x1: P.x1 * FT, y0: Math.max(0, (W - (LINES - 1) * SY * FT) / 2) };
    const chosen = P.layout === 'Optimized' ? blocks[P.spacing]
                 : Object.assign({ F: I.field(fp, { L, W, Sx: sx, Sy: SY * FT, lines: LINES, ...set }) }, set);
    memo = { key, H, both, mainO, sprO, spoonO, M, K, S, all, mainAll, prof, profMain, W, L, blocks, chosen,
             q: all.reduce((a, x) => a + x.q, 0), reach: Math.max(...all.map(x => x.r)), wet: I.wetted(mainO) };
    return memo;
  }

  function derive(P) {
    const r = live.get(P), d = r && r.echo.DERIVED;
    // the shape is the SCAD's last render; the water is worked from ITS numbers (until the first render lands, the sliders' own)
    const g = d ? { md: num(d, 'm_d'), sd: num(d, 's_d'), traj: num(d, 'traj'), sport: num(d, 's_port'), defl: num(d, 's_deflect'),
                    ex: num(d, 'exit_x'), ez: num(d, 'exit_z'), sx: num(d, 'sexit_x'), sz: num(d, 'sexit_z') }
                : { md: P.M_D, sd: P.S_D, traj: P.TRAJ, sport: P.S_PORT, defl: P.S_DEFLECT, ex: 64, ez: 82, sx: 42, sz: 47 };
    const D = Object.assign({ r, fresh: live.current(P), g, look: P.look, spray: P.look === 'The spray', head: P.look === 'The head',
                              block: P.look === 'The block' }, water(P, g));
    D.step = STEP;
    return D;
  }

  const headFn = D => A => I.headAngle(A, D.step), armFn = D => A => I.armAngle(A, D.step, ARM_AMP);
  function pieces(P, D) {
    if (!D.r || !D.r.geo.head) return [];
    const up = geo => { const c = geo.clone(); c.translate(0, 0, D.H); return c; };
    const head = { center: [0, 0, 0], axis: 'z', fn: headFn(D) };
    return [
      { part: 1, tag: 'main nozzle', geos: [up(D.r.geo.main)], at: [0, 0, 0], turn: head },
      { part: 2, tag: 'spreader nozzle', geos: [up(D.r.geo.spreader)], at: [0, 0, 0], turn: head },
      { part: 3, tag: 'head (stand-in)', geos: [up(D.r.geo.head)], at: [0, 0, 0], turn: head },
      { part: 4, tag: 'arm', geos: [up(D.r.geo.arm)], at: [0, 0, 0], turn: { center: [0, 0, 0], axis: 'z', fn: armFn(D) } },
    ];
  }

  function air(P, D) {
    if (!D.M) return null;
    const slow = SLOW[P.slow] || 4, turn = { center: [0, 0, 0], axis: 'z', fn: headFn(D) };
    // Atlas sizes its FIRST stream once, when the page opens: a speck on the riser's axis, the same in every look, turning with nothing
    const tip = [0, 0, D.H + 40];
    const first = { points: [tip, tip.map((v, j) => v + (j === 2 ? 0.5 : 0))], widths: [0, 0], loopSeconds: 1, count: 1, size: 0.2, tok: '--water' };
    const pick = (drops, k) => drops.filter((_, i) => i % k === 0);
    // the main stream only between strikes, the spoon's spray only while the spoon is in the stream; the spreader all the time
    const between = A => !I.spoonIn(A, P.spoon), struck = A => I.spoonIn(A, P.spoon);
    const sets = [[pick(D.M.drops, 4), '--water', P.spoon > 0 ? between : null, 5]]
      .concat(D.K ? [[pick(D.K.drops, 3), '--p2', struck, 16]] : [], D.S ? [[pick(D.S.drops, 4), '--p5', null, 4]] : []);
    const out = [first];
    for (const [drops, tok, gate, count] of sets) for (const x of drops) {
      let pts = x.path.map(p => [p[0] * 1000, p[1] * 1000, p[2] * 1000]), tEnd = x.t;
      if (D.head) {        // the close-up: the first 120 mm along the drop's launch direction (gravity bends it under 0.3 mm there)
        const o = pts[0];
        pts = [0, 30, 60, 90, 120].map(s => o.map((v, j) => v + x.dir[j] * s));
        tEnd = 0.12 / D.M.flow.v;
      }
      // the water turns with the head (the whole stream rigidly: drops in flight swing with it, which a slow turn hides)
      out.push({ points: pts, widths: pts.map(() => D.head ? 0.4 : 4), loopSeconds: Math.max(0.02, tEnd) * slow * (D.head ? 30 : 1),
                 count: D.head ? Math.max(3, count - 1) : count, size: D.head ? 1.6 : D.block ? 400 : Math.min(260, Math.max(90, x.d * 50)),
                 tok, turn, ...(gate ? { gate } : {}) });
    }
    return out;
  }

  const mk = (pos, mat, tok, opacity) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return { geo: g, mat, tok, opacity }; };
  const loop = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return { geo: g, mat: 'line' }; };
  // where the block sits: placed so that the head drawn (at the origin) is the middle line's first head
  const blockOrigin = D => { const ls = D.chosen.F.lines, L2 = ls[1] || ls[0]; return [-(L2 ? L2.xs[0] : 0) * 1000, -(L2 ? L2.y : 0) * 1000]; };

  function context(P, D) {
    if (D.head || !D.prof) return [];
    const out = [];
    if (D.spray) {
      const R = Math.max(30 * FT, D.reach + 2) * 1000;
      out.push({ geo: new THREE.CircleGeometry(R, 96), mat: 'context', opacity: 0.3 });
      for (let r = 10 * FT * 1000; r <= R; r += 10 * FT * 1000) out.push(loop(Array.from({ length: 128 }, (_, k) => [r * Math.cos(k * Math.PI / 64), r * Math.sin(k * Math.PI / 64), 2])));
      // the depth the head lays down as it turns: one ring per quarter metre, darker where more water falls
      const max = Math.max(...D.prof.rate), dr = D.prof.dr * 1000, bands = [[], [], [], [], [], []];
      D.prof.rate.forEach((v, b) => {
        if (v <= 0) return;
        const k = Math.min(5, Math.floor(v / max * 6)), r0 = b * dr, r1 = (b + 1) * dr;
        for (let s = 0; s < 96; s++) {
          const a0 = s * Math.PI / 48, a1 = a0 + Math.PI / 48, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
          bands[k].push(r0 * c0, r0 * s0, 3, r1 * c0, r1 * s0, 3, r1 * c1, r1 * s1, 3, r0 * c0, r0 * s0, 3, r1 * c1, r1 * s1, 3, r0 * c1, r0 * s1, 3);
        }
      });
      bands.forEach((pos, k) => { if (pos.length) out.push(mk(pos, 'liquid', '--water', 0.12 + 0.14 * k)); });
      return out;
    }
    // the block: its outline, the three lines, the heads, and the depth over it (darker is wetter)
    const F = D.chosen.F, [ox, oy] = blockOrigin(D), c = F.cell * 1000, L = D.L * 1000, W = D.W * 1000;
    const R = Math.max(D.reach + 2, 20) * 1000;
    out.push({ geo: new THREE.PlaneGeometry(L + 2 * R, W + 2 * R).translate(ox + L / 2, oy + W / 2, 0), mat: 'context', opacity: 0.25 });
    out.push(loop([[ox, oy, 6], [ox + L, oy, 6], [ox + L, oy + W, 6], [ox, oy + W, 6]]));
    const bands = [[], [], [], [], [], []], max = F.max || 1;
    for (let i = 0; i < F.nx; i++) for (let j = 0; j < F.ny; j++) {
      const v = F.rate[i * F.ny + j]; if (v <= 0) continue;
      const k = Math.min(5, Math.floor(v / max * 6)), x0 = ox + i * c, y0 = oy + j * c, x1 = x0 + c, y1 = y0 + c;
      bands[k].push(x0, y0, 4, x1, y0, 4, x1, y1, 4, x0, y0, 4, x1, y1, 4, x0, y1, 4);
    }
    bands.forEach((pos, k) => { if (pos.length) out.push(mk(pos, 'liquid', '--water', 0.1 + 0.15 * k)); });
    for (const ln of F.lines) {
      out.push(loop([[ox + Math.max(0, ln.xs[0] * 1000 - 3000), oy + ln.y * 1000, 8], [ox + ln.xs[ln.xs.length - 1] * 1000, oy + ln.y * 1000, 8]]));
      for (const x of ln.xs) out.push({ geo: new THREE.CylinderGeometry(150, 150, D.H, 10).rotateX(Math.PI / 2).translate(ox + x * 1000, oy + ln.y * 1000, D.H / 2), mat: 'context', opacity: 0.95 });
    }
    return out;
  }

  const f = (x, n = 2) => isFinite(x) ? x.toFixed(n) : '—';
  function fitOut(P, D) {   // what lies outside Kincaid's fit (300-550 kPa, 3-6 mm), or ''
    const kpa = P.psi * I.PSI / 1000, out = [];
    if (kpa < 300 || kpa > 550) out.push(`${P.psi} psi`);
    if (D.g.md < 3 || D.g.md > 6) out.push(`a ${f(D.g.md, 2)} mm main bore`);
    if (D.both && (D.g.sd < 3 || D.g.sd > 6)) out.push(`a ${f(D.g.sd, 2)} mm spreader bore`);
    return out.join(' and ');
  }
  const median = drops => { const s = drops.slice().sort((a, b) => a.r - b.r); let acc = 0, tot = s.reduce((a, x) => a + x.q, 0); for (const x of s) { acc += x.q; if (acc >= tot / 2) return x.r; } return NaN; };
  const lineText = (ln, Lft) => `${ln.xs.length} heads, the first ${f(ln.xs[0] / FT, 0)} ft in, the last ${f(Lft - ln.xs[ln.xs.length - 1] / FT, 0)} ft from the far end`;
  function readouts(P, D) {
    if (live.status === 'error') return [['OpenSCAD', live.error, 'warn']];
    const out = [['OpenSCAD', !D.r ? 'loading the engine (11 MB), then rendering…' : D.fresh ? `rendered in ${(D.r.ms / 1000).toFixed(1)} s` : 'rendering…',
                  D.r && D.fresh ? 'ok' : 'warn']];
    if (!D.M) return out;
    const qm = D.M.flow.q * I.GPM, qs = D.S ? D.S.flow.q * I.GPM : 0, ch = chartAt(P.psi);   // flow.q is the nozzle's whole flow, spoon's share included
    const stock = Math.abs(D.g.md - 11 / 64 * IN) < 0.03 && Math.abs(D.g.sd - 1 / 8 * IN) < 0.03 && D.both;   // the sliders' 0.05 steps reach these
    const inhr = v => f(v * I.INHR, 3) + ' in/hr', Lft = D.L / FT;
    const near = pr => { const nb = Math.round(2 / pr.dr); let s = 0, w = 0; for (let b = 0; b < nb; b++) { s += pr.rate[b] * (2 * b + 1); w += 2 * b + 1; } return s / w; };
    if (D.block) {
      const C = D.chosen, F = C.F;
      out.push(
        ['Block', `${f(Lft, 0)} × ${P.width} ft (${P.acres} ac), ${LINES} lines ${SY} ft apart, heads every ${SPACINGS[P.spacing]} ft`, 'ok',
         `${F.heads.length} heads, ${f(F.heads.length * D.q * I.GPM, 0)} gal/min for the block (${f(F.heads.length * D.q * I.GPM / P.acres, 0)} gal/min an acre)`],
        ['Layout', (P.layout === 'Optimized' ? 'optimized: ' : 'as set: ') + (C.stagger ? `every other line's heads moved on ${f(C.stagger * 100, 0)} % of a spacing` : 'heads in line across the block'),
         'ok', 'the optimizer tries the stagger (none, a quarter, a half) and where each line starts and ends, for the most even water inside the block times the share that lands in it'],
        ...(F.lines.length ? F.lines.map((ln, j) => [`Line ${j + 1}`, lineText(ln, Lft), 'ok', `${f(ln.y / FT, 0)} ft in from the block's side`])
                           : [['Lines', 'no room for a head: the starts and stops overlap', 'warn']]),
        ['In the block', `CU ${f(F.cu, 0)} · ${f(F.outside * 100, 1)} % of the water lands outside it`, F.cu >= 80 ? 'ok' : 'warn',
         `mean ${inhr(F.mean)}; ${f(F.dry * 100, 1)} % of the block gets less than half the mean (its edges, mostly). Still air`],
        ...Object.entries(D.blocks).map(([name, B]) => [`${name} ft`, `CU ${f(B.F.cu, 0)}, ${f(B.F.outside * 100, 1)} % outside, ${B.F.heads.length} heads, ${inhr(B.F.mean)}`,
          'ok', `optimized: ${B.stagger ? `stagger ${f(B.stagger * 100, 0)} %` : 'no stagger'}; ` +
          B.F.lines.map((ln, j) => `line ${j + 1} from ${f(ln.xs[0] / FT, 0)} to ${f(Lft - ln.xs[ln.xs.length - 1] / FT, 0)} ft short of the end`).join(', ') +
          `; an endless grid of it: CU ${f(B.lap.cu, 0)}`]),
      );
      return out;
    }
    out.push(
      ['Flow', `${f(qm + qs)} gal/min` + (D.S ? ` (main ${f(qm)}, spreader ${f(qs)})` : ' (main only)'), 'ok',
       `Cd 0.96 × bore area × √(2 × ${P.psi} psi ÷ water's density)` + (stock && ch ? `; the head's chart: ${f(ch.q, 1)} gal/min` : '')],
      ['Jet speed', `${f(D.M.flow.v, 1)} m/s · ${f(D.M.flow.v / FT, 0)} ft/s`, 'ok', 'the same at both nozzles: it is the pressure that sets it'],
      ['Drops (main)', `half the water in drops under ${f(D.M.k.d50, 2)} mm`, fitOut(P, D) ? 'warn' : 'ok',
       `Kincaid 1996, straight-bore impacts: d50 = 0.31 + 11900 × bore ÷ pressure head, spread n = ${f(D.M.k.n, 2)}` +
       (fitOut(P, D) ? `; ${fitOut(P, D)}, outside the fit (about 44–80 psi, 3–6 mm bores): the sizes are extrapolated` : '')],
      ['Throw (main)', `${f(D.wet / FT, 1)} ft` + (stock && ch ? ` · the head's chart: ${f(ch.r, 1)} ft` : ''), 'ok',
       `the largest drop sampled, flown from the main nozzle ${f(P.riser, 1)} ft up, the jet whole for its first ${I.INTACT} m; ` +
       `the farthest water from either nozzle lands ${f(D.reach / FT, 1)} ft out` + (stock ? '; the chart\'s riser height isn\'t stated' : '')],
      ['By the riser', `${inhr(near(D.prof))} from one head within 2 m (6.6 ft)` + (D.both ? ` · ${inhr(near(D.profMain))} with the main alone` : ''), 'ok',
       'the ring a main nozzle alone leaves short (the spoon\'s spray included)'],
      ['The arm\'s spoon', P.spoon > 0 ? `in the stream ${f(P.spoon * 100, 0)} % of each stroke: then the whole flow is thrown ${f(P.spoon_el, 0)}° up and ${f(P.spoon_az, 0)}° to the side, half of it within ${f(median(D.K.drops) / FT, 0)} ft` : 'left out', 'warn',
       'the rest of the stroke the whole flow goes to the main stream. ASSUMED: the time in the stream, the angles, 80 % of the jet\'s speed kept and a 30° spread'],
      ['Turning', SPIN[P.spin] ? `${STEP}° a strike, a strike a second: once round in ${f(360 / STEP, 0)} s` + (SPIN[P.spin] > 60 ? ' (shown 4 × faster)' : '') : 'stopped', 'ok',
       'ASSUMED: the arm\'s beat and the head\'s step are set by its spring and spoon, not measured here'],
    );
    if (D.S) out.push(['Spreader', (D.g.defl > 0 ? `faces back; its fan leaves ${f(D.sprO.elev, 0)}° above level, ${P.fan}° wide` : 'faces back, a plain stream (no ramp)'), 'warn',
       'the ramp\'s fan width, speed lost and drop sizes are ASSUMED; nothing in the hole is narrower than the bore, and the ramp\'s gap is the bore + 0.3 mm']);
    // a fractional drill only when the bore is one (to 0.02 mm); otherwise the drill in mm
    const drill = d => { const n = Math.round(d / IN * 64); if (Math.abs(n * IN / 64 - d) >= 0.02) return `a ${f(d, 2)} mm drill`;
      let a = n, b = 64; while (a % 2 === 0 && b > 1) { a /= 2; b /= 2; } return `${a}/${b} in`; };
    out.push(['Finishing', `drill ${drill(D.g.md)} from the main's orifice` + (D.both ? `, ${drill(D.g.sd)} from the spreader's thread end` : '') +
       '; screw them in: the brass port finishes the threads', 'ok',
       'printed in ASA with a 0.6 mm nozzle. The land prints 0.4 mm under the drill, which sizes it. The main nozzle\'s 1/4 NPT is printed; the spreader\'s 1/8 NPT is too fine for 0.6 mm and prints as a plain taper that the brass port cuts. Tape or pipe putty seals. The spreader is drilled from the back: its ramp stands over its orifice']);
    if (P.CONV > 90) out.push(['Cone', `${P.CONV}°: past the 45° print limit`, 'warn']);
    return out;
  }

  function elevation(svg, P, D) {   // no WebGL: the streams from the side
    if (!D.M) { svg.innerHTML = '<text x="0" y="0" font-size="400" fill="var(--ink)">rendering…</text>'; return; }
    const top = Math.max(...D.all.flatMap(x => x.path.map(p => p[2])));
    const X = Math.max(D.reach, 5) * 1000, Hm = Math.max(2, top + 0.5) * 1000;
    svg.setAttribute('viewBox', `${-X - 500} ${-Hm} ${2 * X + 1000} ${Hm + 500}`);
    const line = (x, tok) => `<polyline fill="none" stroke="var(${tok})" stroke-width="30" opacity="0.6" points="${x.path.map(p => `${(p[0] * 1000).toFixed(0)},${(-p[2] * 1000).toFixed(0)}`).join(' ')}"/>`;
    svg.innerHTML = [`<line x1="${-X - 500}" y1="0" x2="${X + 500}" y2="0" stroke="var(--ink)" stroke-width="40"/>`,
      ...D.M.drops.filter((_, i) => i % 6 === 0).map(x => line(x, '--water')), ...(D.S ? D.S.drops.filter((_, i) => i % 6 === 0).map(x => line(x, '--p5')) : [])].join('');
  }

  const blockCtl = P => P.look === 'The block';
  A.run({
    title: 'Impact sprinkler nozzles', eyebrow: 'design-library / containment / impact-nozzle',
    blurb: 'Printed main and spreader nozzles on a working brass impact sprinkler, and a block of them.',
    params,
    controls: [
      { type: 'choice', key: 'look', label: 'Look at', affects: 'all',
        options: ['The spray', 'The head', 'The block'].map(l => ({ label: l, set: { look: l } })) },
      { type: 'choice', key: 'run', label: 'Run with', affects: 'all',
        options: ['Main and spreader', 'Main only'].map(l => ({ label: l, set: { run: l } })) },
      { type: 'choice', key: 'spin', label: 'The head', affects: 'all', options: Object.keys(SPIN).map(l => ({ label: l, set: { spin: l } })) },
      { key: 'psi', label: 'Pressure at the head', min: 25, max: 75, step: 1, unit: ' psi', affects: 'all' },
      { key: 'riser', label: 'Riser height', min: 1, max: 6, step: 0.5, unit: ' ft', affects: 'all' },
      { type: 'choice', key: 'spacing', label: 'Spacing (lines × heads)', affects: 'all', when: blockCtl,
        options: Object.keys(SPACINGS).map(l => ({ label: l + ' ft', set: { spacing: l } })) },
      { key: 'acres', label: 'Block', min: 0.5, max: 5, step: 0.25, unit: ' ac', affects: 'all', when: blockCtl },
      { key: 'width', label: 'Block width, across the lines', min: 150, max: 240, step: 5, unit: ' ft', affects: 'all', when: blockCtl,
        note: 'Three lines 60 ft apart need about 180 ft.' },
      { type: 'choice', key: 'layout', label: 'Heads placed', affects: 'all', when: blockCtl,
        options: ['Optimized', 'As set'].map(l => ({ label: l, set: { layout: l } })) },
      { key: 'stagger', label: 'Stagger between lines', min: 0, max: 0.5, step: 0.05, unit: ' of a spacing', affects: 'all', when: P => blockCtl(P) && P.layout === 'As set' },
      { key: 'x0', label: 'Lines start', min: 0, max: 60, step: 1, unit: ' ft in', affects: 'all', when: P => blockCtl(P) && P.layout === 'As set' },
      { key: 'x1', label: 'Lines stop', min: 0, max: 60, step: 1, unit: ' ft short of the end', affects: 'all', when: P => blockCtl(P) && P.layout === 'As set' },
      { key: 'spoon', label: 'Spoon in the stream', min: 0, max: 0.3, step: 0.01, unit: ' of each stroke', affects: 'all',
        note: 'While it is in, the whole flow goes to its spray; the rest of the stroke, all of it to the main stream. ASSUMED.' },
      { key: 'spoon_el', label: 'Spoon throws it', min: 0, max: 25, step: 1, unit: '° above level', affects: 'all', when: P => P.spoon > 0 },
      { key: 'spoon_az', label: 'and to the side', min: 0, max: 60, step: 5, unit: '°', affects: 'all', when: P => P.spoon > 0 },
      { key: 'M_D', label: 'Main bore', min: 3.5, max: 5.2, step: 0.05, unit: ' mm', affects: 'all',
        note: '9/64 in 3.57 · 5/32 3.97 · 11/64 4.37 (stock) · 3/16 4.76 · 13/64 5.16' },
      { key: 'S_D', label: 'Spreader bore', min: 2.35, max: 3.2, step: 0.05, unit: ' mm', affects: 'all', when: P => P.run === 'Main and spreader',
        note: '3/32 in 2.38 · 7/64 2.78 · 1/8 3.18 (stock). Wider and the ramp\'s foot leaves the 7/16 in tip.' },
      { key: 'S_DEFLECT', label: 'Spreader ramp', min: 0, max: 30, step: 5, unit: '°', affects: 'all', when: P => P.run === 'Main and spreader',
        note: 'How far the open ramp turns the spreader\'s jet down. 0 = no ramp, a plain stream.' },
      { key: 'fan', label: 'Spreader fan width', min: 0, max: 90, step: 5, unit: '°', affects: 'all', when: P => P.run === 'Main and spreader' && P.S_DEFLECT > 0,
        note: 'How wide the ramp spreads it (ASSUMED until a catch-can test).' },
      { key: 'S_PORT', label: 'Spreader port angle', min: 5, max: 30, step: 1, unit: '°', affects: 'all', when: P => P.run === 'Main and spreader',
        note: 'Unknown on the real head: measure it.' },
      { key: 'TRAJ', label: 'Trajectory', min: 20, max: 30, step: 1, unit: '°', affects: 'all', note: 'The head\'s range tube: 27° on this one.' },
      { key: 'M_VANES', label: 'Straightening vanes', min: 0, max: 4, step: 1, affects: 'all',
        note: 'In the main nozzle\'s inlet; published tests give 5–20 % more throw with vanes (not in the water model).' },
      { key: 'CONV', label: 'Inlet cone', min: 20, max: 90, step: 5, unit: '° included', affects: 'all',
        note: 'About 30° throws best (Li & Kawano). Shape only: the water model doesn\'t include it.' },
      { type: 'choice', key: 'slow', label: 'Water', affects: 'context', options: Object.keys(SLOW).map(k => ({ label: k, set: { slow: k } })) },
    ],
    derive, readouts, pieces, air, airLabel: 'Water', context, contextLabel: 'Ground', elevation, elevationBox: '-18000 -4000 36000 4500',
    turnRpm: P => SPIN[P.spin] || 0,
    explode: false, shadows: false,
    parts: [
      { n: 1, name: 'main nozzle, 1/4 NPT — printed in ASA (0.6 mm nozzle), drilled', tok: '--p3', status: 'design' },
      { n: 2, name: 'spreader nozzle, 1/8 NPT — printed in ASA as a plain taper, drilled', tok: '--p5', status: 'design' },
      { n: 3, name: 'impact head — bought (a stand-in, not measured)', tok: '--p4', status: 'design', opacity: 0.6 },
      { n: 4, name: 'arm and spoon — bought (stand-in)', tok: '--p2', status: 'design', opacity: 0.6 },
    ],
    at: [0, 0, 0],
    view: (P, D) => {
      const H = P.riser * FT * 1000;
      if (P.look === 'The head') return { center: [0, 0, H + 70], span: 260, theta: -0.9, phi: 1.2 };
      if (P.look === 'The block' && D.chosen) {
        const [ox, oy] = blockOrigin(D), L = D.L * 1000, W = D.W * 1000;
        return { center: [ox + L / 2, oy + W / 2, 0], span: Math.max(L, W) * 0.8, theta: -1.5708, phi: 0.25 };
      }
      const R = Math.max(10, (D.reach || 14) + 1) * 1000;
      return { center: [0, 0, R * 0.08], span: R * 1.45, theta: -1.45, phi: 1.28 };
    },
    meta: [['INDEX', 'C6-28'], ['SOURCE', 'impact-nozzle.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓ blanks'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
    public: {
      title: 'Impact sprinkler nozzles',
      eyebrow: 'Containment · C6 flow control · C6-28',
      blurb: 'Printed nozzles for a 3/4 in brass impact sprinkler: the main nozzle on a 1/4 in pipe thread, and a spreader facing the ' +
             'other way, built not to clog with sand. The head turns and its arm strikes; the OpenSCAD file renders again in your ' +
             'browser at every size; and the throw, the pattern and a whole block of heads, placed by an optimizer, are worked from it.',
      meta: [['INDEX', 'C6-28'], ['SOURCE', 'impact-nozzle.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓ blanks'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
      how: [
        '<b>The nozzles.</b> An impact head throws its main stream from one nozzle and fills in near the riser with a smaller spreader ' +
        'nozzle facing the other way. Rain Bird\'s 30H, the pattern this head follows, takes them on 1/4 in and 1/8 in pipe threads, and ' +
        'so do these; this head\'s seller states no thread size, so check one with a 1/4 in pipe fitting first. The main nozzle has ' +
        'straightening vanes in its inlet, a 30° cone and a straight bore twice its diameter long. A small spreader with a pin or slot ' +
        'inside plugs with sand, so this one has nothing inside narrower than its 1/8 in hole; its spread is made outside the hole, by an ' +
        'open ramp the jet strikes after it leaves, set back so any grain that passes the hole passes the ramp.',
        '<b>Printed, then finished by hand.</b> Each nozzle prints in ASA, inlet-down, with a 0.6 mm nozzle, its straight bore 0.4 mm ' +
        'under size. A fractional drill of the bore\'s size sizes it (from the orifice for the main nozzle, from the thread end for the ' +
        'spreader, whose ramp is in the way). The main nozzle\'s thread is printed; the spreader\'s is too fine for a 0.6 mm nozzle and ' +
        'prints as a plain taper. The brass port finishes both as they go in, and tape or pipe putty seals them.',
        '<b>The head is a stand-in.</b> It is drawn to place the nozzles and check that they clear the head and the arm\'s spoon; its ' +
        'sizes are not measured from a real head. The arm\'s beat and the head\'s step are assumed too: a strike a second, once round in ' +
        'a minute and a half. The water turns with the head as one piece; drops already in the air would really keep their heading.',
        '<b>The water is estimated, in still air.</b> Flow is the bore\'s area at a discharge coefficient of 0.96, which matches the ' +
        'head\'s published chart within 2 %. Drop sizes come from Kincaid, Solomon &amp; Oliphant (1996), measured on straight-bore impact ' +
        'sprinklers. The jet runs whole for its first metre, then each drop flies with the drag of a real falling drop. The throw this ' +
        'gives is within 4 % of the head\'s chart from 35 to 71 psi, and 9 % long at 28 psi. The spreader\'s fan is a guess until a ' +
        'catch-can test. Wind and evaporation are left out.',
        '<b>The stroke.</b> The arm\'s spring brings it back and it strikes the body, which turns the head a few degrees. For that moment ' +
        'its spoon sits in the main stream and turns the whole flow into a short spray off to the side; the push of the water throws the ' +
        'arm out against its spring, and for the rest of the stroke the whole flow goes to the long main stream. The page lets each out ' +
        'in its own bursts. How long the spoon stays in the stream, and where its spray goes, are sliders until a catch-can test sets them.',
        '<b>The block.</b> A block of three lines 60 ft apart, with heads every 60, 40 or 30 ft along them. Each head\'s ring of water is ' +
        'laid over the block, and an optimizer tries the stagger between lines and where each line starts and stops, for the most even ' +
        'water inside the block (Christiansen\'s coefficient) times the share of the water that lands in it. In still air the stagger ' +
        'gains little at these spacings; its real use is against wind, which this model doesn\'t have yet.',
      ],
    },
  });
})();
