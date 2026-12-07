// L2-09 — mushroom head; 3M Dual Lock SJ3550/3560. Macro TEACHING PAIR, not a field:
// 12 stalks on the fixed strip, 6 on the peel strip, ~5x scale, dims not measured.
// ⚠ The production article is made by a special web process (stems extruded then
// heads formed on the web), NOT by a latch tool — no mould story applies to it.
// Load: ±Z tension across the pair. Each peel-strip head's flat TOP face bears on
// the flat UNDERSIDE of the four fixed heads it sits between (offset half a pitch
// both ways). The taper on the other face of each head is the push-together lead-in.
// Stroke is PEEL: s=0 pressed home; the front xf runs from the +X end to the −X end
// and the strip beyond it tilts up `peel`°. Rows pop one at a time — the zipper.
// Choice: the tilt is rigid and the stalks stay vertical (a real backing bends and
// the stems flex); a head that is passing the fixed heads shrinks to rPass — the
// flex stand-in, as the fir-tree ribs fold. Zipper convention: overlapAt = clickAt
// = the +X row popping free. A warn fires only for a slider that makes it fail:
// heads fouling stems (pitch/rh), no bite (pitch/rh), last row never clearing (peel).
// Print: both strips flat on the backing, heads up; the underside of every head is
// a 2 mm overhang. Fixed backing is a rimmed sheet with a socket at each stalk.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, pitch: 9, rs: 1.6, rh: 4, hs: 6, th: 2, tb: 3, nx: 4, ny: 3, peel: 30, margin: 1 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(0.05, p.clr), d = p.pitch / Math.SQRT2, tanA = Math.tan(A.rad(p.peel));
    const bite = 2 * p.rh - d, fit = d - p.rh - p.rs - c, Zt0 = 2 * p.hs - c;
    const L = p.nx * p.pitch / 2 + p.margin, W = p.ny * p.pitch / 2 + p.margin;
    const xh = -L, xEnd = L, xf = xEnd - p.s * 2 * L, need = 2 * p.th + c;
    const nu = p.nx - 1, cols = [];
    for (let k = 0; k < nu; k++) {
      const x = (k - (nu - 1) / 2) * p.pitch, lift = Math.max(0, x - xf) * tanA;
      cols.push({ x, lift, released: lift >= need, passing: lift > c && lift < need });
    }
    const xLast = cols[nu - 1].x, clickAt = clamp((xEnd - (xLast - need / tanA)) / (2 * L));
    const lastClear = (cols[0].x - xh) * tanA - need;
    const rPass = Math.max(p.rs + 0.15, d - p.rh - c);
    const nRel = cols.filter(q => q.released).length, pass = cols.findIndex(q => q.passing);
    return { c, d, tanA, bite, fit, Zt0, L, W, xh, xEnd, xf, need, cols, clickAt, overlapAt: clickAt,
      falseClick: false, lastClear, rPass, nRel, pass, hold: nRel < nu, bury: Math.min(p.tb - 0.3, p.rs * tanA + 0.2),
      webT: 1.2, rimH: p.tb + 1.6, wt: 2.6 };
  }
  function fixedStalk(p, d, x, y) {
    return A.lathe([[0, -d.webT], [p.rs, -d.webT], [p.rs, p.hs], [p.rh, p.hs], [p.rh, p.hs + 0.45 * p.th],
      [p.rs + 0.5, p.hs + p.th], [0, p.hs + p.th]], 40).translate(x, y, 0);
  }
  function peelStalk(p, d, q, y) {
    const base = d.Zt0 + q.lift, zt = base - p.hs, zb = zt - p.th;
    const rH = q.passing ? d.rPass : p.rh, rt = Math.min(p.rs + 0.5, rH - 0.05);
    return A.lathe([[0, zb], [rt, zb], [rH, zb + 0.55 * p.th], [rH, zt], [p.rs, zt],
      [p.rs, base + d.bury], [0, base + d.bury]], 40).translate(q.x, y, 0);
  }
  function pieces(p, d) {
    const low = [], up = [], nr = p.ny - 1, ang = A.rad(p.peel);
    for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++)
      low.push(fixedStalk(p, d, (i - (p.nx - 1) / 2) * p.pitch, (j - (p.ny - 1) / 2) * p.pitch));
    const x0 = Math.max(d.xf, d.xh), Lf = x0 - d.xh, Lt = d.xEnd - x0;
    if (Lf > 0.05) up.push(A.cube(Lf, 2 * d.W, p.tb, d.xh, -d.W, d.Zt0));
    if (Lt > 0.05) up.push(A.cube(Lt / Math.cos(ang), 2 * d.W, p.tb, 0, -d.W, 0).rotateY(-ang).translate(x0, 0, d.Zt0));
    for (const q of d.cols) for (let r = 0; r < nr; r++) up.push(peelStalk(p, d, q, (r - (nr - 1) / 2) * p.pitch));
    const sh = A.poly([[-d.L, -d.W], [d.L, -d.W], [d.L, d.W], [-d.L, d.W]]);
    for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++)
      sh.holes.push(A.circ(p.rs + d.c, (i - (p.nx - 1) / 2) * p.pitch, (j - (p.ny - 1) / 2) * p.pitch));
    const back = [A.extrude(sh, d.webT, -d.webT),
      A.cube(2 * d.L, d.wt, d.rimH - d.webT, -d.L, -d.W, -d.rimH),
      A.cube(2 * d.L, d.wt, d.rimH - d.webT, -d.L, d.W - d.wt, -d.rimH),
      A.cube(d.wt, 2 * d.W - 2 * d.wt, d.rimH - d.webT, -d.L, -d.W + d.wt, -d.rimH),
      A.cube(d.wt, 2 * d.W - 2 * d.wt, d.rimH - d.webT, d.L - d.wt, -d.W + d.wt, -d.rimH)];
    return [
      { part: 1, tag: 'fixed backing / rimmed tray', geos: back, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'fixed mushroom heads / keeper', geos: low, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 3, tag: 'peel strip: backing and heads / actuator + catch', geos: up,
        at: [0, 0, 0], jump: true, explode: [0, 0, 26] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.6, X = x => 160 + x * k, Z = z => 178 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const rect = (x, z, w, h, tok) => poly([[x, z], [x + w, z], [x + w, z + h], [x, z + h]], tok);
    const head = (x, z0, rH, up, tok) => {                    // up: taper on top (fixed) or below (peel)
      const rt = Math.min(p.rs + 0.5, rH - 0.05);
      return poly(up ? [[x - rH, z0], [x + rH, z0], [x + rH, z0 + .45 * p.th], [x + rt, z0 + p.th], [x - rt, z0 + p.th], [x - rH, z0 + .45 * p.th]]
        : [[x - rH, z0], [x + rH, z0], [x + rH, z0 - .55 * p.th], [x + rt, z0 - p.th], [x - rt, z0 - p.th], [x - rH, z0 - .55 * p.th]], tok);
    };
    let b = rect(-d.L, -d.webT, 2 * d.L, d.webT, '--p3') + rect(-d.L, -d.rimH, d.wt, d.rimH - d.webT, '--p3') + rect(d.L - d.wt, -d.rimH, d.wt, d.rimH - d.webT, '--p3');
    for (let i = 0; i < p.nx; i++) { const x = (i - (p.nx - 1) / 2) * p.pitch; b += rect(x - p.rs, 0, 2 * p.rs, p.hs, '--p6') + head(x, p.hs, p.rh, true, '--p6'); }
    const x0 = Math.max(d.xf, d.xh), top = d.Zt0 + (d.xEnd - x0) * d.tanA;
    if (x0 - d.xh > 0.05) b += rect(d.xh, d.Zt0, x0 - d.xh, p.tb, '--p4');
    if (d.xEnd - x0 > 0.05) b += poly([[x0, d.Zt0], [d.xEnd, top], [d.xEnd, top + p.tb], [x0, d.Zt0 + p.tb]], '--p4');
    for (const q of d.cols) { const base = d.Zt0 + q.lift, rH = q.passing ? d.rPass : p.rh;
      b += rect(q.x - p.rs, base - p.hs, 2 * p.rs, p.hs, '--p4') + head(q.x, base - p.hs, rH, false, q.passing ? '--p5' : '--p4'); }
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${b}<path d="M${X(d.xf)} ${Z(-d.rimH) + 6} v-4" stroke="var(--ink)" fill="none"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · peel front xf = ${d.xf.toFixed(1)} · tension ±Z · head top on head underside</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${d.hold ? 'HOLDING' : 'RELEASED'} · ${d.nRel}/${d.cols.length} rows popped${d.pass >= 0 ? ' · row ' + (d.pass + 1) + ' flexing through' : ''}</text>`;
  }
  Atlas.run({
    title: 'Mushroom-head dual lock', eyebrow: 'design-library / latches / mushroom-dual-lock',
    blurb: 'Two strips of mushroom-headed stalks, offset half a pitch, pressed together so each head hooks under four others. Peel from one end and the rows let go one at a time — a zipper, not a snap.',
    meta: [['Row', 'L2-09'], ['Exemplar', '3M Dual Lock SJ3550 / SJ3560'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> Tension across the pair (±Z). Every peel-strip head sits below four fixed heads with its flat top face under their flat undersides — the whole field shares the load. Pulling straight apart loads all rows at once, which is why it is strong; peeling loads one row, which is why it opens.',
      '<b>Stroke.</b> Peel. s=0 pressed home with ' + P.clr + ' mm play. The peel strip tilts about its far (−X) edge and the front runs toward it; each row rises through the fixed heads and pops free. Increase Stroke and watch the rows go in order.',
      '<b>Click.</b> A zipper of pops. clickAt = overlapAt = the +X row clearing the fixed heads. The passing head is drawn shrunk to stand in for the flex of both heads — a real head bends, it does not shrink.',
      '<b>Mould.</b> None: the real strip is made on a web — stems extruded, heads formed hot on the web. Model it here for the geometry lesson, not the tool. A printed coupon at this scale is a moulding of nothing that exists.',
      '<b>Print.</b> Strips flat, heads up. The underside of every head is a flat overhang the thickness of the head; keep it ≥ 2 mm and short. The fixed backing is a rimmed sheet with a socket at each stalk. Force unmeasured.',
      '<b>Colour.</b> Fixed backing --p3; fixed heads --p6 (keeper); the peel strip is one piece --p4 (actuator + catch) because its stalk roots sit inside the tilted backing. A flexing head shows --p5 in the elevation.'
    ],
    public: {
      title: 'Mushroom-head dual lock', eyebrow: 'Moraine Works / latches / mushroom dual lock',
      blurb: 'Two fields of mushroom heads pressed together interlock; peeled apart they let go a row at a time.',
      meta: [['Catch', 'interlocking mushroom heads'], ['Release', 'peel from one end'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A re-closable fastener that holds hard in tension and opens easily in peel — panels, covers, anything removed for service. Both halves are the same strip.',
        '<b>How it holds.</b> Each head on one strip sits between four on the other, its flat top under their flat undersides. Pull straight off and every row resists together.',
        '<b>How it opens.</b> Peel. The row at the free end flexes through first and pops; the next follows. Move Stroke and watch the zipper run to the far end. Rows never let go all at once.',
        '<b>Making it.</b> The real strip is made by a continuous web process, not in a mould. This is a scaled teaching pair; dimensions are not the product\'s.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — peel', min: 0, max: 1, step: 0.01, note: 'Tilts the peel strip about its far edge. Rows pop in order from the near end.', affects: 'all' },
      { key: 'rh', label: 'Head radius', min: 2.5, max: 5, step: 0.1, unit: ' mm', note: 'Bite is 2·rh minus the diagonal pitch. Too big and heads foul the stems next to them.', affects: 'all' },
      { key: 'pitch', label: 'Pitch', min: 7, max: 12, step: 0.5, unit: ' mm', note: 'Head-to-head distance is pitch/√2. Tight fouls the stems; loose loses the bite.', affects: 'all' },
      { key: 'peel', label: 'Peel angle', min: 15, max: 60, step: 5, unit: '°', note: 'Shallow and the far row never lifts clear of the fixed heads at full stroke.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Bite', d.bite.toFixed(2) + ' mm radial head overlap', d.bite < 0.5 ? 'warn' : 'ok'],
      ['Head past stem', d.fit.toFixed(2) + ' mm (negative = fouls)', d.fit < 0 ? 'warn' : 'ok'],
      ['Rows', d.nRel + '/' + d.cols.length + ' popped' + (d.pass >= 0 ? ' · row ' + (d.pass + 1) + ' flexing through' : ''), 'ok'],
      ['Click vs overlap', 'zipper: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), 'ok'],
      ['Zipper', Math.abs(p.s - d.clickAt) < 0.012 ? 'CLICK — near row popping free' : (d.hold ? 'holding' : 'released'), 'ok'],
      ['Far row at full peel', d.lastClear.toFixed(2) + ' mm clear of the fixed heads', d.lastClear < 0 ? 'warn' : 'ok'],
      ['Load / land', '±Z tension · head top face on head underside, four per head', 'ok']
    ],
    works: { touch: [['peel strip', 'fixed mushroom']], moves: ['peel strip'], stays: ['fixed backing', 'fixed mushroom'] },
    parts: [
      { n: 1, name: 'Fixed backing — rimmed tray', tok: '--p3' },
      { n: 2, name: 'Fixed mushroom heads — keeper', tok: '--p6' },
      { n: 3, name: 'Peel strip, backing and heads — actuator + catch', tok: '--p4' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 7], span: 60, theta: -0.55, phi: 1.42 }
  });
})();
