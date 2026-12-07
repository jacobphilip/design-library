// L3-10 — Dremel collet nut; coupon, not a teardown. Real collet and nut are METAL.
// A slit tapered collet is drawn into the spindle taper by the nut; the slits squeeze onto the shaft.
// Load +Z (bit pull-out) and torque: shaft → collet bore → collet outer taper → spindle taper.
// Stroke unscrews the nut. Threads suppressed; equivalent lead is reported. Mesh lifts, does not
// spin, so the +Y section stays put. Jaws translate outward as a stand-in for hoop opening.
// clickAt null; overlapAt 0 — grip relaxes as soon as the taper unloads. No click, by design.
// Nut and spindle are arcSector 0…π (no lathe). Fingers reach the cut so the slit wall is the view.
// Spindle is one half-tube plus taper steps (a bore, not stacked washers). clr .20/face, floor .05.
// Defaults: taper 0.16 radial/mm, 8 mm travel. Force unknown. M0 slotted collet; nut thread wants an unscrewing core.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .20, shaftR: 4, shaftWall: 2.2, shaftZ: -6, shaftL: 42,
    rTip: 7, slope: .16, taperL: 16, colL: 14, zCol: 2, n: 8, travel: 8, lead: 2.5,
    spinR: 15.2, nutRo: 20, lipT: 3.2, skirt: 10, holeAdd: .4,
    aA0: 0, aA1: 1.22, aB0: 1.92, aB1: PI, exZ: 36, exR: 28 };
  const band = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), ax = p.travel * p.s, open = p.slope * ax;
    const dz = p.taperL / p.n, hole = p.shaftR + p.slope * p.travel + c + p.holeAdd;
    const colTop = p.zCol + p.colL, outerTop = p.rTip + p.slope * colTop - c;
    return { c, ax, open, dz, hole, colTop, outerTop, lipCatch: outerTop - hole,
      gap: c + open, overlapAt: 0, clickAt: null, turns: ax / p.lead,
      wall: p.spinR - (p.rTip + p.slope * p.taperL) };
  }
  function jaw(p, d, a0, a1) {
    const g = [], mid = (a0 + a1) / 2, ox = d.open * Math.cos(mid), oy = d.open * Math.sin(mid);
    for (let z = p.zCol; z < d.colTop - 1e-6; z += d.dz) {
      const top = Math.min(z + d.dz, d.colTop), ro = p.rTip + p.slope * top - d.c, ri = p.shaftR + d.c;
      g.push(A.extrude(A.arcSector(ro, ri, a0, a1), top - z, z).translate(ox, oy, 0));
    }
    return g;
  }
  function pieces(p, d) {
    const mouth = p.rTip + p.slope * p.taperL, spin = [band(p.spinR, mouth, p.taperL, 0)];
    for (let z = 0; z < p.taperL - 1e-6; z += d.dz) {
      const ri = p.rTip + p.slope * (z + d.dz);
      if (mouth - ri > 0.3) spin.push(band(mouth, ri, d.dz, z));
    }
    const nutZ = p.taperL + d.c;
    const nut = [band(p.nutRo, p.spinR + d.c, p.skirt, nutZ - p.skirt),
      band(p.nutRo, d.hole, p.lipT, nutZ)];
    return [
      { part: 1, tag: 'spindle body / tapered bore', geos: spin, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'collet nut / sectioned lip', geos: nut, at: [0, 0, d.ax], jump: true,
        explode: [[0, 0, p.exZ], [p.exR, 0, 0]] },
      { part: 3, tag: 'slotted collet / slit fingers',
        geos: jaw(p, d, p.aA0, p.aA1).concat(jaw(p, d, p.aB0, p.aB1)),
        at: [0, 0, d.ax], jump: true, explode: [[0, 0, p.exZ], [0, p.exR, 0]] },
      { part: 4, tag: 'bit shank / keeper', geos: [band(p.shaftR, p.shaftR - p.shaftWall, p.shaftL, p.shaftZ)],
        at: [0, 0, 0], explode: [0, 0, p.exZ + 12] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 150 + x * k, Z = z => 210 - z * k;
    const rect = (x0, x1, z0, z1, tok) =>
      `<rect x="${X(Math.min(x0, x1))}" y="${Z(Math.max(z0, z1))}" width="${Math.abs(x1 - x0) * k}" height="${Math.abs(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok) => rect(r0, r1, z0, z1, tok) + rect(-r1, -r0, z0, z1, tok);
    const zC = p.zCol + d.ax, z1 = zC + p.colL, zN = p.taperL + d.c + d.ax;
    const rIn = p.shaftR + d.c + d.open, rOut0 = p.rTip + p.slope * p.zCol - d.c + d.open;
    const rOut1 = p.rTip + p.slope * d.colTop - d.c + d.open;
    svg.setAttribute('viewBox', '0 0 300 230');
    svg.innerHTML = `${both(p.rTip, p.spinR, 0, p.taperL, '--p3')}
      ${both(p.spinR + d.c, p.nutRo, zN - p.skirt, zN, '--p4')}
      ${both(d.hole, p.nutRo, zN, zN + p.lipT, '--p4')}
      <polygon points="${X(rIn)},${Z(zC)} ${X(rOut0)},${Z(zC)} ${X(rOut1)},${Z(z1)} ${X(rIn)},${Z(z1)}" fill="var(--p5)"/>
      <polygon points="${X(-rIn)},${Z(zC)} ${X(-rOut0)},${Z(zC)} ${X(-rOut1)},${Z(z1)} ${X(-rIn)},${Z(z1)}" fill="var(--p5)"/>
      ${both(p.shaftR - p.shaftWall, p.shaftR, p.shaftZ, p.shaftZ + p.shaftL, '--p6')}
      <line x1="${X(p.rTip)}" y1="${Z(0)}" x2="${X(p.rTip + p.slope * p.taperL)}" y2="${Z(p.taperL)}" stroke="var(--ink)" stroke-width="1"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">SECTION +Y · nut draws the slit collet into the taper · no click</text>
      <text x="8" y="220" font-size="9" fill="var(--ink)">gap ${d.gap.toFixed(2)} mm · lip catch ${d.lipCatch.toFixed(2)} mm · ${d.turns.toFixed(2)} turns</text>`;
  }
  Atlas.run({
    title: 'Twist collet nut', eyebrow: 'design-library / latches / twist-collet-nut',
    blurb: 'A Dremel-style collet nut: a slit tapered collet is drawn into a matching taper. Tightening squeezes the slits onto the shaft. There is no click.',
    meta: [['Row', 'L3-10'], ['Exemplar', 'Dremel collet nut'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Bit pull-out is +Z and torque about Z. The shaft bears on the collet bore; the collet outer cone bears on the spindle taper. Force unknown.',
      '<b>Stroke.</b> s=0 is tight. Unscrewing lifts the nut (equivalent lead reported; the mesh does not spin, so the section stays on +Y). The collet follows the lip out of the taper and the two fingers translate outward — a stand-in for hoop opening. A real finger curves.',
      '<b>Click.</b> None, by design. clickAt is null. A faint thread tick is not modelled. The gap readout growing is lost grip, not a detent.',
      '<b>Section.</b> Spindle and nut cut on +Y. The fingers reach that cut, so the slit wall is the teaching face; the taper land is the cut. Production is metal; a moulded coupon is teaching-only and will creep.',
      '<b>Print and mould.</b> Print each half on its cut face. Slotted collet is M0; the nut thread wants an unscrewing core. Parting off the taper land.',
      '<b>Colour.</b> Spindle --p3 Overture red PETG; nut --p4 Overture white PETG; collet --p5 Overture green PETG; shaft --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'Twist collet nut', eyebrow: 'Moraine Works / latches / twist collet',
      blurb: 'A slit collet drawn into a taper. Tightening grips a shaft. There is no click.',
      meta: [['Mechanism', 'slit collet + taper nut'], ['Exemplar', 'rotary-tool collet'], ['Force', 'unmeasured']],
      how: [
        '<b>Holding.</b> The nut draws a slit cone into a matching taper. The slits close on the shaft. Friction carries pull and torque.',
        '<b>Stroke.</b> Unscrewing lifts the nut and the collet follows it out of the taper. The fingers open. Threads are shown as their equivalent lead.',
        '<b>No click.</b> By design. The gap opening around the shaft is lost grip, not a detent. clickAt is null.',
        '<b>Making it.</b> Production collets are metal. A moulded coupon is geometry, not a tool holder; it will creep under load. Force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Unscrews the nut and opens the collet. Zero is tight on the taper.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Taper land, nut on spindle, shaft in the bore. Round fit floor .05 mm.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 230',
    readouts: (p, d) => [
      ['Shaft / collet gap', d.gap.toFixed(2) + ' mm radial' + (d.gap > .6 ? ' — loose' : ''), d.gap > 1.2 ? 'warn' : 'ok'],
      ['Nut lip catch', d.lipCatch.toFixed(2) + ' mm of collet face under the lip', d.lipCatch < 1.5 ? 'warn' : 'ok'],
      ['Equivalent twist', d.turns.toFixed(2) + ' turns · lead ' + p.lead.toFixed(2) + ' mm (threads suppressed)', 'ok'],
      ['Click vs overlap', 'no click, by design; overlapAt 0, clickAt null', 'ok'],
      ['Spindle wall', d.wall.toFixed(2) + ' mm at the mouth', d.wall < 2 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['slotted collet', 'bit shank'], ['slotted collet', 'spindle body'], ['collet nut', 'slotted collet']], moves: ['collet nut', 'slotted collet'], stays: ['spindle body', 'bit shank'] },
    parts: [
      { n: 1, name: 'Spindle / tapered bore', tok: '--p3' },
      { n: 2, name: 'Collet nut / sectioned lip', tok: '--p4' },
      { n: 3, name: 'Slotted collet', tok: '--p5' },
      { n: 4, name: 'Bit shank', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 6, 10], span: 50, theta: -1.50, phi: 1.10 }
  });
})();
