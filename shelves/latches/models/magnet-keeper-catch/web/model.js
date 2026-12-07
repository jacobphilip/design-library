// L5-09 — magnet + steel keeper; cabinet magnetic catch. Coupon, not a teardown.
// Load +Y on the door: NOTHING hooks. Hold is the field; force collapses with gap.
// No flexure, no geometric overlap. overlapAt is null by design; clickAt = 0 is the
// armature slam on close. That slam is an impact, not a buckle.
// Stroke pulls the door +Y. s=0 is closed with a 0.05 mm display gap; s=1 is 16 mm out.
// Housing is an OPEN POCKET — floor, back, two sides, mounting ears; roof off, front open.
// Magnet is proud of the wall ends so polymer stays off the mating faces (L6-09).
// Defaults: clr .20, pocket 16×12×8, magnet 14.8×10.8×5.6. Force unknown — do not invent N.
// Mould: M0 open pocket, side action N; magnet captured after moulding (glue / press).
// BUY the magnet and the steel keeper — none recorded in the shop.
// Explode: door +Y 28, keeper +Y 14 — the plate comes off the door face toward the magnet, not
// through it; magnet up out of the pocket, then aside. Screw holes drawn as dark countersinks.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, t: 2.5, pw: 16, pd: 12, ph: 8,
    mW: 14.8, mD: 10.8, mH: 5.6, proud: 0.8, kT: 2.4, kW: 16, kH: 12,
    doorT: 3.2, doorW: 30, doorH: 24, travel: 16, ear: 8, gap0: 0.05 };
  function derive(p) {
    const c = Math.max(0.05, p.clr), gap = p.gap0 + p.s * p.travel;
    const W = p.pw + 2 * p.t, D = p.pd + p.t, H = p.t + p.ph;
    const magFit = p.mW + 2 * c <= p.pw && p.mD + 2 * c <= p.pd && p.mH + c < p.ph;
    return { c, gap, W, D, H, magFit, clickAt: 0, overlapAt: null, falseClick: false,
      yMag0: p.proud - p.mD, zMag: p.t + c, yKeep: p.proud + gap,
      wall: p.t, pocketOK: magFit && p.proud > 0 };
  }
  function house(p, d) {
    const t = p.t, W = d.W, D = d.D, ph = p.ph, pd = p.pd, e = p.ear;
    return [
      A.cube(W, D, t, -W / 2, -D, 0),
      A.cube(W, t, ph, -W / 2, -D, t),
      A.cube(t, pd, ph, -W / 2, -pd, t),
      A.cube(t, pd, ph, W / 2 - t, -pd, t),
      A.cube(e, e, t, -W / 2 - e, -D / 2 - e / 2, 0),
      A.cube(e, e, t, W / 2, -D / 2 - e / 2, 0)
    ];
  }
  function pieces(p, d) {
    return [
      { part: 1, tag: 'housing / open magnet pocket', geos: house(p, d),
        dark: [-1, 1].map(s => A.cyl(1.2, 2.2, 1, s * (d.W + p.ear) / 2, -d.D / 2, p.t - 0.97)),   // countersinks in the ears
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'door / actuator', geos: [
        A.cube(p.doorW, p.doorT, p.doorH, -p.doorW / 2, d.yKeep + p.kT, 0)
      ], at: [0, p.s * p.travel, 0], explode: [0, 28, 0] },
      { part: 3, tag: 'bought magnet / catch', geos: [
        A.cube(p.mW, p.mD, p.mH, -p.mW / 2, d.yMag0, d.zMag)
      ], at: [0, 0, 0], explode: [[0, 0, 16], [22, 0, 0]] },
      { part: 4, tag: 'steel keeper plate', geos: [
        A.cube(p.kW, p.kT, p.kH, -p.kW / 2, d.yKeep, d.zMag)
      ], dark: [A.cyl(2.2, 1.2, 1).rotateX(-Math.PI / 2).translate(0, d.yKeep - 0.03, d.zMag + p.kH / 2)],   // countersunk screw, magnet side
      at: [0, p.s * p.travel, 0], explode: [0, 14, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = y => 70 + y * k, Z = z => 168 - z * k;
    const rect = (y, z, w, h, tok) => `<rect x="${X(y)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const t = p.t, D = d.D, bits = [];
    bits.push(rect(-D, 0, D, t, '--p3'));
    bits.push(rect(-D, t, t, p.ph, '--p3'));
    bits.push(rect(-p.pd, t, p.t, p.ph, '--p3'));
    bits.push(rect(d.yMag0, d.zMag, p.mD, p.mH, '--p5'));
    bits.push(rect(d.yKeep, d.zMag, p.kT, p.kH, '--p6'));
    bits.push(rect(d.yKeep + p.kT, 0, p.doorT, p.doorH, '--p4'));
    const g0 = p.proud, g1 = d.yKeep;
    bits.push(`<path d="M${X(g0)} ${Z(d.zMag + p.mH + 1.2)} H${X(g1)}" fill="none" stroke="var(--ink)"/>`);
    svg.setAttribute('viewBox', '0 0 340 200');
    svg.innerHTML = `${bits.join('')}
      <text x="8" y="14" font-size="9" fill="var(--ink)">YZ · load +Y on the door · no land, no hook</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">air gap ${d.gap.toFixed(2)} mm · ${p.s === 0 ? 'SLAM / CLOSED' : 'OPEN — field falls with gap'}</text>`;
  }
  Atlas.run({
    title: 'Magnet keeper catch', eyebrow: 'design-library / latches / magnet-keeper-catch',
    blurb: 'A moulded housing with an open pocket holds a bought magnet. A steel keeper on the door slams against it. Nothing hooks. Stroke pulls the door away and the hold dies with the air gap.',
    meta: [['Row', 'L5-09'], ['Exemplar', 'cabinet magnetic catch'], ['Force', 'unknown — buy and weigh']],
    how: [
      '<b>What it holds.</b> Door pull (+Y). There is no geometric engagement: no hook, no rib, no overlap. The field holds until the gap grows. Polymer stays off the mating faces; the magnet sits proud of the wall ends.',
      '<b>Stroke.</b> s=0 is closed with a 0.05 mm display gap. Stroke pulls the door away. At s=1 the air gap is 16 mm and the hold is gone. Return slams the keeper onto the magnet.',
      '<b>Click.</b> Armature slam at contact (s=0). overlapAt is none, by design — this is the catalogue\'s no-geometry control. The slam lasts; what dies is the hold, as gap, rust, glue or debris grows.',
      '<b>Mould.</b> Open pocket, side action N. The magnet is captured after moulding (glue or press). A single moulded part can never be a magnet.',
      '<b>Buy.</b> Magnet and steel keeper — none recorded in the shop. Do not invent a holding force; there is no constant magnet rate (L6-09). Print the housing floor-down, ears on the bed. Screw holes are drawn as dark countersinks, two in the ears and one in the keeper; a real coupon drills them.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; door --p4 Overture white PETG; magnet --p5 Overture green PETG display stand-in (buy the magnet); keeper --p6 Anycubic grey PETG display stand-in (buy steel).'
    ],
    public: {
      title: 'Magnet keeper catch', eyebrow: 'Moraine Works / latches / magnet keeper',
      blurb: 'The only catch in this catalogue with no geometric engagement. A bought magnet in an open pocket holds a steel plate; pull the door and the hold dies with the air gap.',
      meta: [['Detent', 'armature slam'], ['Hold', 'field only — nothing hooks'], ['Force', 'unmeasured']],
      how: [
        '<b>Nothing hooks anything.</b> There is no overlap, no rib and no pawl. The door is held by a field and released by growing the air gap. Holding force collapses with distance; this model does not assign a number.',
        '<b>Stroke.</b> Closed is a near-touch. Stroke pulls the door off the magnet. The click on return is the keeper slamming into the magnet — an impact, not a buckle.',
        '<b>The pocket.</b> The housing is an open box: floor, back, two sides, mounting ears. The roof is off and the front is open so the magnet is visible in its own colour. The magnet sits proud so plastic stays off the mating faces.',
        '<b>Making it.</b> Mould the open pocket and capture the magnet after moulding. Buy the magnet and the steel keeper; a printed block is a stand-in only. Print the housing on its floor. The screw countersinks are drawn as dark inserts, not cut.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — pull the door', min: 0, max: 1, step: 0.01, note: 'Grows the air gap. There is no hook to clear. Return to 0 to slam.', affects: 'all' },
      { key: 'proud', label: 'Magnet proud of walls', min: 0.2, max: 2, step: 0.1, unit: ' mm', note: 'Keeps polymer off the mating faces. The keeper must hit the magnet, not the housing.', affects: 'all' },
      { key: 'clr', label: 'Pocket clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Running room around the bought magnet. Warns if the magnet no longer fits.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 200',
    readouts: (p, d) => [
      ['Air gap', d.gap.toFixed(2) + ' mm', 'ok'],
      ['Geometric engagement', 'NONE — nothing hooks anything', 'ok'],
      ['Holding force', 'collapses with distance; unmeasured; no constant magnet rate', 'ok'],
      ['Click vs overlap', 'slam at s=0; overlapAt none — by design', 'ok'],
      ['Armature', p.s === 0 ? 'CLICK — keeper slams the magnet' : 'open; field falls as the gap grows', 'ok'],
      ['Magnet', 'BUY — none recorded in the shop', d.magFit ? 'ok' : 'warn'],
      ['Pocket', d.magFit ? 'open pocket; magnet seats; roof off, front open' : 'magnet does not fit the pocket', d.magFit ? 'ok' : 'warn'],
      ['Load / land', '+Y on the door · no land — the field is the hold', 'ok']
    ],
    works: { touch: [], moves: ['door', 'steel keeper'], stays: ['housing', 'bought magnet'] },
    parts: [
      { n: 1, name: 'Housing — open magnet pocket', tok: '--p3' },
      { n: 2, name: 'Door — actuator', tok: '--p4' },
      { n: 3, name: 'Magnet — bought', tok: '--p5' },
      { n: 4, name: 'Steel keeper plate — bought', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 8, 6], span: 70, theta: -0.95, phi: 0.95 }
  });
})();
