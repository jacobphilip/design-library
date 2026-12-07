// L6-02 — helical torsion spring; wooden clothes peg. Coupon, not a teardown.
// Two levers rock on a pin; a bought torsion spring is wound around it. Each
// straight leg is derived from its lever's inner-face angle — a gap is unrepresentable.
// Load: friction, jaw faces into the gripped cloth. Force unknown.
// s=0 jaws shut on the cloth; s=1 tails squeezed, jaws open. NO CLICK — clickAt null, overlapAt 0.
// Coil is a helix of stacked cylinders; end angles track the legs. Rigid levers, no flexure.
// Defaults: clr .20; cloth 2.4; wire Ø 2.3; ~3-turn helix; θmax 8°.
// Teaching: +Y of each lever cut away so the helix sits in the crotch and reads.
// Frame: whole peg at span 54 on landing; The coil preserves the span-21 detail.
// Two wooden halves + bought spring + pin. Side action N. Buy the spring.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, W: 12, t: 3.6, jawL: 22, tailL: 16, card: 2.4,
    // ⚠⚠ thMax 8 IS THE GEOMETRIC LIMIT — do not raise it. Measured 2026-09-19 by sweeping
    // the probe: 8 is clean, 9 clashes, and so does everything above. Both levers occupy the
    // same y band (slab(..., y0, y1) for each), which is right — a real peg's halves are in
    // one plane — so travel ends when the two TAILS meet, exactly as it does in the hand.
    // The modest 8 degrees is therefore a fact about the part, not a number picked to dodge
    // a failure. Wanting a wider gape means splaying the tails apart at rest in leverPts,
    // not turning this up.
    pinR: 2, wireR: 1.15, nTurns: 3, thMax: 8 };
  const ry = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, -x * s + z * c]; };
  function seg(ax, ay, az, bx, by, bz, r) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || .08;
    const th = Math.acos(Math.max(-1, Math.min(1, dz / L))), phi = Math.atan2(dy, dx);
    return A.cyl(r, r, L, 0, 0, 0, 10).rotateY(th).rotateZ(phi).translate(ax, ay, az);
  }
  function slab(pts, y0, y1) {
    return A.extrude(A.poly(pts), y1 - y0, 0).rotateX(PI / 2).translate(0, y1, 0);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), th = p.thMax * PI / 180 * p.s, r = p.wireR;
    const R = p.pinR + c + r + .12, zJ = p.card / 2, zT = R + r, ri = R + r + c;
    const xAJ = Math.sqrt(Math.max(.01, ri * ri - zJ * zJ));
    const xAT = -Math.sqrt(Math.max(.01, ri * ri - zT * zT));
    const xJ0 = ri + 1.2, xJ1 = xJ0 + p.jawL, xT0 = -(ri + 1.6), xT1 = xT0 - p.tailL;
    const hole = p.pinR + c, y0 = -p.W, bossH = 1.6;
    const yH0 = y0 + bossH + r + .55, yH1 = yH0 + p.nTurns * (2 * r + .4);
    const swingU = -th, swingL = th;
    const uA = ry(0, R, swingU), uB = ry(xT1, R, swingU);
    const lA = ry(0, -R, swingL), lB = ry(xT1, -R, swingL);
    const psiU = Math.atan2(uA[1], uA[0]), psiL = Math.atan2(lA[1], lA[0]);
    return { c, th, R, r, zJ, zT, ri, xAJ, xAT, xJ0, xJ1, xT0, xT1, hole, bossH,
      y0, yH0, yH1, swingU, swingL, uA, uB, lA, lB, psiU, psiL,
      mouth: 2 * ry(xJ1, zJ, swingU)[1],
      overlapAt: 0, clickAt: null, contact: p.s === 0 ? p.jawL : 0 };
  }
  function leverPts(p, d, sign) {
    const { zJ, zT, xAJ, xAT, xJ0, xJ1, xT0, xT1, ri } = d, t = p.t;
    const aJ = Math.atan2(zJ, xAJ), aT = Math.atan2(zT, xAT), arc = [];
    for (let i = 1; i < 8; i++) { const a = aT + (aJ - aT) * i / 8; arc.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    const raw = [[xAJ, zJ], [xJ1, zJ], [xJ1, zJ + t], [xJ0, zJ + t],
      [xT0, zT + t], [xT1, zT + t], [xT1, zT], [xAT, zT], ...arc];
    return sign > 0 ? raw : raw.map(([x, z]) => [x, -z]).reverse();
  }
  function pieces(p, d) {
    const y0 = d.y0, y1 = 0;
    const boss = (sign, swing) => {
      const a0 = sign > 0 ? .25 : PI + .25, a1 = sign > 0 ? PI - .25 : 2 * PI - .25;
      return A.extrude(A.arcSector(d.ri - .6, d.hole, a0, a1), d.bossH, 0)
        .rotateX(PI / 2).translate(0, y0 + d.bossH, 0).rotateY(swing);
    };
    const helix = [];
    const n = Math.ceil(p.nTurns * 20), a0 = d.psiL, a1 = d.psiU + 2 * PI * p.nTurns;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const p0 = [d.R * Math.cos(a0 + (a1 - a0) * t0), d.yH0 + (d.yH1 - d.yH0) * t0, d.R * Math.sin(a0 + (a1 - a0) * t0)];
      const p1 = [d.R * Math.cos(a0 + (a1 - a0) * t1), d.yH0 + (d.yH1 - d.yH0) * t1, d.R * Math.sin(a0 + (a1 - a0) * t1)];
      helix.push(seg(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p.wireR));
    }
    const pinL = p.W + Math.max(0, d.yH1) + 3.5;
    return [
      { part: 1, tag: 'lower lever / wooden half', geos: [slab(leverPts(p, d, -1), y0, y1).rotateY(d.swingL), boss(-1, d.swingL)],
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'upper lever / squeeze half', geos: [slab(leverPts(p, d, 1), y0, y1).rotateY(d.swingU), boss(1, d.swingU)],
        at: [0, 0, 0], stage: 1, explode: [0, 0, 22] },
      { part: 3, tag: 'gripped cloth / keeper', geos: [A.cube(p.jawL - 3, p.W - 1, p.card, d.xJ0 + 1.5, y0 + .5, -p.card / 2)],
        at: [0, 0, 0], explode: [28, 0, 0] },
      { part: 4, tag: 'torsion spring / coil and legs',
        geos: [...helix,
          seg(d.uA[0], d.yH1, d.uA[1], d.uB[0], d.yH1, d.uB[1], p.wireR),
          seg(d.lA[0], d.yH0, d.lA[1], d.lB[0], d.yH0, d.lB[1], p.wireR)],
        at: [0, 0, 0], jump: true, explode: [[0, 16, 0], [0, 16, 12]] },
      { part: 5, tag: 'pivot pin', geos: [A.cyl(p.pinR, p.pinR, pinL).rotateX(-PI / 2).translate(0, y0 - 1.5, 0)],
        at: [0, 0, 0], jump: true, explode: [0, pinL + 8, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 4.2, X = x => 150 + x * k, Z = z => 118 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rotPts = (sign) => leverPts(p, d, sign).map(([x, z]) => ry(x, z, sign > 0 ? d.swingU : d.swingL));
    svg.innerHTML = `${poly(rotPts(-1), '--p3')}${poly(rotPts(1), '--p4')}
      <rect x="${X(d.xJ0 + 1.5)}" y="${Z(p.card / 2)}" width="${(p.jawL - 3) * k}" height="${p.card * k}" fill="var(--p6)"/>
      <circle cx="${X(0)}" cy="${Z(0)}" r="${d.R * k}" fill="none" stroke="var(--p1)" stroke-width="${2 * p.wireR * k}"/>
      <line x1="${X(d.uA[0])}" y1="${Z(d.uA[1])}" x2="${X(d.uB[0])}" y2="${Z(d.uB[1])}" stroke="var(--p1)" stroke-width="${2 * p.wireR * k}" stroke-linecap="round"/>
      <line x1="${X(d.lA[0])}" y1="${Z(d.lA[1])}" x2="${X(d.lB[0])}" y2="${Z(d.lB[1])}" stroke="var(--p1)" stroke-width="${2 * p.wireR * k}" stroke-linecap="round"/>
      <circle cx="${X(0)}" cy="${Z(0)}" r="${p.pinR * k}" fill="var(--p7)"/>
      <text x="8" y="14" font-size="9">XZ · s=0 jaws grip · s=1 tails squeezed · legs on inner faces</text>
      <text x="8" y="228" font-size="9">${p.s === 0 ? 'HOLDING by friction' : 'OPEN'} · mouth ${d.mouth.toFixed(1)} mm · contact ${d.contact.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Torsion peg', eyebrow: 'design-library / latches / torsion-peg',
    blurb: 'Two wooden levers on a pin, closed by a helical torsion spring whose legs sit on the inner faces. Squeeze the tails and the jaws open.',
    meta: [['Row', 'L6-02'], ['Exemplar', 'wooden clothes peg'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Friction. The jaw faces bear on the gripped cloth; there is no hook. Holding force is unknown. Rate kθ≈Ed⁴/64DNa — it bends, it does not twist.',
      '<b>Stroke.</b> s=0 the spring legs press the tails apart and the jaws shut on the cloth. Squeeze (s→1) rotates both levers about the pin: tails together, jaws open. overlapAt 0; no click by design.',
      '<b>The legs.</b> Each straight leg is offset one wire radius from its lever inner face and rotated by the same angle. They cannot part. The coil is a real helix; its end angles track those legs.',
      '<b>Teaching pose.</b> +Y of each lever is cut away so the helix sits in the crotch. Explode lifts the upper half and draws the pin out along Y.',
      '<b>Mould / print.</b> Two halves + bought spring + pin. Print each half on its cheek. Lower lever --p3 Overture red PETG; upper --p4 Overture white PETG; cloth --p6 Overture black PETG; spring --p1 Anycubic grey PETG stand-in; pin --p7 Anycubic clear PETG. Buy the spring.'
    ],
    public: {
      title: 'Torsion peg', eyebrow: 'Moraine Works / latches / torsion peg',
      blurb: 'Two levers on a pin, closed by a helical torsion spring. Squeeze the tails to open the jaws.',
      meta: [['Mechanism', 'helical torsion spring'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A wooden clothes peg. The spring legs bear on the inside of each lever and hold the jaws shut on whatever sits between them.',
        '<b>How it releases.</b> Stroke squeezes the tails together about the pin. The jaws open and the cloth is free.',
        '<b>The click.</b> None, by design. The hold is friction on the jaw faces, not a detent.',
        '<b>What you are looking at.</b> Two levers, a pin, and a real helix whose two straight legs sit on the inner faces. The legs rotate with the levers; they do not hover.',
        '<b>Making it.</b> Two halves on their cheeks, a bought torsion spring, a pin. The spring is bought; do not print the wire.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 gripping; 1 squeezed / open', min: 0, max: 1, step: .01, note: 'Squeezes the tails; the jaws open about the pin.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Running fit of the pin in each hub.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 240',
    readouts: (p, d) => [
      ['Click vs overlap', 'no click — by design; overlapAt 0, clickAt null', 'ok'],
      ['Jaw contact', d.contact.toFixed(2) + ' mm' + (p.s > 0 ? ' (open)' : ' on the cloth'), 'ok'],
      ['Mouth opening', d.mouth.toFixed(2) + ' mm inner-face span', 'ok'],
      ['Coil', 'Ø ' + (2 * d.R).toFixed(2) + ' mm mean · wire Ø ' + (2 * p.wireR).toFixed(2) + ' · ~' + p.nTurns + ' turns', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', 'friction · jaw faces → gripped cloth; rate unknown', 'ok']
    ],
    works: { touch: [['upper lever', 'gripped'], ['lower lever', 'gripped'],
      ['upper lever', 'torsion'], ['lower lever', 'torsion'], ['torsion', 'pivot']],
      moves: ['upper lever', 'lower lever', 'torsion'], stays: ['gripped', 'pivot'] },
    parts: [
      { n: 1, name: 'Lower lever', tok: '--p3' },
      { n: 2, name: 'Upper lever', tok: '--p4' },
      { n: 3, name: 'Gripped cloth', tok: '--p6' },
      { n: 4, name: 'Torsion spring', tok: '--p1' },
      { n: 5, name: 'Pivot pin', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    views: [
      { label: 'Whole peg', center: [0, -3, 1], span: 54, theta: .4, phi: 1.12 },
      { label: 'The coil', center: [0, -2, 1], span: 21, theta: .55, phi: 1.2 }
    ],
    view: { center: [0, -3, 1], span: 54, theta: .4, phi: 1.12 }
  });
})();
