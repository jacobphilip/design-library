// L4-05 — barrel bolt / smoke-alarm battery slider. Coupon, not a teardown.
// Load ±Y (door opening, both ways): staple inner faces bear on the bolt.
// Click: bump detent dropping into the open-park valley (L5-06); not a hold click.
// No flexure. Stroke slides the bolt −X out of the staple; s=1 parks in the valley.
// Defaults: clr .20; seated 8 mm; overlapAt 0.40; clickAt ≈ .79 (park after clear).
// Choice: +Y guide wall omitted; roof slot cut for the thumb's full travel and Y.
// Bore is taller than the bolt by the bump so the slider can ride the detent.
// Warn when seated engagement < ~2 mm — two-way restraint is then gone.
// Mould: 2-plate guide, PL through the channel profile, side action N. Force unknown.
// 2026-09-24 fix: at s=1 the tail ran 0.4 mm into the left wall (x0 fixed, travel free) and
// the "valley" was the wall — the ramp peaked at x=2. Now x0 and boltL derive from travel
// and eng0 (tail stops `tail` short of the wall, tip protrudes eng0 at rest), the bump is a
// triangle in a nub lane with a real valley before it, and a warn fires when the bolt would
// reach the bump while its tip is still in the bore (travel < eng0 + wall + bump + 3 clr).
// The floor is lane + bump + clr thick (derived), so the bump apex always sits under the bolt.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, W: 52, D: 14, wall: 2.4,
    boltW: 6, boltH: 6, travel: 20, eng0: 8, tail: 1,
    nub: 2.2, detRun: 6, detentH: 2.2, ledge: 0.8, thumb: 6,
    keeperT: 3.2, keeperW: 14 };
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  function derive(p) {
    const c = Math.max(0.05, p.clr), t = p.wall, slide = p.s * p.travel;
    const fl = p.ledge + p.detentH + c;                   // floor thickness: lane floor + bump + clearance, so the apex stays under the bolt
    const x0 = t + c + p.tail + p.travel;                 // rest tail: at s=1 it stops `tail` short of the left wall
    const boltL = p.W + p.eng0 - t - p.tail - p.travel;   // so the tip protrudes eng0 into the staple at rest
    const left = x0 - slide, bz = fl + c, tip = left + boltL, keepX = p.W + c;
    const eng = tip - keepX, overlapAt = p.eng0 / p.travel;
    const bx0 = t + c + p.tail + p.nub + c, bx1 = bx0 + p.detRun, peak = (bx0 + bx1) / 2;   // bump in the lane floor
    const nubC = x0 + p.nub / 2, clickAt = (nubC - peak) / p.travel;
    const nx = left, nr = nx + p.nub;
    const f = nr <= bx0 || nx >= bx1 ? 0 : nx <= peak && nr >= peak ? 1
      : nr < peak ? (nr - bx0) / (peak - bx0) : (bx1 - nx) / (bx1 - peak);
    const lift = f * p.detentH;
    const stuck = p.eng0 >= p.travel, falseClick = clickAt + 1e-9 < overlapAt;
    const liftStart = p.travel - p.detRun - c, tipFree = p.eng0 + t + 2 * c;   // slides at which the nub meets the bump / the tip leaves the bore
    const rideInBore = liftStart < tipFree, roof = bz + p.boltH + p.detentH + c, H = roof + t;
    return { c, slide, left, bz, tip, keepX, eng, overlapAt, clickAt, lift, stuck, falseClick, x0, boltL,
      bx0, bx1, peak, nubC, ledge: p.ledge, fl, nubD: fl - p.ledge, roof, H, liftStart, tipFree, rideInBore,
      thumbH: H - (bz + p.boltH) + 2.5,
      portH: p.boltH + 2 * c, portW: p.boltW + 2 * c, park: nubC - slide < peak && eng <= 0,
      winY: p.thumb + c, winX0: x0 + 4 - p.travel - c, winX1: x0 + 4 + p.thumb + c };
  }
  function pieces(p, d) {
    const t = p.wall, y0 = -p.D, yw = p.D, bz = d.bz, bh = p.boltH, c = d.c, H = d.H, lg = d.ledge, fl = d.fl;
    const body = [], C = (sx, sy, sz, x, y, z) => { if (sx > 0.05 && sy > 0.05 && sz > 0.05) body.push(A.cube(sx, sy, sz, x, y, z)); };
    const gy = p.nub + c;
    C(p.W, yw - gy, fl, 0, y0, 0);
    C(p.W, gy, lg, 0, -gy, 0);
    C(p.W - 2 * t, t, H - fl, t, y0, fl);
    C(t, yw, H - fl, 0, y0, fl);
    C(t, gy, fl - lg, 0, -gy, lg);
    C(t, yw - d.portW, d.portH, p.W - t, y0, bz);
    C(t, yw, H - t - (bz + d.portH), p.W - t, y0, bz + d.portH);
    C(t, yw, bz - fl, p.W - t, y0, fl);
    C(t, gy, fl - lg, p.W - t, -gy, lg);
    const xL = Math.max(t, d.winX0), xR = Math.min(p.W - t, d.winX1), rw = d.winY;
    C(p.W - 2 * t, yw - rw, t, t, y0, d.roof);
    C(xL - t, rw, t, t, -rw, d.roof);
    C(p.W - t - xR, rw, t, xR, -rw, d.roof);
    body.push(xz([[d.bx0, lg], [d.bx1, lg], [d.peak, lg + p.detentH]], gy, -gy));
    const bolt = [
      A.cube(d.boltL, p.boltW, bh, d.x0, -p.boltW, bz),
      A.cube(p.nub, p.nub, d.nubD + 0.2, d.x0, -p.nub, bz - d.nubD)];
    const thumb = [A.cube(p.thumb, p.thumb, d.thumbH, d.x0 + 4, -p.thumb, bz + bh)];
    const kX = p.W + c, z0 = bz - t, z1 = bz + bh + t, hy0 = -p.boltW - c, hy1 = c;
    const hz0 = bz - c, hz1 = bz + bh + c;
    const keeper = [
      A.cube(p.keeperT, p.keeperW, hz0 - z0, kX, -p.keeperW / 2, z0),
      A.cube(p.keeperT, p.keeperW, z1 - hz1, kX, -p.keeperW / 2, hz1),
      A.cube(p.keeperT, hy0 - (-p.keeperW / 2), hz1 - hz0, kX, -p.keeperW / 2, hz0),
      A.cube(p.keeperT, p.keeperW / 2 - hy1, hz1 - hz0, kX, hy1, hz0)];
    const at = [-d.slide, 0, d.lift];
    return [
      { part: 1, tag: 'sectioned guide housing / bolt bore and window', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'slider thumb / actuator', geos: thumb, at: at, stage: 1,
        explode: [[0, 0, H + 10]], jump: true },
      { part: 3, tag: 'sliding bolt / catch', geos: bolt, at: at, stage: 1,
        explode: [[p.W + d.boltL, 0, 0]], jump: true },
      { part: 4, tag: 'keeper staple', geos: keeper, at: [0, 0, 0], stage: 2, explode: [p.keeperT + 16, 0, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 3.1, X = x => 28 + (x - d.slide) * k, X0 = x => 28 + x * k, Z = z => 176 - (z + d.lift) * k, Z0 = z => 176 - z * k;
    const poly = (pts, tok, xf, zf) => `<polygon points="${pts.map(([x, z]) => (xf || X)(x).toFixed(1) + ',' + (zf || Z)(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const lg = d.ledge, H = d.H, state = p.s === 0 ? 'HELD · two-way in the staple'
      : Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — over the park bump'
      : d.eng > 0 ? 'sliding · ' + d.eng.toFixed(2) + ' mm still in the staple'
      : d.park ? 'PARKED OPEN · nub in the valley' : 'clear of the staple';
    svg.setAttribute('viewBox', '0 0 360 200');
    svg.innerHTML = `${poly(rect(0, lg, p.W, d.fl - lg), '--stage', X0, Z0)}${poly(rect(0, 0, p.W, lg), '--p3', X0, Z0)}
      ${poly([[d.bx0, lg], [d.bx1, lg], [d.peak, lg + p.detentH]], '--p3', X0, Z0)}
      ${poly(rect(0, d.roof, Math.max(0, d.winX0), p.wall), '--p3', X0, Z0)}
      ${poly(rect(d.winX1, d.roof, Math.max(0, p.W - d.winX1), p.wall), '--p3', X0, Z0)}
      ${poly(rect(0, lg, p.wall, H - lg), '--p3', X0, Z0)}${poly(rect(p.W - p.wall, d.bz + d.portH, p.wall, H - d.bz - d.portH), '--p3', X0, Z0)}
      ${poly(rect(p.W - p.wall, lg, p.wall, d.bz - lg), '--p3', X0, Z0)}
      ${poly(rect(d.x0, d.bz, d.boltL, p.boltH), '--p5')}${poly(rect(d.x0, d.bz - d.nubD, p.nub, d.nubD), '--p5')}
      ${poly(rect(d.x0 + 4, d.bz + p.boltH, p.thumb, d.thumbH), '--p4')}
      ${poly(rect(p.W + d.c, d.bz - p.wall, p.keeperT, p.boltH + 2 * p.wall), '--p6', X0, Z0)}
      ${poly(rect(p.W + d.c + 0.8, d.bz - d.c, p.keeperT - 1.6, p.boltH + 2 * d.c), '--stage', X0, Z0)}
      <path d="M${X0(p.W / 2)} ${Z0(H + 8)} v-6 m-3,3 l3,-3 l3,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section on the nub lane · load ±Y · staple wraps the bolt both ways · park bump before the valley</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${state} · engagement ${d.eng.toFixed(2)} mm · lift ${d.lift.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Slide latch bolt', eyebrow: 'design-library / latches / slide-latch-bolt',
    blurb: 'A bolt in a guide bore, sliding into a keeper staple. Two-way restraint while it is in; a bump detent parks it open so it does not rattle shut.',
    meta: [['Row', 'L4-05'], ['Exemplar', 'garden-gate barrel bolt / smoke-alarm slider'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Door opening ±Y. The staple is a closed loop around the bolt, so opening and slamming both shear on the bolt. A covering-plate slider would only hold one way; this one is the two-way member of the family.',
      '<b>Stroke.</b> s=0 the bolt is through the staple. Stroke slides it −X until the tip is clear, then a nub under the tail climbs a bump in the lane floor and drops into the valley behind it, a tail-length short of the wall. No flexure; the lift over the bump is a rigid ride.',
      '<b>Click.</b> The detent dropping into the valley — a park click, not a hold click. If that click fires while the bolt is still in the staple, the readout calls FALSE CLICK: you heard open and it is still holding. Stricter: the bolt can only rise in the open part of the bore, so travel must exceed the seated engagement by the wall, the bump run and three clearances, or the nub meets the bump with the tip still in the port.',
      '<b>Engagement.</b> Two millimetres in the staple is the floor this row will not go below. Shorter than that, a shove dumps it. Warn fires there.',
      '<b>Sizing.</b> The guide is the given; the bolt is cut to it. Its rest position is the travel plus a tail gap from the left wall, and its length is what protrudes the seated engagement from there — so more travel in the same guide means a shorter bolt.',
      '<b>Teaching pose.</b> The near wall of the guide is cut away on the nub lane and the roof is a slot the thumb occupies, so the bolt sits in a real bore you can see, with the bump and the valley under its tail. Explode draws the bolt through the port and the thumb through the roof slot.',
      '<b>Mould / print.</b> Open U-channel plus bolt is the production 2-plate route; this coupon adds a roof window so the bore reads. PL through the channel profile, side action N. Print the guide cavity-up. Body --p3 Overture red PETG; thumb --p4 Overture white PETG; bolt --p5 Overture green PETG; staple --p6 Overture black PETG. No bought spring — it stays where you put it, plus the bump.'
    ],
    public: {
      title: 'Slide latch', eyebrow: 'Moraine Works / latches / slide latch',
      blurb: 'A bolt in a guide, sliding into a staple. While it is in, the door cannot move either way. A bump parks it open.',
      meta: [['Mechanism', 'sliding bolt in a staple'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A gate bolt or a battery slider. The bolt through a closed staple holds the door in both directions; a plate that only covers a hook would not.',
        '<b>How it releases.</b> Stroke slides the bolt out of the staple. At the open end a nub under the bolt climbs a bump and drops into a valley behind it, so the bolt does not rattle shut.',
        '<b>The click.</b> That park drop, not the hold. If you hear it while the bolt is still in the staple, the click is lying.',
        '<b>Engagement.</b> The readout is how much bolt is still in the staple. Below about two millimetres a shove dumps it.',
        '<b>What you are looking at.</b> The near wall of the guide is cut away and the roof is a slot, so the bolt is in a bore you can see, the thumb stands through the slot, and the bump and valley sit under the bolt\'s tail. Explode draws it out through the port.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 parked open', min: 0, max: 1, step: 0.01, note: 'Slides the bolt out of the staple, over the bump, into the open-park valley.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Bore, roof window, nub lane and staple.', affects: 'all' },
      { key: 'eng0', label: 'Seated engagement', min: 0.5, max: 14, step: 0.5, unit: ' mm', note: 'How much bolt is in the staple at rest; the bolt is cut longer to give it. Below ~2 mm two-way restraint is gone.', affects: 'all' },
      { key: 'travel', label: 'Slide travel', min: 10, max: 28, step: 1, unit: ' mm', note: 'Sets the rest position in the guide. Must exceed seated engagement + wall + bump run + 3 clearances, or the bolt meets the bump while its tip is still in the bore.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Keeper engagement', d.eng.toFixed(2) + ' mm two-way in the staple' + (d.eng <= 0 ? ' · clear' : ''), (p.s === 0 && d.eng < 2) || (p.s === 1 && d.eng > 0) || d.stuck ? 'warn' : 'ok'],
      ['Seated engagement', p.eng0.toFixed(2) + ' mm · bolt ' + d.boltL.toFixed(1) + ' mm long', p.eng0 < 2 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — park while still in the staple' : 'park click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Bump vs bore', d.rideInBore ? 'nub meets the bump ' + (d.tipFree - d.liftStart).toFixed(1) + ' mm before the tip leaves the bore — the bolt cannot rise' : 'tip leaves the bore ' + (d.liftStart - d.tipFree).toFixed(1) + ' mm before the nub meets the bump', d.rideInBore ? 'warn' : 'ok'],
      ['Bolt vs staple', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — open park' : (d.eng > 0 ? 'holding · ' + d.eng.toFixed(2) + ' mm in' : (d.park ? 'PARKED OPEN' : 'RELEASED')), d.falseClick ? 'warn' : 'ok'],
      ['Detent lift', d.lift.toFixed(2) + ' mm over the bump · tail ' + (d.left - p.wall - d.c).toFixed(2) + ' mm from the wall', 'ok'],
      ['Load / land', '±Y door opening · staple inner faces → bolt', p.eng0 < 2 ? 'warn' : 'ok']
    ],
    works: { touch: [['sliding bolt', 'keeper staple']], moves: ['slider thumb', 'sliding bolt'], stays: ['sectioned guide', 'keeper staple'] },
    parts: [
      { n: 1, name: 'Guide housing — sectioned bore, nub lane and window', tok: '--p3' },
      { n: 2, name: 'Slider thumb', tok: '--p4' },
      { n: 3, name: 'Sliding bolt', tok: '--p5' },
      { n: 4, name: 'Keeper staple', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [28, -3, 8], span: 78, theta: 0.9, phi: 1.12 }
  });
})();
