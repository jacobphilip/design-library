// L4-24 — swing-top / EZ-cap; coupon. Wire and seal are bought; cap and lever mould.
// Load +Z (pressure popping the stopper): seal → neck rim; cap → lever hub → bail → lug.
// s=0 lever down past centre, cap seated; s=1 lever up, plug clear of the bore.
// Click: over-centre impact (L5-12). overlapAt = plug leaving the neck.
// Neck is an explicit +Y half-ring (the bore the plug sits in); lug is a bored plate.
// The bail returns along Y through a bored lever boss; its exposed end marks the wire joint.
// Defaults: clr .20; past 1.62 mm; overlapAt ≈ .38; clickAt is solved from the joint centres.
// Choice: straight cap lift, full seal carried under the disc; stroke is a linkage schematic,
// not a fixed-wire-length simulation or a swing-aside teardown.
// Rigid lever. Mould: lever splits through Y bores; cap PL off seal land, Y core for the ear bore.
(function () {
  const A = Atlas, PI = Math.PI, rad = d => d * PI / 180;
  const P = { s: 0, clr: .2, ro: 12, ri: 9, rim: 22, ax: 19, az: 18, cx: 14,
    arm: 8, bJoin: 25, hubR: 2.6, wireHubR: 3.4, earT: 3, earR: 4, levT: 4.2, levW: 5.2, yLev: 1.2,
    capT: 3.2, capR: 14, plugH: 7, sealT: 2.4, sealRo: 13.6, sealRi: 10, lift: 12,
    fold: 0, openA: 105, wireR: 1.3, lugD: 5, segs: 20 };
  const rot = (x, z, a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  const arc = (r, n) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(i * PI / n), r * Math.sin(i * PI / n)]);
  const ring = (ro, ri, h, z, n) => A.extrude(A.poly([...arc(ro, n), ...arc(ri, n).reverse()]), h, z);
  function pose(p, s) {
    const capZ = p.rim + p.sealT + s * p.lift, Cz = capZ + p.capT + p.hubR;
    const phi = rad(p.fold + s * (p.openA - p.fold));
    const bx = p.hubR + p.arm - p.levT / 2, local = rot(bx, -p.bJoin, phi);
    const Bx = p.cx + local[0], Bz = Cz + local[1];
    const ACx = p.cx - p.ax, ACz = Cz - p.az, ABx = Bx - p.ax, ABz = Bz - p.az;
    const cross = ACx * ABz - ACz * ABx, ac = Math.hypot(ACx, ACz) || 1;
    return { capZ, Cz, phi, Bx, Bz, cross, past: cross / ac };
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), now = pose(p, p.s), closed = pose(p, 0);
    const plugR = p.ri - c, overlapAt = (p.plugH - p.sealT) / p.lift;
    let lo = 0, hi = 1; const c0 = closed.cross;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (pose(p, mid).cross * c0 > 0) lo = mid; else hi = mid; }
    const clickAt = Math.abs(c0) < 1e-6 ? 0 : hi;
    // Keep the lever inboard of the fixed lug; the two Y pins cross only their own bores.
    const lugY = p.yLev + p.levW + c;
    const yW = lugY + p.lugD + p.wireR + c;
    const sealRo = p.sealRo, sealRi = p.sealRi;
    return { c, plugR, overlapAt, clickAt, falseClick: clickAt >= overlapAt, pops: closed.past <= .05,
      yW, lugY, sealRo, sealRi, closedPast: closed.past, ...now };
  }
  function pieces(p, d) {
    const y0 = p.yLev, w = p.levW, yW = d.yW, n = p.segs, hr = p.wireR + d.c;
    const L = [[p.hubR / 2, -p.levT / 2], [p.hubR + p.arm, -p.levT / 2], [p.hubR + p.arm, -p.bJoin + hr],
      [p.hubR + p.arm - p.levT, -p.bJoin + hr], [p.hubR + p.arm - p.levT, p.levT / 2], [p.hubR / 2, p.levT / 2]]
      .map(([x, z]) => { const q = rot(x, z, d.phi); return [q[0] + p.cx, q[1] + d.Cz]; });
    const leverSh = A.poly(L);
    const lever = A.extrude(leverSh, w).rotateX(PI / 2).translate(0, y0 + w, 0);
    const wireHub = A.tube(p.wireHubR, hr, w).rotateX(-PI / 2).translate(d.Bx, y0, d.Bz);
    const earY = y0 - d.c - p.earT;
    const hub = A.cyl(p.hubR, p.hubR, w + p.earT + 2 * d.c, 0, 0, 0)
      .rotateX(-PI / 2).translate(p.cx, earY - d.c, d.Cz);
    const earSh = A.poly([[p.cx - p.earR, d.capZ + p.capT / 2],
      [p.cx + p.earR, d.capZ + p.capT / 2], [p.cx + p.earR, d.Cz + p.earR],
      [p.cx - p.earR, d.Cz + p.earR]]);
    earSh.holes.push(A.circ(p.hubR + d.c, p.cx, d.Cz));
    const ear = A.extrude(earSh, p.earT).rotateX(PI / 2).translate(0, earY + p.earT, 0);
    const lugSh = A.poly([[p.ri, p.az - 4.5], [p.ro + 11, p.az - 4.5], [p.ro + 11, p.rim], [p.ri, p.rim]]);
    lugSh.holes.push(A.circ(hr, p.ax, p.az));
    const lug = A.extrude(lugSh, p.lugD).rotateX(PI / 2).translate(0, d.lugY + p.lugD, 0);
    const dx = d.Bx - p.ax, dz = d.Bz - p.az, wL = Math.hypot(dx, dz) || .01;
    const wire = [
      A.cyl(p.wireR, p.wireR, yW - d.lugY, 0, 0, 0).rotateX(-PI / 2).translate(p.ax, d.lugY, p.az),
      A.cyl(p.wireR, p.wireR, wL, 0, 0, 0).rotateY(Math.atan2(dx, dz)).translate(p.ax, yW, p.az),
      // The return is the crossbar, through B's real bore and protruding on the viewing side.
      A.cyl(p.wireR, p.wireR, yW - y0 + p.wireR * 2, 0, 0, 0)
        .rotateX(-PI / 2).translate(d.Bx, y0 - p.wireR * 2, d.Bz)
    ];
    return [
      { part: 1, tag: 'bottle neck / housing, sectioned bore and lug',
        geos: [ring(p.ro, p.ri, p.rim, 0, n), lug],
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'moulded lever / L-handle and hub', geos: [lever, hub, wireHub],
        at: [0, 0, 0], stage: 1, jump: true, explode: [[0, 20, 0], [0, 0, 28]] },
      { part: 3, tag: 'stopper cap / plug',
        geos: [A.cyl(p.capR, p.capR, p.capT, 0, 0, d.capZ), A.cyl(d.plugR, d.plugR, p.plugH, 0, 0, d.capZ - p.plugH), ear],
        at: [0, 0, 0], stage: 2, explode: [0, 0, 22] },
      // Cap clears the plug first during explode; then the complete gasket leaves sideways.
      { part: 4, tag: 'bought seal / cap gasket', geos: [A.tube(d.sealRo, d.sealRi, p.sealT, 0, 0, d.capZ - p.sealT)],
        at: [0, 0, 0], stage: 3, explode: [0, -32, 0] },
      { part: 5, tag: 'bought bail wire / formed U', geos: wire, at: [0, 0, 0], jump: true,
        explode: [[0, 18, 0], [0, 18, 12]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.1, X = x => 130 + x * k, Z = z => 175 - z * k;
    svg.innerHTML = `<rect x="${X(-p.ro)}" y="${Z(p.rim)}" width="${2 * p.ro * k}" height="${p.rim * k}" fill="var(--p3)"/>
      <rect x="${X(-p.ri)}" y="${Z(p.rim)}" width="${2 * p.ri * k}" height="${p.rim * k}" fill="var(--stage)"/>
      <rect x="${X(-p.sealRo)}" y="${Z(d.capZ)}" width="${2 * p.sealRo * k}" height="${p.sealT * k}" fill="var(--p6)"/>
      <rect x="${X(-p.capR)}" y="${Z(d.capZ + p.capT)}" width="${2 * p.capR * k}" height="${p.capT * k}" fill="var(--p5)"/>
      <rect x="${X(-d.plugR)}" y="${Z(d.capZ)}" width="${2 * d.plugR * k}" height="${p.plugH * k}" fill="var(--p5)" fill-opacity=".85"/>
      <line x1="${X(p.ax)}" y1="${Z(p.az)}" x2="${X(d.Bx)}" y2="${Z(d.Bz)}" stroke="var(--p7)" stroke-width="3"/>
      <line x1="${X(p.cx)}" y1="${Z(d.Cz)}" x2="${X(d.Bx)}" y2="${Z(d.Bz)}" stroke="var(--p4)" stroke-width="5"/>
      <line x1="${X(p.ax)}" y1="${Z(p.az)}" x2="${X(p.cx)}" y2="${Z(d.Cz)}" stroke="var(--ink)" stroke-dasharray="3 2"/>
      ${[[p.ax, p.az, 'A'], [d.Bx, d.Bz, 'B'], [p.cx, d.Cz, 'C']].map(([x, z, label]) => `<circle cx="${X(x)}" cy="${Z(z)}" r="3" fill="var(--p7)"/><text x="${X(x) + 5}" y="${Z(z)}" font-size="9">${label}</text>`).join('')}
      <text x="8" y="14" font-size="10">XZ · +Z pressure · seal → rim · cap → lever → bail → lug</text>
      <text x="8" y="198" font-size="9">${d.pops ? 'AT/BEFORE CENTRE' : 'past ' + d.past.toFixed(2) + ' mm'} · cap ${d.capZ.toFixed(1)}</text>`;
  }
  Atlas.run({
    title: 'Bail-wire clamp', eyebrow: 'design-library / latches / bail-wire-clamp',
    blurb: 'A formed wire bail and a moulded lever press a stopper into a bottle neck. Lift the lever through centre and the stopper releases.',
    meta: [['Row', 'L4-24'], ['Exemplar', 'swing-top bottle'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pressure in the bottle tries to pop the stopper +Z. The seal bears on the neck rim; the cap bears on the lever hub; the bail wire takes that into the neck lug.',
      '<b>Stroke.</b> s=0 the L-shaped lever hangs down the neck, past centre, cap seated. Stroke rotates the lever up and lifts the cap until the plug is clear of the bore. This is a straight-lift linkage schematic: the wire is re-posed between joints, not a fixed-length kinematic simulation.',
      '<b>Click.</b> Over-centre impact (L5-12). On closing the plug must enter the neck before the slap. A closed pose at or before centre pops open; the readout warns. Force unknown.',
      '<b>Teaching pose.</b> The neck is a +Y half-ring. The complete gasket travels beneath the cap. The bail passes through the lug and the lever’s lower bored boss; the upper trunnion runs in the cap ear. The exposed pin ends show all three joint centres. Explode withdraws the bail, then jumps the lever clear: it must first rotate past the lug before its trunnion can withdraw along Y. The cap lifts off next.',
      '<b>Mould / print.</b> Lever parts through its bore axes. Cap parts around the rim off the seal land, with a Y side core for the ear bore. Print the lever on its broad face and the cap disc face down; watch bore bridging. Buy the wire and the seal. Neck --p3 Overture red PETG; lever --p4 Overture white PETG; cap --p5 Overture green PETG; seal --p6 Anycubic brown PETG stand-in; wire --p7 Anycubic grey PETG stand-in for bought wire.'
    ],
    public: {
      title: 'Bail-wire clamp', eyebrow: 'Moraine Works / latches / bail-wire clamp',
      blurb: 'A formed wire bail over-centre linkage presses a stopper into a neck. Lift the lever through centre and the stopper releases.',
      meta: [['Mechanism', 'over-centre bail'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a stopper in a bottle neck against internal pressure. The seal is the land; the bail is the tension member.',
        '<b>How it releases.</b> Stroke lifts the lever through dead centre. The cap and its gasket lift straight up until the plug leaves the bore. This coupon poses the linkage to show release; it does not simulate a constant-length wire or the subsequent swing aside.',
        '<b>Past centre is the lock.</b> Closed, the wire joint sits past the line from the lug to the lever hub, so pressure drives the lever further closed. At or before centre the same pressure opens it.',
        '<b>The click.</b> The slap through centre. On closing the plug must already be in the neck. Wire and seal are bought; the moulded parts are the cap and the lever.',
        '<b>Making it.</b> The lever parts through its bore axes. The cap parts off the seal land and needs a transverse core for its pivot ear. Buy the wire and seal.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 seated past centre; 1 stopper off', min: 0, max: 1, step: .01, note: 'Flips the lever through centre and lifts the cap off the rim.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Plug in the neck bore.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 280 210',
    readouts: (p, d) => [
      ['Past centre (closed)', d.pops ? 'AT/BEFORE CENTRE — pops open' : d.closedPast.toFixed(2) + ' mm signed', d.pops ? 'warn' : 'ok'],
      ['Click vs overlap', 'centre at ' + d.clickAt.toFixed(2) + '; plug clears at ' + d.overlapAt.toFixed(2), d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Bail slap', d.falseClick ? 'FALSE CLICK' : d.pops ? 'NO LOCK' : Math.abs(p.s - d.clickAt) < .02 ? 'CLICK — geometric centre' : p.s < d.clickAt ? 'past centre · seated' : p.s < d.overlapAt ? 'unlocked · plug still in bore' : 'RELEASED', d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Plug in bore', (p.rim - (d.capZ - p.plugH)).toFixed(2) + ' mm remaining', p.s === 1 && d.capZ - p.plugH <= p.rim + d.c ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', '+Z on the stopper · seal on the rim', d.pops ? 'warn' : 'ok']
    ],
    works: { touch: [['bail', 'lug'], ['bail', 'lever'], ['lever', 'stopper'], ['seal', 'stopper'], ['seal', 'neck']], moves: ['lever', 'stopper', 'bail', 'seal'], stays: ['neck'] },
    parts: [
      { n: 1, name: 'Bottle neck / housing', tok: '--p3' },
      { n: 2, name: 'Moulded lever', tok: '--p4' },
      { n: 3, name: 'Stopper cap', tok: '--p5' },
      { n: 4, name: 'Bought seal', tok: '--p6' },
      { n: 5, name: 'Bought bail wire', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [2, 4, 22], span: 62, theta: -.55, phi: 1.12 }
  });
})();
