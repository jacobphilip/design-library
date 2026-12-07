// L5-18 — collet / taper: THE NO-CLICK CONTROL for the detent section. Coupon, not a teardown. 2026-09-24.
// Exemplar: a draw-in collet (5C-style). A slit collet with a 10° external cone is PULLED back into the
// spindle's internal taper by a drawbar; the wedge closes the fingers on the work. Nothing snaps, drops,
// buckles or goes over-centre — grip is friction that scales with drawbar pull. clickAt null, by design.
// Load: pull-out is +Z and torque about Z: work → finger bore → cone → spindle taper face, which stops it.
// overlapAt 0 — grip fades the moment the drawbar advances. Distinct from L3-10 twist-collet-nut (a nut
// unscrewed from the front); here the drawbar works from behind and the row is the L5 control.
// Stroke s: the drawbar ADVANCES (a lever closer letting go). Collet and drawbar move +Z by travel·s; the
// cone leaves the taper by the same amount and the fingers open — the gap that appears is lost grip.
// Flexure stand-in: each finger is rotated rigidly about its slit root; a real finger curves, the tip angle
// here is the chord. Spindle, drawbar, collet and work are arcSector 0…π bands: closed meshes, all on +Y.
// The taper is 0.5 mm steps: spindle bore = cone at the step TOP, finger = cone at the step BOTTOM − clr, so
// the pair touch at clr on every step corner and cannot cross at any s. The rear bore is relief.
// Half-angle vs friction angle is the teaching point: Morse (≈1.5°) is self-holding and needs a knock-out;
// ER (8°) and 5C (10°) are self-releasing. warn fires only when the taper slider makes the stroke incoherent.
// Real collets are steel; a moulded coupon is teaching-only and creeps. Force unknown, not modelled.
// Mould: the slit collet is M0 open-shut with the slits on the PL; the taper bore is a core pull, PL on the nose.
// Choice: 5C-style drawbar rather than a nut so the L5 control is not a second copy of L3-10.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, slope: .18, taperL: 18, rBack: 8, spinR: 16, spinBack: -38, colBack: -32, ringL: 6,
    travel: 7, dz: .5, slit: .12, shaftR: 5, shaftZ: -8, shaftL: 34, drawRo: 6.5, drawRi: 4, drawBack: -54, exZ: 34, exR: 28 };
  const band = (ro, ri, h, z, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), ax = p.travel * p.s, open = p.slope * ax;
    const taper = z => p.rBack + p.slope * (z + p.taperL);              // spindle bore radius, z in −taperL…0
    const rMouth = taper(0), zRoot = p.colBack + p.ringL, Lf = -zRoot;  // fingers run from the slit root to the nose at z=0
    const theta = Math.atan2(open, Lf), rm = (p.shaftR + p.rBack) / 2;
    const relief = Math.max(.8, (Lf - p.taperL) / Lf * p.slope * p.travel + .4);
    const boreBack = p.rBack + relief, shellRi = Math.max(rMouth, boreBack);
    const halfDeg = Math.atan(p.slope) * 180 / PI, wedge = 1 / p.slope;
    return { c, ax, open, taper, rMouth, zRoot, Lf, theta, rm, relief, boreBack, shellRi, halfDeg, wedge,
      wall: p.spinR - shellRi, noseWall: rMouth - p.shaftR - 2 * c, selfHold: halfDeg < 3, gap: c + open,
      overlapAt: 0, clickAt: null };
  }
  function finger(p, d, a0, a1) {
    const g = [], ri = p.shaftR + d.c, mid = (a0 + a1) / 2;
    for (let z = d.zRoot; z < -1e-6; z += p.dz) {
      const top = Math.min(z + p.dz, 0), ro = Math.min(p.rBack, d.taper(z)) - d.c;
      g.push(band(ro, ri, top - z, z, a0, a1));
    }
    return g.map(x => x.rotateZ(-mid).translate(-d.rm, 0, -d.zRoot).rotateY(d.theta).translate(d.rm, 0, d.zRoot).rotateZ(mid));
  }
  function pieces(p, d) {
    const spin = [band(p.spinR, d.shellRi, -p.spinBack, p.spinBack)];
    if (d.shellRi - d.boreBack > .3) spin.push(band(d.shellRi, d.boreBack, -p.taperL - p.spinBack, p.spinBack));
    for (let z = -p.taperL; z < -1e-6; z += p.dz) {
      const top = Math.min(z + p.dz, 0), ri = d.taper(top);
      if (d.shellRi - ri > .3) spin.push(band(d.shellRi, ri, top - z, z));
    }
    const col = [band(p.rBack - d.c, p.shaftR + d.c, p.ringL, p.colBack)]
      .concat(finger(p, d, p.slit, PI / 2 - p.slit), finger(p, d, PI / 2 + p.slit, PI - p.slit));
    const draw = [band(p.drawRo, p.drawRi, p.colBack - d.c - p.drawBack, p.drawBack)];
    const work = [band(p.shaftR, .4, p.shaftL, p.shaftZ)];
    return [
      { part: 1, tag: 'spindle nose / internal taper', geos: spin, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'drawbar / draw tube', geos: draw, at: [0, 0, d.ax], explode: [0, 0, -p.exZ] },
      { part: 3, tag: 'slit collet / cone and fingers', geos: col, at: [0, 0, d.ax], jump: true,
        explode: [[0, 0, p.exZ], [p.exR, 0, 0]] },
      { part: 4, tag: 'work shank / keeper', geos: work, at: [0, 0, 0], explode: [0, 0, p.exZ + 14] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.2, X = x => 150 + x * k, Z = z => 160 - z * k;
    const rect = (x0, x1, z0, z1, tok) =>
      `<rect x="${X(Math.min(x0, x1))}" y="${Z(Math.max(z0, z1))}" width="${Math.abs(x1 - x0) * k}" height="${Math.abs(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok) => rect(r0, r1, z0, z1, tok) + rect(-r1, -r0, z0, z1, tok);
    const pg = (pts, tok) => [1, -1].map(m => `<polygon points="${pts.map(([r, z]) => `${X(m * r)},${Z(z)}`).join(' ')}" fill="var(${tok})"/>`).join('');
    const rIn = p.shaftR + d.c, zC = p.colBack + d.ax, zT = -p.taperL + d.ax;
    svg.setAttribute('viewBox', '0 0 300 300');
    svg.innerHTML = `${both(d.shellRi, p.spinR, p.spinBack, 0, '--p3')}${both(d.boreBack, d.shellRi, p.spinBack, -p.taperL, '--p3')}
      ${pg([[p.rBack, -p.taperL], [d.rMouth, 0], [d.shellRi, 0], [d.shellRi, -p.taperL]], '--p3')}
      ${both(rIn, p.rBack - d.c, zC, zT, '--p5')}
      ${pg([[rIn, zT], [p.rBack - d.c, zT], [d.rMouth - d.c + d.open, d.ax], [rIn + d.open, d.ax]], '--p5')}
      ${both(p.drawRi, p.drawRo, p.drawBack + d.ax, zC - d.c, '--p4')}
      ${rect(-p.shaftR, p.shaftR, p.shaftZ, p.shaftZ + p.shaftL, '--p6')}
      <line x1="${X(p.rBack)}" y1="${Z(-p.taperL)}" x2="${X(d.rMouth)}" y2="${Z(0)}" stroke="var(--ink)" stroke-width="1"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">SECTION +Y · drawbar pulls the slit cone into the taper · no click, by design</text>
      <text x="8" y="292" font-size="9" fill="var(--ink)">half-angle ${d.halfDeg.toFixed(1)}° · cone ${d.ax.toFixed(1)} mm out · nose gap ${d.gap.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Draw-in collet — the no-click control', eyebrow: 'design-library / latches / drawbar-collet',
    blurb: 'A 5C-style draw-in collet: a drawbar pulls a slit cone into the spindle taper and the fingers close on the work. Grip is friction that scales with pull. Nothing stores energy to release abruptly, so there is no click — the control row for the detent section.',
    meta: [['Row', 'L5-18'], ['Exemplar', '5C draw-in collet'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pull-out is +Z and torque about Z. The work bears on the finger bore; the cone bears on the spindle taper, which is the face that stops it. Force unknown.',
      '<b>Stroke.</b> s=0 is drawn back and gripping. The drawbar advances (a lever closer letting go): collet and drawbar move +Z, the cone lifts out of the taper by the same distance and the fingers open. The nose gap growing is lost grip, not a detent.',
      '<b>Why no click.</b> Grip = drawbar pull × wedge ratio, continuously. A detent stores energy and lets it go at an edge; a taper has no edge and no store. clickAt null; overlapAt 0.',
      '<b>Half-angle.</b> Whether a taper holds without the drawbar is the half-angle against the friction angle: Morse (≈1.5°) sticks and needs a knock-out; ER (8°) and 5C (10°) let go as soon as pull is gone. The warn fires only when the slider makes this stroke incoherent.',
      '<b>Approximation.</b> Each finger is rotated rigidly about its slit root; a real finger curves and this tip angle is the chord. Threads on the drawbar are suppressed.',
      '<b>Section.</b> Everything is cut on +Y and kept there. The taper is 0.5 mm steps: bore at the step top, finger at the step bottom less clearance, so they touch at clearance on every corner and never cross.',
      '<b>Print and mould.</b> Print each half on its cut face. The slit collet is M0 open-shut with the slits on the parting line; the taper bore is a core pull. Production collets are steel; a moulded coupon creeps.',
      '<b>Colour.</b> Spindle --p3 Overture red PETG; drawbar --p4 Overture white PETG; collet --p5 Overture green PETG; work --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'Draw-in collet — the no-click control', eyebrow: 'Moraine Works / latches / draw-in collet',
      blurb: 'A drawbar pulls a slit cone into a taper and the fingers close on the work. Grip is friction that scales with pull. There is no click, and that is the point.',
      meta: [['Mechanism', 'slit collet + drawbar + taper'], ['Exemplar', '5C draw-in collet'], ['Force', 'unmeasured']],
      how: [
        '<b>Holding.</b> The drawbar pulls the cone back into the taper. The slits close on the work. Friction carries pull and torque.',
        '<b>Stroke.</b> The drawbar advances and the cone lifts out of the taper. The fingers open as far as the taper lets them.',
        '<b>No click.</b> Grip scales with pull and fades with it. Nothing stores energy to let go at an edge, so there is nothing to hear. This is the control the detent rows are measured against.',
        '<b>Half-angle.</b> A shallow taper sticks on its own and needs a knock-out; a steep one lets go the moment pull is gone. Neither clicks.',
        '<b>Making it.</b> Production collets are steel. A moulded coupon is geometry, not a tool holder. Force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Advances the drawbar. Zero is drawn back and gripping.', affects: 'all' },
      { key: 'slope', label: 'Taper, radial per mm', min: .03, max: .30, step: .01, note: 'Half-angle = atan(slope). Under about 3° a taper is self-holding (Morse); 8–10° is self-releasing (ER, 5C).', affects: 'all' },
      { key: 'travel', label: 'Drawbar travel', min: 3, max: 10, step: .5, unit: ' mm', note: 'How far the cone lifts at full stroke. The nose opens by slope × travel.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Cone on the taper, work in the bore, drawbar on the collet. Round fit floor .05 mm.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 300',
    readouts: (p, d) => [
      ['Click vs overlap', 'no click — by design; overlapAt 0, clickAt null', 'ok'],
      ['Grip', p.s < .005 ? 'seated — cone bearing on the taper, fingers closed on the work'
        : `released — cone ${d.ax.toFixed(1)} mm out of the taper, nose open ${d.open.toFixed(2)} mm`, 'ok'],
      ['Taper half-angle', `${d.halfDeg.toFixed(1)}° · wedge ratio ${d.wedge.toFixed(1)}:1 (friction ignored) · Morse ≈1.5°, ER 8°, 5C 10°`
        + (d.selfHold ? ' — SELF-HOLDING: advancing the drawbar would not free it; it needs a knock-out' : ' — self-releasing'), d.selfHold ? 'warn' : 'ok'],
      ['Spindle wall at the mouth', d.wall.toFixed(2) + ' mm', d.wall < 2 ? 'warn' : 'ok'],
      ['Finger wall at the nose', d.noseWall.toFixed(2) + ' mm', d.noseWall < 2 ? 'warn' : 'ok'],
      ['Rear bore relief', d.relief.toFixed(2) + ' mm radial — the collet is located by the taper alone', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['slit collet', 'work shank'], ['slit collet', 'spindle nose'], ['drawbar', 'slit collet']],
      moves: ['drawbar', 'slit collet'], stays: ['spindle nose', 'work shank'] },
    parts: [
      { n: 1, name: 'Spindle nose / internal taper', tok: '--p3' },
      { n: 2, name: 'Drawbar', tok: '--p4' },
      { n: 3, name: 'Slit collet', tok: '--p5' },
      { n: 4, name: 'Work shank', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 5, -12], span: 80, theta: -1.40, phi: 1.15 }
  });
})();
