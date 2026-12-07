// L6-03 — leaf spring: the AA/AAA negative contact in a TV remote (the Southco ¼-turn receptacle is the same
// element, its other exemplar). Coupon, not a teardown. 2026-09-24.
// A stamped strip hooks through a slot in the bay floor, lies up the end wall, bends at the top and comes back
// down into the bay at 40°; a dimple at its tip meets the cell's flat negative end.
// Load: the cell pushes the dimple −X toward the wall; the free leg bends about the top bend (the root); the
// fixed leg and the floor tab react it. The positive nub bears on a fixed plate at the far wall.
// Stroke — the L6 convention: a return element, so s LOADS the spring. s=0 the cell is tilted 30° into the
// bay, negative end resting on the relaxed dimple; s=1 pressed flat, nub on the plate, leaf at full preload.
// That is the real insertion, negative end first. The leaf deflects only as far as the far end needs to clear
// the plate — solved per frame, so the dimple sits at clr on the cell face and the nub rim at clr from the
// plate at every s; neither is a guessed number. Bay length is DERIVED: cell + preload + fits.
// Flexure: drawn DEFORMED — the free leg is a chain of 10 short boxes laid along a cantilever tip-load curve,
// w ∝ 3ξ²−ξ³, scaled to the solved tip. The shape a clamped strip takes, at a picture's accuracy; not stress.
// Click: none — no detent, no edge; the click you hear seating a cell is the door. clickAt null; overlapAt 1
// (both terminals bearing only at full stroke). warn only if a slider jams the dimple on the floor.
// Housing is floor + two end walls + one rail; the near rail is omitted so the leaf is seen. Leaf drawn 2 mm
// thick so it reads; a real strip is ~0.3 mm. Force unknown; rate not modelled (INDEX: it sets at the root).
// Mould: bay open-shut, the slot cored from below, no side action; the leaf is a bought stamped strip.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: .20, preload: 2.5, tilt: 30, cellR: 5.25, cellL: 43.5, nubR: 1.9, nubH: .8, bayW: 13.5, wallT: 4,
    wallH: 16, floorT: 3, railT: 3, leafT: 2, leafW: 9, zTop: 14, alpha: 40, L: 9.8, rodR: 1.6, tabZ: -2.4, nSeg: 10,
    plateT: 1.5, plateW: 9, plateH: 8 };
  function derive(p) {
    const c = Math.max(.05, p.clr), yc = p.bayW / 2, al = p.alpha * rad, sa = Math.sin(al), ca = Math.cos(al);
    const th = p.tilt * rad * (1 - p.s), st = Math.sin(th), ct = Math.cos(th), u = [ct, st], v = [-st, ct];
    const r0 = [c + p.leafT / 2, p.zTop - p.leafT / 2], tip0 = [r0[0] + sa * p.L, r0[1] - ca * p.L], cellZ = p.cellR + c;
    const xPlate = tip0[0] + p.rodR - p.preload + c + p.cellL + p.nubH + c, bayL = xPlate + p.plateT + c;
    const need = tip0[0] + (p.rodR + c) * ct + (tip0[1] - cellZ) * st + (p.cellL + p.nubH) * ct + p.nubR * st - xPlate + c;
    const dn = Math.max(0, need) / (ca + sa * st), dx = dn * ca;     // tip deflection normal to the leg / along X
    const w = q => { const t = q / p.L; return dn * (3 * t * t - t * t * t) / 2; };   // cantilever, tip load
    const pt = q => [r0[0] + sa * q - ca * w(q), r0[1] - ca * q - sa * w(q)];
    const chain = []; for (let i = 0; i <= p.nSeg; i++) chain.push(pt(p.L * i / p.nSeg));
    const tip = chain[p.nSeg], t = tip[1] - cellZ;                    // dimple sits t above the cell axis
    const F = [tip[0] + (p.rodR + c) * ct + t * st, tip[1] + (p.rodR + c) * st - t * ct];   // negative face centre
    const nubGap = xPlate - (F[0] + (p.cellL + p.nubH) * ct + p.nubR * st), rodBottom = tip[1] - p.rodR;
    return { c, yc, th, u, v, chain, tip, F, xPlate, bayL, cellZ, dx, dn, nubGap, rodBottom, jam: rodBottom < c + .1,
      overlapAt: 1, clickAt: null };
  }
  function pieces(p, d) {
    const yc = d.yc, W = p.bayW + p.railT, hw = p.leafW / 2 + d.c;
    const floorS = A.poly([[-p.wallT, 0], [d.bayL + p.wallT, 0], [d.bayL + p.wallT, W], [-p.wallT, W]]);
    floorS.holes.push(A.poly([[0, yc - hw], [p.leafT + 2 * d.c, yc - hw], [p.leafT + 2 * d.c, yc + hw], [0, yc + hw]]));
    const housing = [A.extrude(floorS, p.floorT, -p.floorT), A.cube(p.wallT, W, p.wallH, -p.wallT, 0, 0),
      A.cube(p.wallT, W, p.wallH, d.bayL, 0, 0), A.cube(d.bayL, p.railT, p.wallH, 0, p.bayW, 0)];
    const leaf = [A.cube(p.leafT, p.leafW, p.zTop - p.tabZ, d.c, yc - p.leafW / 2, p.tabZ)];
    for (let i = 0; i < p.nSeg; i++) {
      const a = d.chain[i], b = d.chain[i + 1], phi = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const e0 = i ? p.leafT / 2 : 0, e1 = i < p.nSeg - 1 ? p.leafT / 2 : 0;
      leaf.push(A.cube(len + e0 + e1, p.leafW, p.leafT, -e0, -p.leafW / 2, -p.leafT / 2).rotateY(-phi).translate(a[0], yc, a[1]));
    }
    leaf.push(A.cyl(p.rodR, p.rodR, p.leafW).rotateX(-PI / 2).translate(d.tip[0], yc - p.leafW / 2, d.tip[1]));
    const cell = [A.cyl(p.cellR, p.cellR, p.cellL), A.cyl(p.nubR, p.nubR, p.nubH, 0, 0, p.cellL)]
      .map(g => g.rotateY(PI / 2).rotateY(-d.th).translate(d.F[0], yc, d.F[1]));
    const plate = [A.cube(p.plateT, p.plateW, p.plateH, d.xPlate, yc - p.plateW / 2, d.cellZ - p.plateH / 2)];
    return [
      { part: 1, tag: 'bay housing / floor, end walls, far rail', geos: housing, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'leaf spring contact / tab, fixed leg, bent free leg, dimple', geos: leaf, at: [0, 0, 0], jump: true, union: true,   // one bent strip, drawn as overlapping boxes
        explode: [[0, 0, p.wallH + 4], [-(p.wallT + 10), 0, 0]] },
      { part: 3, tag: 'AAA cell / the retained object', geos: cell, at: [0, 0, 0], explode: [0, 0, 2 * p.cellR + 14] },
      { part: 4, tag: 'positive contact plate', geos: plate, at: [0, 0, 0], explode: [0, 0, p.wallH + 4] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 4.2, X = x => 14 + (x + p.wallT) * k, Z = z => 145 - z * k;
    const rect = (x0, x1, z0, z1, tok) => `<rect x="${X(x0)}" y="${Z(z1)}" width="${(x1 - x0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    const q = (a, b) => [d.F[0] + a * d.u[0] + b * d.v[0], d.F[1] + a * d.u[1] + b * d.v[1]];
    const pg = (pts, tok) => `<polygon points="${pts.map(([x, z]) => `${X(x).toFixed(1)},${Z(z).toFixed(1)}`).join(' ')}" fill="var(${tok})"/>`;
    const path = d.chain.map(([x, z], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Z(z).toFixed(1)}`).join(' ');
    svg.setAttribute('viewBox', '0 0 300 170');
    svg.innerHTML = `${rect(-p.wallT, d.bayL + p.wallT, -p.floorT, 0, '--p3')}${rect(-p.wallT, 0, 0, p.wallH, '--p3')}${rect(d.bayL, d.bayL + p.wallT, 0, p.wallH, '--p3')}
      ${rect(d.xPlate, d.xPlate + p.plateT, d.cellZ - p.plateH / 2, d.cellZ + p.plateH / 2, '--p7')}
      ${rect(d.c, d.c + p.leafT, p.tabZ, p.zTop, '--p1')}<path d="${path}" stroke="var(--p1)" stroke-width="${p.leafT * k}" fill="none" stroke-linejoin="round"/>
      <circle cx="${X(d.tip[0])}" cy="${Z(d.tip[1])}" r="${p.rodR * k}" fill="var(--p1)"/>
      ${pg([q(0, -p.cellR), q(p.cellL, -p.cellR), q(p.cellL, p.cellR), q(0, p.cellR)], '--p6')}
      ${pg([q(p.cellL, -p.nubR), q(p.cellL + p.nubH, -p.nubR), q(p.cellL + p.nubH, p.nubR), q(p.cellL, p.nubR)], '--p6')}
      <text x="6" y="10" font-size="9" fill="var(--ink)">SIDE · near rail removed · negative end first onto the dimple, then press the cell flat; the free leg bends about the top bend</text>
      <text x="6" y="167" font-size="9" fill="var(--ink)">cell ${(d.th / rad).toFixed(0)}° · leaf ${d.dx.toFixed(2)} / ${p.preload.toFixed(1)} mm · nub rim ${d.nubGap.toFixed(2)} mm off the plate · no click</text>`;
  }
  Atlas.run({
    title: 'Battery leaf contact', eyebrow: 'design-library / latches / battery-leaf-contact',
    blurb: 'The negative-end leaf spring in a remote\'s battery bay: a stamped strip hooked into the floor, up the wall, bent back into the bay. The cell goes in negative end first and is pressed flat; the free leg bends and the preload keeps both terminals bearing. Drawn deformed, along a cantilever curve. No click.',
    meta: [['Row', 'L6-03'], ['Exemplar', 'AA/AAA contact in a TV remote'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> The cell pushes the dimple toward the end wall. The free leg bends about the top bend, which is the root and the place a year of parked load takes its set. The fixed leg and the floor tab react it; the positive nub bears on a plate at the far wall.',
      '<b>Stroke.</b> A return element, so the slider loads the spring (the opposite of a catch row). s=0 the cell is tilted into the bay, negative end resting on the relaxed dimple; s=1 it is pressed flat, the nub meets the plate and the leaf carries the full preload. That is the real insertion. The bay length is derived from cell + preload + fits.',
      '<b>Solved, not guessed.</b> Each frame the leaf deflects only as far as the far end needs to clear the plate: the dimple sits at clearance on the cell face and the nub rim at clearance from the plate. The deflection reaches the full preload only when the cell is flat.',
      '<b>Deformed, not rotated.</b> The free leg is a chain of ten short boxes laid along a cantilever tip-load curve (w ∝ 3ξ²−ξ³) scaled to the solved tip. It is the shape a clamped strip takes, at a picture\'s accuracy, not a stress solution.',
      '<b>No click.</b> A leaf has no edge and no detent; it stores energy smoothly and gives it back the same way. clickAt null. Both terminals bear only at s=1, so overlapAt is 1.00.',
      '<b>Section.</b> The near rail is omitted so the leaf is seen in profile. Leaf drawn 2 mm thick so it reads; a real strip is about 0.3 mm. Force unknown; the rate is not modelled.',
      '<b>Print and mould.</b> Bay flat on its floor, open-shut, the slot cored from below, no side action. The leaf is a bought stamped strip, never a printed flexure — INDEX L6: an element parked under load for months is not a moulded flexure.',
      '<b>Colour.</b> Bay --p3 Overture red PETG; leaf --p1 Anycubic grey PETG stand-in for a stamped strip; cell --p6 Overture black PETG; plate --p7 Anycubic clear PETG.'
    ],
    public: {
      title: 'Battery leaf contact', eyebrow: 'Moraine Works / latches / battery leaf contact',
      blurb: 'The leaf spring at the negative end of a remote\'s battery bay, drawn bending as the cell is pressed home.',
      meta: [['Mechanism', 'stamped leaf spring, cantilever'], ['Exemplar', 'AA/AAA contact in a TV remote'], ['Force', 'unmeasured']],
      how: [
        '<b>What it does.</b> A stamped strip hooks into the floor, runs up the end wall and bends back into the bay. The cell pushes its dimple toward the wall and the free leg bends. That bend is the preload that keeps both terminals touching.',
        '<b>Stroke.</b> Negative end first onto the leaf, then press the cell flat. The bay is sized as cell length plus preload plus fits, so the far contact is met exactly when the cell is down.',
        '<b>Drawn bending.</b> The free leg is laid along a cantilever curve, so what you see is the shape a clamped strip takes, not a hinge and not a straight bar.',
        '<b>What a year does.</b> The strip takes a set at the top bend, where the stress is highest. Preload drops; the remote starts needing a tap. A stainless strip, not a plastic flexure, is why it lasts as long as it does.',
        '<b>No click.</b> Nothing stores energy behind an edge here. The click you hear is the battery door.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Presses the tilted cell flat. Zero is the leaf relaxed with the cell resting on it; one is seated with the full preload.', affects: 'all' },
      { key: 'preload', label: 'Preload deflection', min: .5, max: 3.5, step: .1, unit: ' mm', note: 'How far the dimple is pushed when the cell is flat. The bay length follows it.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Cell on the floor and dimple, tab in its slot, plate on the wall.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 170',
    readouts: (p, d) => [
      ['Click vs overlap', 'no click — by design; both terminals bearing at 1.00, clickAt null', 'ok'],
      ['Leaf', d.dx < .005 ? 'relaxed — the cell rests on the dimple; its far end is still clear of the plate'
        : `deflected ${d.dx.toFixed(2)} mm of ${p.preload.toFixed(1)} · tip ${d.dn.toFixed(2)} mm normal to the leg`, 'ok'],
      ['Cell', p.s > .995 ? 'flat and seated' : `tilted ${(d.th / rad).toFixed(0)}°, negative end on the dimple`, 'ok'],
      ['Positive terminal', p.s > .995 ? 'seated — nub bearing on the plate'
        : d.dx > .005 ? 'nub rim coming down the plate face at clearance' : `${d.nubGap.toFixed(2)} mm short of the plate`, 'ok'],
      ['Dimple clears the floor', d.jam ? `JAMMED — dimple ${d.rodBottom.toFixed(2)} mm off the floor; the leaf is propped, not sprung`
        : `${d.rodBottom.toFixed(2)} mm`, d.jam ? 'warn' : 'ok'],
      ['Root bend', 'the highest-stress point; the set a year takes lives here', 'ok'],
      ['Bay length', `${d.bayL.toFixed(1)} mm = cell ${(p.cellL + p.nubH).toFixed(1)} + preload ${p.preload.toFixed(1)} + fits`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['leaf spring', 'AAA cell']], moves: ['AAA cell', 'leaf spring'], stays: ['bay housing', 'positive contact plate'] },
    parts: [
      { n: 1, name: 'Bay housing', tok: '--p3' },
      { n: 2, name: 'Leaf spring contact', tok: '--p1' },
      { n: 3, name: 'AAA cell', tok: '--p6' },
      { n: 4, name: 'Positive contact plate', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [26, 6, 9], span: 70, theta: -1.90, phi: 0.95 }
  });
})();
