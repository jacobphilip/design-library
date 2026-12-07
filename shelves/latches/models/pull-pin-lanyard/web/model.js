// L4-11 — Pull-pin with lanyard. Exemplar: a receiver-hitch pin with a tethered grip; the gym
// selector pin is the same pin through a plate into a rod. Coupon, not a teardown.
// Load +X (drawbar pull): the bar's hole face bears on the pin, the pin bears on the +X faces of
// both tube-wall holes — double shear. Nothing else holds the bar.
// Click: none — L4-11 is the plain pin. The ball-lock version (L1-06) clicks; clickAt = null.
// No flexure, nothing rotates: the pin translates −Y out of the tube and the lanyard follows.
// Defaults clr .20 (round floor .05): overlapAt .82 — the tip leaves the bar and the bar is free;
// the far wall is left at .22, after which the pin holds in single shear and bending.
// Choice: section plane z = pin axis. Tube walls and drawbar are drawn below it; pin and grip whole.
// Lanyard: a cord of straight tube segments on a quadratic curve from the grip to a tab on the
// tube; its drawn length is reported against `lan`, and a lanyard shorter than the withdrawal warns.
// Grip is a 2-plate moulding, PL through its mid-thickness (XZ plane), no side action; the pin is
// a bought steel shank peened over the grip — drawn as a head at c from the grip face.
// Force unknown; none recorded on the shelf.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: 0.20, lan: 36, t: 3, hi: 20, len: 36, xp: 26, pinR: 3, bar: 19, barOut: 24,
    tip: 4, hW: 30, hH: 12, hT: 6, headR: 4.5, headT: 2, ropeR: 1.2, nseg: 22, tabW: 5, tabD: 3, tabH: 5 };
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(PI / 2).translate(0, y0 + w, 0);
  // XZ profile: a rectangle whose top edge carries a semicircular groove of radius r at (cx, top)
  function notched(x0, x1, z0, top, cx, r) {
    const pts = [[x0, z0], [x1, z0], [x1, top], [cx + r, top]];
    for (let i = 1; i < 12; i++) { const a = -PI * i / 12; pts.push([cx + r * Math.cos(a), top + r * Math.sin(a)]); }
    pts.push([cx - r, top], [x0, top]);
    return pts;
  }
  const alongY = (r, h, x, y0, z) => A.extrude(A.disc(r), h, 0, 24).rotateX(-PI / 2).translate(x, y0, z);
  function ropeSeg(p0, p1, r, e0, e1) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], L = Math.hypot(d[0], d[1], d[2]), n = d.map(v => v / L);
    return A.cyl(r, r, L + e0 + e1, 0, 0, -e0, 12).rotateX(Math.atan2(-n[1], Math.hypot(n[0], n[2])))
      .rotateY(Math.atan2(n[0], n[2])).translate(p0[0], p0[1], p0[2]);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), hw = p.hi / 2, ho = hw + p.t, pb = p.pinR + c, zp = p.t + hw, bh = p.bar / 2;
    const yGrip = -ho - c, yHead = yGrip - p.hT - c, slop = (p.hi - p.bar) / 2;
    const tip0 = ho + p.tip, W = tip0 + ho + c + 4, pull = W * p.s, tipY = tip0 - pull;
    const inBar = Math.max(0, Math.min(tipY, bh) + bh), inFar = Math.max(0, Math.min(tipY, ho) - hw);
    const overlapAt = (tip0 + bh) / W, farAt = (tip0 - hw) / W;
    const A0 = [p.xp + p.hW / 2 + p.ropeR + c, yGrip - p.hT / 2 - pull, zp - 2];
    const B0 = [p.xp + p.hW / 2 - 4, -ho - p.tabD - p.ropeR - c, 1 + p.tabH / 2];
    const dAB = Math.hypot(A0[0] - B0[0], A0[1] - B0[1], A0[2] - B0[2]);
    const sag = Math.sqrt(Math.max(0, (p.lan / 2) ** 2 - (dAB / 2) ** 2));
    const C = [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2 - 5, (A0[2] + B0[2]) / 2 - 2 * sag];
    const pts = [];
    for (let i = 0; i <= p.nseg; i++) {
      const u = i / p.nseg, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u;
      pts.push([a * A0[0] + b * C[0] + e * B0[0], a * A0[1] + b * C[1] + e * B0[1], a * A0[2] + b * C[2] + e * B0[2]]);
    }
    let drawn = 0;
    for (let i = 1; i < pts.length; i++) drawn += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    return { c, hw, ho, pb, zp, bh, slop, yGrip, yHead, tip0, W, pull, tipY, inBar, inFar, overlapAt, farAt,
      clickAt: null, pts, drawn, dAB, short: dAB > p.lan };
  }
  function pieces(p, d) {
    const { hw, ho, pb, zp, bh } = d, len = p.len, t = p.t;
    const tube = [A.cube(len, 2 * ho, t, 0, -ho, 0),
      xz(notched(0, len, t, zp, p.xp, pb), t, -ho), xz(notched(0, len, t, zp, p.xp, pb), t, ho - t),
      A.cube(p.tabW, p.tabD, p.tabH, p.xp + p.hW / 2 - 4 - p.tabW / 2, -ho - p.tabD, 1)];
    const bar = [xz(notched(4, len + p.barOut, t + d.slop, zp, p.xp, pb), p.bar, -bh)];
    const gripS = A.rrect(p.hW, p.hH, 4, p.xp, zp);
    gripS.holes.push(A.circ(pb, p.xp, zp));
    const grip = [A.extrude(gripS, p.hT).rotateX(PI / 2).translate(0, d.yGrip, 0)];
    const pin = [alongY(p.pinR, d.tip0 - d.yHead, p.xp, d.yHead, zp), alongY(p.headR, p.headT, p.xp, d.yHead - p.headT, zp)];
    const rope = [];
    for (let i = 1; i < d.pts.length; i++) rope.push(ropeSeg(d.pts[i - 1], d.pts[i], p.ropeR, i > 1 ? p.ropeR * .6 : 0, i < d.pts.length - 1 ? p.ropeR * .6 : 0));
    return [
      { part: 1, tag: 'receiver tube / sectioned at the pin axis, with tether tab', geos: tube, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'grip handle', geos: grip, at: [0, -d.pull, 0], stage: 2, explode: [0, -50, 0] },
      { part: 3, tag: 'steel pin', geos: pin, at: [0, -d.pull, 0], stage: 1, jump: true, explode: [0, -70, 0] },
      { part: 4, tag: 'drawbar / sectioned', geos: bar, at: [0, 0, 0], stage: 3, explode: [len + 10, 0, 0] },
      { part: 5, tag: 'lanyard cord', geos: rope, at: [0, 0, 0], stage: 2, explode: [0, -60, -10] }];
  }
  function elevation(svg, p, d) {
    const k = 3, X = y => 190 + y * k, Z = z => 150 - z * k, { ho, hw, zp, bh, pb } = d, py = -d.pull, top = 2 * zp;
    const R = (y0, y1, z0, z1, tok) => `<rect x="${X(y0).toFixed(1)}" y="${Z(z1).toFixed(1)}" width="${((y1 - y0) * k).toFixed(1)}" height="${((z1 - z0) * k).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const state = p.s === 0 ? 'SEATED · double shear' : d.inFar > 0 ? 'withdrawing · still double shear' : d.inBar > 0
      ? 'far wall left · single shear, pin in bending · ' + d.inBar.toFixed(1) + ' mm in the bar' : 'RELEASED · bar free' + (d.tipY < -ho ? ' · pin clear of the tube' : '');
    svg.setAttribute('viewBox', '0 0 360 210');
    svg.innerHTML = R(-ho, ho, 0, p.t, '--p3') + R(-ho, -hw, p.t, zp - pb, '--p3') + R(hw, ho, p.t, zp - pb, '--p3')
      + R(-ho, -hw, zp + pb, top - p.t, '--p3') + R(hw, ho, zp + pb, top - p.t, '--p3') + R(-ho, ho, top - p.t, top, '--p3')
      + R(-bh, bh, p.t + d.slop, zp - pb, '--p6') + R(-bh, bh, zp + pb, top - p.t - d.slop, '--p6')
      + R(d.yHead + py, d.tip0 + py, zp - p.pinR, zp + p.pinR, '--p5') + R(d.yHead - p.headT + py, d.yHead + py, zp - p.headR, zp + p.headR, '--p5')
      + R(d.yGrip - p.hT + py, d.yGrip + py, zp - p.hH / 2, zp + p.hH / 2, '--p4')
      + `<path d="M${X(ho + 6)} ${Z(zp)} l0,-14 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>`
      + `<text x="8" y="14" font-size="9" fill="var(--ink)">YZ section at the pin · load +X (out of page) · bar hole → pin → both wall holes</text>`
      + `<text x="8" y="202" font-size="9" fill="var(--ink)">${state} · lanyard ${d.drawn.toFixed(0)} mm drawn of ${p.lan}</text>`;
  }
  Atlas.run({
    title: 'Pull-pin with lanyard', eyebrow: 'design-library / latches / pull-pin-lanyard',
    blurb: 'A plain pin through a tube and the bar inside it, in double shear. Pull the grip and it comes out; the lanyard keeps it with the tube.',
    meta: [['Row', 'L4-11'], ['Exemplar', 'receiver-hitch pin / gym selector pin'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Drawbar pull is +X, out of the tube mouth. The bar\'s hole face pushes the pin against the +X faces of both wall holes, so the pin is in double shear. Nothing else holds the bar.',
      '<b>Stroke.</b> s=0 the pin is seated through wall, bar and wall. Pulling the grip withdraws it −Y: the tip leaves the far wall at ' + '0.22, then the bar at 0.82 — the bar is free from there — and at s=1 the tip is clear of the near wall. No flexure, no rotation.',
      '<b>Click.</b> None, by design: a plain pin gives no signal at all. The ball-lock version (L1-06) is the same pin with a click. Force unknown.',
      '<b>Teaching pose.</b> The tube and the bar are cut on the horizontal plane through the pin axis, so the pin lies in its grooves: wall, bar, wall. The lanyard hangs off the near face to a tab; it is drawn as straight tube segments on a curve and its drawn length is reported against the parameter.',
      '<b>Mould / print.</b> The grip is a two-plate part, a T-bar parting through its mid-thickness with the pin hole in the draw direction; no side action. The pin is bought steel, peened over the grip. Print the grip flat on its face. Tube --p3 Overture red PETG; grip --p4 Overture white PETG; pin --p5 Overture green PETG stand-in for steel; drawbar --p6 Overture black PETG; lanyard --p7 Anycubic purple PETG for display — a real one is cord or chain.'
    ],
    public: {
      title: 'Pull-pin with lanyard', eyebrow: 'Moraine Works / latches / pull-pin with lanyard',
      blurb: 'A plain pin through a tube and the bar inside it. Pull the grip and it comes out; the lanyard keeps it from getting lost.',
      meta: [['Mechanism', 'pin in double shear'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a bar in a tube, a weight stack on a rod, a wheel on an axle — anywhere a part must come apart by hand with no tool and no spring. The lanyard is what makes it a latch and not a loose pin.',
        '<b>How it holds.</b> The pin passes through both walls of the tube and through the bar between them. Pulling on the bar loads the pin across two planes at once — double shear — which is why a small pin holds a large load.',
        '<b>How it releases.</b> Stroke pulls the grip. The tip leaves the far wall first, then the bar; from there the bar is free. At the end the pin is clear of the tube and hangs on its lanyard.',
        '<b>The click.</b> There is none. A plain pin gives no signal that it is home; the ball-lock pin is the version that clicks.',
        '<b>What you are looking at.</b> The tube and bar are cut on the plane of the pin so you can see it lying in all three holes. Explode pulls the pin and grip out along their own axis and the bar out of the mouth.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 seated; 1 withdrawn', min: 0, max: 1, step: 0.01, note: 'Pulls the pin −Y out of the far wall, the bar, then the near wall.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Pin in its three holes and the grip hole.', affects: 'all' },
      { key: 'lan', label: 'Lanyard length', min: 24, max: 50, step: 1, unit: ' mm', note: 'Shorter than the withdrawal and the pin cannot clear — the readout warns.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 210',
    readouts: (p, d) => [
      ['Click vs overlap', 'no click — by design; bar free from ' + d.overlapAt.toFixed(2) + ' (the ball-lock version clicks)', 'ok'],
      ['Pin in the bar', d.inBar.toFixed(1) + ' mm of ' + p.bar + (d.inBar <= 0 ? ' · RELEASED' : ''), 'ok'],
      ['Shear planes', d.inFar > 0 ? '2 — both walls' : d.inBar > 0 ? '1 — near wall only; pin in bending' : '0 — bar free', 'ok'],
      ['Pin tip', d.tipY.toFixed(1) + ' mm from the tube centre plane' + (d.tipY < -d.ho ? ' · clear of the tube' : ''), 'ok'],
      ['Lanyard', d.short ? 'TOO SHORT — grip to tab ' + d.dAB.toFixed(1) + ' mm, lanyard ' + p.lan : d.drawn.toFixed(0) + ' mm drawn of ' + p.lan + '; grip to tab ' + d.dAB.toFixed(1), d.short ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', '+X drawbar pull → bar hole face → pin → +X faces of both wall holes', 'ok']
    ],
    works: { touch: [['steel pin', 'drawbar'], ['steel pin', 'receiver tube'], ['steel pin', 'grip handle']], moves: ['grip handle', 'steel pin', 'lanyard cord'], stays: ['receiver tube', 'drawbar'] },
    parts: [
      { n: 1, name: 'Receiver tube — sectioned at the pin axis, with tether tab', tok: '--p3' },
      { n: 2, name: 'Grip handle', tok: '--p4' },
      { n: 3, name: 'Pin (steel, bought)', tok: '--p5' },
      { n: 4, name: 'Drawbar — sectioned', tok: '--p6' },
      { n: 5, name: 'Lanyard', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [30, -12, 4], span: 84, theta: -1.0, phi: 0.85 }
  });
})();
