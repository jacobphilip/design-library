// L4-15 — stuff-sack barrel cord-lock; 15 mm OD coupon. Spring is bought.
// Load: cord along X, pinched between outer-hole top edge and inner-hole bottom edge.
// s=0 spring holds the holes offset (pinched); s=1 squeeze aligns them, cord runs free.
// Click: none by design. overlapAt 0 — opening immediately relaxes the pinch.
// Teaching pose: both shells sectioned, +Y kept. Holes are Z-windows plus a +Y remnant
// that misses the hole cylinder — the cord runs through, it is not buried in a wall.
// Defaults: clr .20; holeR 3.0; cordR 1.8; offset 2.4 mm. Spring is a length envelope.
// Contact choice: offset=2(holeR-cordR); rigid cord follows the aperture midpoint.
// This is a free-cord teaching pose, not forced motion: both edge gaps go 0 → 1.2 mm.
// Barrel rim stops at the squeezed button underside; no flexure or cord deformation.
// Mould: two 2-plate cups, holes along draw; side action N. Buy the spring.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, ro: 7.5, wall: 2, floorT: 2.2, springMin: 3.2, plungerH: 18,
    holeR: 3, cordR: 1.8, pWall: 2, springRo: 3.2, springRi: 2.2, aWin: .2, buttonT: 2 };
  function ring(ro, ri, a0, a1, z, h) {
    const n = Math.max(6, Math.ceil(20 * (a1 - a0) / PI)), pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([ro * Math.cos(a), ro * Math.sin(a)]); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; pts.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    return A.extrude(A.poly(pts), h, z);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), offset = 2 * (p.holeR - p.cordR);
    const ri = p.ro - p.wall, pRo = ri - c, pRi = pRo - p.pWall;
    const pZ = p.floorT + p.springMin + (1 - p.s) * offset;
    const zH = p.holeR + .2 + p.floorT + p.springMin + 9;
    const offsetNow = (1 - p.s) * offset, zInnerHole = zH + offsetNow;
    const outerTop = zH + p.holeR, innerBottom = zInnerHole - p.holeR;
    const zCord = (outerTop + innerBottom) / 2, springL = pZ - p.floorT;
    const outerGap = outerTop - (zCord + p.cordR), innerGap = zCord - p.cordR - innerBottom;
    const outerH = p.floorT + p.springMin + p.plungerH - p.buttonT;
    const ah = riIn => Math.asin(Math.min(.99, (p.holeR + .25) / Math.max(riIn, p.holeR + .3)));
    return { c, offset, offsetNow, ri, pRo, pRi, pZ, zH, zInnerHole, zCord, springL, outerH,
      outerTop, innerBottom, outerGap, innerGap,
      overlapAt: 0, clickAt: null, pinch: outerTop - innerBottom,
      free: outerGap > 1e-6 && innerGap > 1e-6, a0: 0, a1: PI, ahO: ah(ri), ahP: ah(pRi) };
  }
  function bands(ro, ri, a0, a1, ah, z0, z1, zH, hR, cordR) {
    const lo = zH - hR, hi = zH + hR, g = [];
    if (lo - z0 > .05) g.push(ring(ro, ri, a0, a1, z0, lo - z0));
    if (PI - 2 * ah > .1 && ri * Math.sin(ah) > cordR + .2)
      g.push(ring(ro, ri, ah, PI - ah, lo, hi - lo));
    if (z1 - hi > .05) g.push(ring(ro, ri, a0, a1, hi, z1 - hi));
    return g;
  }
  function pieces(p, d) {
    const { a0, a1 } = d, zC = d.zCord;
    const outer = [ring(p.ro, 1.4, a0, a1, 0, p.floorT),
      ...bands(p.ro, d.ri, a0, a1, d.ahO, p.floorT, d.outerH, d.zH, p.holeR, p.cordR)];
    const pHole = d.zInnerHole - d.pZ;
    const plunger = [ring(d.pRo, 1.2, a0, a1, 0, 1.6),
      ...bands(d.pRo, d.pRi, a0, a1, d.ahP, 1.6, p.plungerH - p.buttonT, pHole, p.holeR, p.cordR),
      ring(d.pRo + .8, 0.6, a0, a1, p.plungerH - p.buttonT, p.buttonT)];
    const spring = ring(p.springRo, p.springRi, a0, a1, p.floorT, d.springL);
    const cord = A.cyl(p.cordR, p.cordR, 2 * p.ro + 12, 0, 0, 0).rotateY(PI / 2)
      .translate(-p.ro - 6, 0, zC);
    return [
      { part: 1, tag: 'outer barrel / sectioned housing', geos: outer, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'inner plunger / squeeze button', geos: plunger, at: [0, 0, d.pZ], stage: 1, explode: [0, 0, 22] },
      { part: 3, tag: 'pinched cord / keeper', geos: [cord], at: [0, 0, 0], explode: [24, 0, 0] },
      { part: 4, tag: 'bought spring / length envelope, sectioned', geos: [spring], at: [0, 0, 0], jump: true,
        explode: [[0, 0, 8], [0, 16, 8]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 6.2, X = x => 150 + x * k, Z = z => 210 - z * k;
    const both = (r0, r1, z0, z1, tok) => `<rect x="${X(r0)}" y="${Z(z1)}" width="${(r1 - r0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>` +
      `<rect x="${X(-r1)}" y="${Z(z1)}" width="${(r1 - r0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    svg.innerHTML = `${both(d.ri, p.ro, p.floorT, d.zH - p.holeR, '--p3')}
      ${both(d.ri, p.ro, d.outerTop, d.outerH, '--p3')}${both(1.4, p.ro, 0, p.floorT, '--p3')}
      ${both(d.pRi, d.pRo, d.pZ + 1.6, d.innerBottom, '--p4')}
      ${both(d.pRi, d.pRo, d.zInnerHole + p.holeR, d.pZ + p.plungerH - p.buttonT, '--p4')}
      ${both(1.2, d.pRo, d.pZ, d.pZ + 1.6, '--p4')}
      ${both(.6, d.pRo + .8, d.pZ + p.plungerH - p.buttonT, d.pZ + p.plungerH, '--p4')}
      ${both(p.springRi, p.springRo, p.floorT, p.floorT + d.springL, '--p1')}
      <rect x="${X(-p.ro - 6)}" y="${Z(d.zCord + p.cordR)}" width="${(2 * p.ro + 12) * k}" height="${2 * p.cordR * k}" fill="var(--p6)"/>
      <path d="M ${X(p.ro + 7)} ${Z(d.zCord)} h 25 l -5 -4 m 5 4 l -5 4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="10">SECTION · cord along X · outer top edge vs inner bottom edge</text>
      <text x="8" y="232" font-size="9">${p.s === 1 ? 'holes aligned' : 'offset ' + d.offsetNow.toFixed(2) + ' mm'} · ${d.free ? 'cord free / recentered' : 'both edges bear'}</text>
      <text x="8" y="248" font-size="9">Edge gaps: outer top ${d.outerGap.toFixed(2)} / inner bottom ${d.innerGap.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Cord-lock', eyebrow: 'design-library / latches / cord-lock',
    blurb: 'Two telescoping cups with a spring between them and a cord through both. Squeeze and the holes line up so the cord runs free.',
    meta: [['Row', 'L4-15'], ['Exemplar', 'stuff-sack barrel'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> The cord wants to run along X. At rest the outer-hole top edge and the inner-hole bottom edge pinch it; remaining aperture equals the cord. Not a tooth — a smooth cord under a bouncing load will creep.',
      '<b>Stroke.</b> s=0 the bought spring holds the cups apart and the holes offset. Squeeze (s→1) shortens the spring and aligns the holes. The rigid cord is shown recentering in the opening, a free-cord teaching pose rather than mechanically forced motion; each edge clears by 1.20 mm at full stroke. overlapAt is 0: the pinch relaxes immediately. No click by design.',
      '<b>Teaching pose.</b> The whole mechanism lives inside a 15 mm barrel, so both shells and the spring are sectioned on +Y. Each shell is a half-ring with a Z-window at the hole; the remaining +Y wall misses the hole cylinder so the cord reads as a cord in a hole.',
      '<b>Mould / print.</b> Two 2-plate cups; holes along the draw; side action N. Drop the spring in on assembly. Barrel --p3 Overture red PETG; plunger --p4 Overture white PETG; cord --p6 Overture black PETG stand-in; spring --p1 Anycubic grey PETG envelope. Buy the spring; rate unknown.'
    ],
    public: {
      title: 'Cord-lock', eyebrow: 'Moraine Works / latches / cord-lock',
      blurb: 'Two telescoping cups, a spring, and a cord through both. Squeeze to align the holes; release to pinch.',
      meta: [['Mechanism', 'offset-hole pinch'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a drawcord on a stuff-sack or hood. The hold is friction on the cord, not a tooth.',
        '<b>How it releases.</b> Squeeze the two cups together. The holes line up and the cord runs free. The display lets the rigid cord recenter to show the clearance at both edges; the button does not force that cord motion. Let go and the spring offsets the holes again.',
        '<b>No click.</b> By design. The feel is the spring, not an impact. Opening relaxes the pinch immediately.',
        '<b>What you are looking at.</b> A 15 mm barrel, sectioned, so the spring and the cord path are visible. The pinch is the outer hole\'s top edge against the inner hole\'s bottom edge.',
        '<b>Making it.</b> Two two-plate cups with the holes along the draw. The spring is bought.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 pinched; 1 squeezed / free', min: 0, max: 1, step: .01, note: 'Squeezes the plunger until the holes align.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Running fit of the plunger in the barrel.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 260',
    readouts: (p, d) => [
      ['Click vs overlap', 'no click — by design; overlapAt 0, clickAt null', 'ok'],
      ['Pinch aperture', 'Ø ' + d.pinch.toFixed(2) + ' mm vs cord Ø ' + (2 * p.cordR).toFixed(2), Math.abs(d.pinch - 2 * p.cordR) > .05 && p.s === 0 ? 'warn' : 'ok'],
      ...[['Outer hole top / cord', d.outerGap], ['Inner hole bottom / cord', d.innerGap]].map(([label, gap]) =>
        [label, gap.toFixed(2) + ' mm' + (p.s === 0 ? ' · BEARING' : ' · clearance'),
          gap < -1e-6 || (p.s === 0 && Math.abs(gap) > 1e-6) || (p.s === 1 && gap < d.c) ? 'warn' : 'ok']),
      ['Hole offset', d.offsetNow.toFixed(2) + ' mm · plunger ' + d.pZ.toFixed(2), d.offset < .8 ? 'warn' : 'ok'],
      ['Cord', d.free ? (p.s === 1 ? 'FREE — holes aligned / cord recentered' : 'FREE — pinch relaxed / cord recentering') : 'PINCHED', 'ok'],
      ['Spring length', d.springL.toFixed(2) + ' mm; rate unknown', d.springL <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [
      { a: 'outer barrel', b: 'pinched cord', s: 0 }, // outerTop = zCord + cordR
      { a: 'inner plunger', b: 'pinched cord', s: 0 }, // innerBottom = zCord - cordR
      ['spring', 'plunger'], ['spring', 'barrel']],
      moves: ['plunger', 'spring', 'cord'], stays: ['barrel'] },
    parts: [
      { n: 1, name: 'Outer barrel / housing', tok: '--p3' },
      { n: 2, name: 'Inner plunger', tok: '--p4' },
      { n: 3, name: 'Cord / keeper', tok: '--p6' },
      { n: 4, name: 'Bought spring', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 2, 12], span: 38, theta: -1.45, phi: 1.18 }
  });
})();
