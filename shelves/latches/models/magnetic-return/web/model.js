// L6-09 — magnetic return; MagSafe-style seat, also the cabinet catch and a magnetic slide. Coupon, not a teardown.
// The magnet IS the return element: it takes the spring's colour (--p1) and the spring's job. Nothing hooks.
// Load: +Y pull on the plug; no land, no stop face — the hold is the field between magnet and steel keeper.
// Click: armature slam at s=0 (L5-09's words); overlapAt null by design; clickAt 0; no false click is possible.
// No flexure, no stand-in: a rigid plug slides in a rigid bore. Stroke pulls it +Y and the air gap grows.
// s=0 seated with a 0.05 mm display gap; s=1 pulled 12 mm off, the gap visible through the cut wall.
// ⚠ No force number anywhere: there is no constant magnet rate, dF/dx varies with gap, and the reach
//   (how far off the keeper it still pulls home) is unknown — measure it, do not assume the full travel.
// Magnet sits proud of the plug nose so polymer stays off the mating faces (INDEX L6-09 note).
// BUY the magnet (10×5×4 mm envelope) and the steel keeper — none recorded in the shop.
// Housing sectioned: +X wall cut back to a stub at the mouth, roof kept on the −X half; floor, back, far wall whole.
// The plug's nose pocket is sectioned the same way: its +X cheek and roof are cut so the magnet reads in its colour.
// Defaults: clr .20; bore 17×10×23.5; plug 16.6×9.6; keeper 15.4×8.8×3 seated at clr on the back wall.
// Mould: blind box, mouth is the core pull, side action N, parting at the mouth face; keeper pressed in
//   through the mouth after moulding; magnet glued into the plug's nose pocket. Written 2026-09-24.
// Explode: plug +Y 30 then +10; magnet rides the same 30 then drops −Y 10 out of the nose (equal path lengths
//   so the probe's explode samples never put the magnet ahead of its pocket); keeper +Y 12 off the back wall.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, t: 2.5, W: 22, D: 26, H: 15, kT: 3, kW: 15.4, kH: 8.8,
    mW: 10, mH: 5, mT: 4, proud: 0.8, travel: 12, gap0: 0.05, bodyL: 20, gripW: 14, gripT: 2.5, gripH: 12, stub: 4 };
  function derive(p) {
    const c = Math.max(0.05, p.clr), t = p.t;
    const bw = p.W - 2 * t, bh = p.H - 2 * t, bd = p.D - t, yBack = -p.D + t;
    const kFace = yBack + c + p.kT, gap = p.gap0 + p.s * p.travel;
    const pw = bw - 2 * c, ph = bh - 2 * c, zP = t + c;
    const mz0 = t + (bh - p.mH) / 2, yMag = kFace + gap;
    const yNose = yMag + p.proud, yPB = yMag + p.mT + c, yRear = yPB + p.bodyL;
    const wallX = (pw - p.mW - 2 * c) / 2, wallZ = (ph - p.mH - 2 * c) / 2;
    const keeperFits = p.kW + 2 * c <= bw && p.kH + 2 * c <= bh;
    return { c, bw, bh, bd, yBack, kFace, gap, pw, ph, zP, mz0, yMag, yNose, yPB, yRear, wallX, wallZ,
      kz0: t + (bh - p.kH) / 2, keeperFits, clickAt: 0, overlapAt: null, falseClick: false };
  }
  function pieces(p, d) {
    const t = p.t, W = p.W, D = p.D, nd = d.yPB - d.yNose;
    const housing = [
      A.cube(W, D, t, -W / 2, -D, 0),                                   // floor
      A.cube(W, t, d.bh, -W / 2, -D, t),                                // back wall
      A.cube(t, d.bd, d.bh, -W / 2, d.yBack, t),                        // far (−X) wall, whole
      A.cube(W / 2, D, t, -W / 2, -D, t + d.bh),                        // roof, −X half only
      A.cube(t, p.stub, d.bh, W / 2 - t, -p.stub, t)                     // near wall cut back to a stub at the mouth
    ];
    const plug = [
      A.cube(d.pw, nd, d.wallZ, -d.pw / 2, d.yNose, d.zP),                              // nose pocket floor
      A.cube(d.wallX, nd, d.ph - d.wallZ, -d.pw / 2, d.yNose, d.zP + d.wallZ),          // −X cheek; +X cheek and roof sectioned
      A.cube(d.pw, p.bodyL, d.ph, -d.pw / 2, d.yPB, d.zP),                             // body behind the pocket
      A.cube(p.gripW, p.gripT, p.gripH, -p.gripW / 2, d.yRear, d.zP + d.ph / 2 - p.gripH / 2)   // pull plate
    ];
    return [
      { part: 1, tag: 'housing / sectioned socket', geos: housing, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'plug / actuator', geos: plug, at: [0, 0, 0], explode: [[0, 30, 0], [0, 10, 0]] },
      { part: 3, tag: 'bought magnet / return element', geos: [A.cube(p.mW, p.mT, p.mH, -p.mW / 2, d.yMag, d.mz0)],
        at: [0, 0, 0], explode: [[0, 30, 0], [0, -10, 0]] },
      { part: 4, tag: 'steel keeper / bought', geos: [A.cube(p.kW, p.kT, p.kH, -p.kW / 2, d.yBack + d.c, d.kz0)],
        at: [0, 0, 0], explode: [0, 12, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.4, X = y => 40 + (y + p.D) * k, Z = z => 150 - z * k;
    const rect = (y, z, w, h, tok) => `<rect x="${X(y)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const b = [];
    b.push(rect(-p.D, 0, p.D, p.t, '--p3'), rect(-p.D, p.t, p.t, d.bh, '--p3'), rect(-p.D, p.t + d.bh, p.D, p.t, '--p3'));
    b.push(rect(d.yBack + d.c, d.kz0, p.kT, p.kH, '--p6'));
    b.push(rect(d.yMag, d.mz0, p.mT, p.mH, '--p1'));
    b.push(rect(d.yNose, d.zP, d.yPB - d.yNose, d.wallZ, '--p4'));
    b.push(rect(d.yPB, d.zP, p.bodyL, d.ph, '--p4'), rect(d.yRear, d.zP + d.ph / 2 - p.gripH / 2, p.gripT, p.gripH, '--p4'));
    b.push(`<path d="M${X(d.kFace)} ${Z(p.H + 1.5)} V${Z(p.H + 3.5)} M${X(d.yMag)} ${Z(p.H + 1.5)} V${Z(p.H + 3.5)} M${X(d.kFace)} ${Z(p.H + 2.5)} H${X(d.yMag)}" fill="none" stroke="var(--ink)" stroke-width=".8"/>`);
    svg.setAttribute('viewBox', '0 0 300 170');
    svg.innerHTML = `${b.join('')}
      <text x="8" y="14" font-size="9" fill="var(--ink)">YZ section · pull +Y on the plug · nothing hooks</text>
      <text x="${X(d.yMag) + 4}" y="${Z(p.H + 1.2)}" font-size="8" fill="var(--ink)">gap ${d.gap.toFixed(2)}</text>
      <text x="8" y="164" font-size="9" fill="var(--ink)">${p.s === 0 ? 'HOME — magnet on its keeper' : 'off the keeper — pull falls steeply with gap'} · force unknown</text>`;
  }
  Atlas.run({
    title: 'Magnetic return', eyebrow: 'design-library / latches / magnetic-return',
    blurb: 'A return element with no spring in it. A bought magnet in the nose of a plug seats on a steel keeper at the back of a socket; pull the plug and the field is the only thing bringing it home. The socket is sectioned so the gap reads.',
    meta: [['Row', 'L6-09'], ['Exemplar', 'MagSafe seat · cabinet catch · magnetic slide'], ['Force', 'unknown — no constant magnet rate']],
    how: [
      '<b>What returns it.</b> The magnet does the spring\'s job, so it wears the spring\'s colour. There is no hook, no rib, no stop face: the hold is the field between the magnet face and the steel keeper, and the pull (+Y) has nothing to overcome but that field.',
      '<b>Stroke.</b> s=0 the magnet is seated on its keeper with a 0.05 mm display gap. Stroke pulls the plug out of the mouth; at s=1 the gap is the full travel and the plug is still guided by the bore. Releasing it is the return, and the readout says only what is known: the gap.',
      '<b>Why no number.</b> A coil spring has a rate; a magnet has none. Pull falls steeply and non-linearly with gap, so a magnetic return only pulls home from close range, and how close is a measurement, not a datasheet line. The model reports the gap and calls the force unknown.',
      '<b>Mating faces.</b> The magnet stands proud of the plug nose by the Proud control so the keeper hits steel-on-magnet, never polymer; a skin of plastic on the face is a permanent air gap.',
      '<b>Teaching pose.</b> The +X wall is cut back to a stub at the mouth, the roof kept on the far half, and the plug\'s nose pocket loses its near cheek and roof the same way, so magnet, keeper and gap are all in view in their own colours. Explode draws the plug out of the mouth, drops the magnet out of its nose pocket and lifts the keeper off the back wall.',
      '<b>Making it.</b> Print the socket on its floor; the mouth is the core pull, no side action, parting at the mouth face. Press the keeper in through the mouth after moulding and glue the magnet into the nose pocket. Buy both — none are recorded in the shop. Housing --p3; plug --p4; magnet --p1 display stand-in; keeper --p6 display stand-in.'
    ],
    public: {
      title: 'Magnetic return', eyebrow: 'Moraine Works / latches / magnetic return',
      blurb: 'A return element with no spring in it. A magnet seats on a steel keeper; pull it off and only the field brings it home.',
      meta: [['Return', 'field, not a spring'], ['Hold', 'nothing hooks'], ['Force', 'unmeasured — and not a rate']],
      how: [
        '<b>What you are looking at.</b> A socket with its near wall cut away, a plug sliding in it, a magnet in the nose of the plug and a steel keeper at the back of the socket. At rest the magnet sits on the keeper. That contact is the whole return.',
        '<b>Stroke.</b> Pulls the plug out along the bore. The gap between magnet and keeper grows, and the readout gives it in millimetres. Let go and the field draws the plug back — from close range. How far out it still returns is not something this page can tell you.',
        '<b>No rate.</b> A coil spring gives a force per millimetre. A magnet does not: pull collapses with distance, fast and non-linearly, so no single number describes it. This model reports the gap and leaves the force unmeasured.',
        '<b>Keep plastic off the faces.</b> The magnet stands proud of the plug so it meets steel directly. A skin of polymer over the face is a gap you can never close.',
        '<b>Making it.</b> The socket is a blind box printed on its floor. The keeper is pressed in through the mouth and the magnet glued into the nose pocket after moulding. Both are bought parts; the blocks drawn here are stand-ins.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — pull the plug', min: 0, max: 1, step: 0.01, note: 'Grows the air gap. Nothing hooks; return to 0 to seat.', affects: 'all' },
      { key: 'proud', label: 'Magnet proud of the nose', min: 0.2, max: 2, step: 0.1, unit: ' mm', note: 'Keeps polymer off the mating faces. The keeper must meet the magnet, not the plug.', affects: 'all' },
      { key: 'travel', label: 'Travel at s=1', min: 4, max: 16, step: 1, unit: ' mm', note: 'How far the plug is drawn off its keeper. The plug stays guided in the bore.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Running fit of plug in bore, magnet in pocket, keeper on its wall.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 170',
    readouts: (p, d) => [
      ['Air gap', d.gap.toFixed(2) + ' mm', 'ok'],
      ['Return', p.s === 0 ? 'HOME — magnet seated on its keeper' : 'off the keeper — only the field pulls it home', 'ok'],
      ['Pull force', 'unknown — no constant magnet rate; dF/dx varies with gap', 'ok'],
      ['Return reach', 'unknown — falls steeply with gap; measure, do not assume the full travel', 'ok'],
      ['Click vs overlap', 'slam at s=0; overlapAt none — nothing hooks', 'ok'],
      ['Mating faces', 'magnet proud ' + p.proud.toFixed(1) + ' mm — polymer off the faces', 'ok'],
      ['Bought parts', 'magnet ' + p.mW + '×' + p.mH + '×' + p.mT + ' and steel keeper — bought, not yet on hand', d.keeperFits ? 'ok' : 'warn'],
      ['Plug fit', 'bore ' + d.bw + '×' + d.bh + ' · plug ' + d.pw.toFixed(1) + '×' + d.ph.toFixed(1) + ' · ' + d.c.toFixed(2) + ' per face', 'ok'],
      ['Load / land', '+Y pull on the plug · no land — the field is the hold', 'ok']
    ],
    works: { touch: [['magnet', 'keeper'], ['plug', 'housing']], moves: ['plug', 'magnet'], stays: ['housing', 'keeper'] },
    parts: [
      { n: 1, name: 'Socket housing — sectioned', tok: '--p3' },
      { n: 2, name: 'Plug — actuator', tok: '--p4' },
      { n: 3, name: 'Magnet — the return element, bought', tok: '--p1' },
      { n: 4, name: 'Steel keeper — bought', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, -10, 7], span: 62, theta: 0.45, phi: 1.05 },
    views: [{ label: 'The seat', center: [0, -20, 7], span: 24, theta: 0.55, phi: 1.1 }]
  });
})();
