// L4-06 — badge-reel / plastic clothes-peg pinch clip; coupon, not a teardown.
// Two jaws on one pin; a bought spring between the tails holds the jaws shut.
// Squeeze the tails: jaws open. Load is friction through the jaw faces into the gripped tab.
// NO CLICK — clickAt null, overlapAt 0. Holds by friction; readout is jaw contact length.
// Rigid rotation about the pin; spring is a length envelope, coils not animated.
// Defaults: clr .20; grip 14 mm; jaw 3.2 mm; rest tail gap 12 mm; θmax 18°.
// Teaching: Y-offset cheeks; jaw pads and tails cantilever so they meet on the tab / spring.
// Two moulded halves + bought spring + pin. PL through each half's side profile, side action N.
// Force unknown.
// Choice: Ø5.6 spring envelope on .6 mm tail bosses; flat ends bear at their edges as tails rotate.
// Spring station 4.5 mm behind the hub leaves compression travel; close side view exposes grip.
// Choice: chamfer opposing cheek corners and bevel inward tail tips for clearance through the full 18°.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: 0.20, W: 7, t: 3.2, hubR: 5, pinR: 2, grip: 14, tailL: 16,
    zTail: 6, card: 2.4, tabInset: 1, springR: 2.8, springInset: 4.5,
    seatR: 3.2, seatH: 0.6, thMax: 18 };
  const rotY = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
  function derive(p) {
    const c = Math.max(0.05, p.clr), th = p.thMax * rad * p.s;
    const springX = -p.hubR - p.springInset;
    const u = rotY(springX, p.zTail - p.seatH, -th);
    const l = rotY(springX, -p.zTail + p.seatH, th);
    // Both boss faces tilt: shorten to their inward edges, so the envelope bears without crossing.
    const springTop = u[1] - p.springR * Math.tan(th), springBottom = -springTop;
    const slen = springTop - springBottom, tabL = p.grip - 2 * p.tabInset;
    const tip = rotY(p.hubR + p.grip, p.card / 2, -th);
    return { c, th, u, l, springX, springTop, springBottom, slen, tabL, mouth: 2 * tip[1],
      clickAt: null, overlapAt: 0, contact: p.s === 0 ? tabL : 0,
      short: tabL < 4, pinched: slen < 1.5 };
  }
  function tailProfile(p, d, sign) {
    const end = -p.hubR - p.tailL, slope = Math.tan(p.thMax * rad);
    const inset = d.c / Math.cos(p.thMax * rad);
    const start = -(p.zTail - inset) / slope;
    return [[end, p.zTail + p.t], [-p.hubR, p.zTail + p.t],
      [-p.hubR, p.zTail], [start, p.zTail], [end, -end * slope + inset]]
      .map(([x, z]) => [x, sign * z]);
  }
  function half(p, d, sign) {
    const y0 = sign > 0 ? d.c : -p.W, hy = p.W - d.c, yJ = sign > 0 ? -p.W / 2 : -p.W;
    const zJ = sign > 0 ? p.card / 2 : -p.card / 2 - p.t;
    const hole = p.pinR + d.c, hr = p.hubR, a = sign > 0 ? -d.th : d.th;
    // The opposite jaw sweeps past the relieved corner; the pin bore remains a real void.
    const cheek = A.poly([[-hr, -hr], [0, -hr], [hr, 0], [hr, hr], [-hr, hr]]
      .map(([x, z]) => [x, sign * z]));
    cheek.holes.push(A.circ(hole));
    const acrossY = (shape, width, y) => A.extrude(shape, width).rotateX(Math.PI / 2).translate(0, y + width, 0);
    return [
      A.cube(p.grip, p.W * 1.5, p.t, hr, yJ, zJ),
      acrossY(A.poly(tailProfile(p, d, sign)), p.W * 1.5, yJ),
      acrossY(cheek, hy, y0),
      A.cube(hr - hole, hy, p.zTail + p.t - hr, -hr, y0, sign > 0 ? hr : -p.zTail - p.t),
      A.cyl(p.seatR, p.seatR, p.seatH, d.springX, 0, sign > 0 ? p.zTail - p.seatH : -p.zTail)
    ].map(g => g.rotateY(a));
  }
  function pieces(p, d) {
    const pinL = 2 * p.W + 3;
    return [
      { part: 1, tag: 'lower jaw and tail', geos: half(p, d, -1), at: [0, 0, 0], stage: 1, explode: [0, 0, -18] },
      { part: 2, tag: 'upper jaw and tail', geos: half(p, d, 1), at: [0, 0, 0], stage: 1, explode: [0, 0, 18] },
      { part: 3, tag: 'gripped tab / keeper', geos: [
        A.cube(d.tabL, p.W, p.card, p.hubR + p.tabInset, -p.W / 2, -p.card / 2)],
        at: [0, 0, 0], explode: [p.grip + 16, 0, 0] },
      { part: 4, tag: 'bought clip spring', geos: [
        A.cyl(p.springR, p.springR, d.slen, d.u[0], 0, d.springBottom)],
        at: [0, 0, 0], explode: [-(p.hubR + p.tailL + 10), 0, 0] },
      { part: 5, tag: 'pivot pin', geos: [
        A.cyl(p.pinR, p.pinR, pinL).rotateX(-Math.PI / 2).translate(0, -p.W - 1.5, 0)],
        at: [0, 0, 0], explode: [0, pinL + 10, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 3.4, X = x => 150 + x * k, Z = z => 118 - z * k;
    const rr = (x, z, a) => rotY(x, z, a);
    const box = (x0, z0, w, h, a) => [rr(x0, z0, a), rr(x0 + w, z0, a), rr(x0 + w, z0 + h, a), rr(x0, z0 + h, a)];
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const au = -d.th, ad = d.th, hr = p.hubR;
    svg.setAttribute('viewBox', '0 0 300 230');
    svg.innerHTML = `${poly(box(hr, p.card / 2, p.grip, p.t, au), '--p4')}${poly(tailProfile(p, d, 1).map(([x, z]) => rr(x, z, au)), '--p4')}
      ${poly(box(hr, -p.card / 2 - p.t, p.grip, p.t, ad), '--p3')}${poly(tailProfile(p, d, -1).map(([x, z]) => rr(x, z, ad)), '--p3')}
      ${poly(box(p.hubR + p.tabInset, -p.card / 2, d.tabL, p.card, 0), '--p6')}
      ${poly(box(d.springX - p.seatR, p.zTail - p.seatH, 2 * p.seatR, p.seatH, au), '--p4')}
      ${poly(box(d.springX - p.seatR, -p.zTail, 2 * p.seatR, p.seatH, ad), '--p3')}
      <rect x="${X(d.u[0] - p.springR)}" y="${Z(d.springTop)}" width="${2 * p.springR * k}" height="${d.slen * k}" fill="var(--p1)" stroke="var(--ink)" stroke-width=".3"/>
      <circle cx="${X(0)}" cy="${Z(0)}" r="${p.pinR * k}" fill="var(--p7)" stroke="var(--ink)" stroke-width=".4"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · squeeze tails → jaws open · friction hold, no click</text>
      <text x="${X(p.hubR + p.tabInset)}" y="${Z(-p.card / 2 - p.t) + 18}" font-size="9" fill="var(--ink)">tab pull → · jaw friction resists</text>
      <text x="8" y="218" font-size="9" fill="var(--ink)">${p.s === 0 ? 'HOLDING by friction' : 'OPEN'} · contact ${d.contact.toFixed(1)} mm · mouth ${d.mouth.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Pinch clip', eyebrow: 'design-library / latches / pinch-clip',
    blurb: 'Two jaws on a pivot with a spring between the tails. Squeeze the tails and the jaws open. It holds by friction and has no click.',
    meta: [['Row', 'L4-06'], ['Exemplar', 'badge reel / plastic clothes peg'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Friction. The jaw faces bear on the gripped tab; there is no hook and no overlap geometry. Holding force is unknown.',
      '<b>Stroke.</b> s=0 the jaws are shut on the tab and the spring is preloaded between tail bosses. Its cylinder is a length envelope, not solid metal: the ends bear on the bosses, moving to edge contact as the tails rotate. Tails close, spring shortens, jaws open.',
      '<b>Click.</b> None — by design. clickAt is null; overlapAt is 0 because opening immediately relaxes the grip. The useful number is jaw contact length.',
      '<b>Teaching pose.</b> Cheeks sit side-by-side on the pin; jaw pads and tails cantilever so they meet on the tab and on the spring. No housing to section.',
      '<b>Mould / print.</b> Two halves + a bought spring + a pin. Each half is 2-plate, PL through the side profile, side action N. Print each half on its cheek. Lower jaw --p3 Overture red PETG; upper jaw --p4 Overture white PETG; tab --p6 Overture black PETG; spring --p1 Anycubic grey PETG display stand-in; pin --p7 Anycubic clear PETG. Buy the spring.'
    ],
    public: {
      title: 'Pinch clip', eyebrow: 'Moraine Works / latches / pinch clip',
      blurb: 'Two jaws, a pin and a spring between the tails. Squeeze the tails to open. It holds by friction and does not click.',
      meta: [['Mechanism', 'pivoted pinch clip'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A badge-reel clip or a clothes peg. The jaws close on whatever sits between them and hold by friction.',
        '<b>How it releases.</b> Stroke squeezes the tails together about the pin; the jaws open and the tab is free.',
        '<b>The click.</b> None, by design. The readout is how much jaw face is in contact, not a detent event.',
        '<b>What you are looking at.</b> Two halves on a pin, a spring between the tails, and a tab in the jaws. Explode draws the pin out along its axis, then separates the halves.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 holding; 1 open', min: 0, max: 1, step: 0.01, note: 'Squeezes the tails; the jaws open about the pin.', affects: 'all' },
      { key: 'clr', label: 'Pin clearance per face', min: 0.05, max: 0.4, step: 0.05, unit: ' mm', note: 'Running fit in the hub hole.', affects: 'all' },
      { key: 'grip', label: 'Jaw pad length', min: 6, max: 20, step: 0.5, unit: ' mm', note: 'The tab is inset 1 mm at each end; contact is pad length minus 2 mm. Below ~4 mm the friction land is a sliver.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 230',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Jaw contact length', d.contact.toFixed(2) + ' mm' + (p.s > 0 ? ' (open)' : ' on the tab'), d.short ? 'warn' : 'ok'],
      ['Mouth opening', d.mouth.toFixed(2) + ' mm inner-face span', 'ok'],
      ['Click vs overlap', 'no click — by design; overlapAt 0, clickAt null', 'ok'],
      ['Spring', 'Ø' + (2 * p.springR).toFixed(1) + ' × ' + d.slen.toFixed(2) + ' mm on tail bosses; rate unknown', d.pinched ? 'warn' : 'ok'],
      ['Load / land', 'friction · jaw faces → gripped tab', d.short ? 'warn' : 'ok']
    ],
    works: { touch: [['upper jaw', 'gripped'], ['lower jaw', 'gripped'],
      ['bought clip', 'upper jaw'], ['bought clip', 'lower jaw'],
      { a: 'bought clip', b: 'upper jaw', s: 1 }, { a: 'bought clip', b: 'lower jaw', s: 1 }],
      moves: ['upper jaw', 'lower jaw', 'bought clip'], stays: ['pivot pin', 'gripped'] },
    parts: [
      { n: 1, name: 'Lower jaw and tail', tok: '--p3' },
      { n: 2, name: 'Upper jaw and tail', tok: '--p4' },
      { n: 3, name: 'Gripped tab', tok: '--p6' },
      { n: 4, name: 'Bought compression spring', tok: '--p1' },
      { n: 5, name: 'Pivot pin', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [-1, 0, 0], span: 46, theta: -1.4, phi: 1.4 }
  });
})();
