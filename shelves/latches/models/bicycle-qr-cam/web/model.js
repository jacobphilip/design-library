// L4-14 — Shimano-class QR skewer; coupon, not a wheel rating.
// Load: hub lock-faces ±X into dropout inners; cam lobe → right land; nut → left outer.
// Bought skewer in tension; a printed lever flattens under clamp and is a toy.
// s=0 lever past centre; 0–0.65 flips the eccentric; 0.65–1 drops the hub out of the slots.
// Click: lever slapping through centre (L5-12). overlapAt = hub starts to fall.
// Pivot X is solved so the cam bears on the land at every s; the nut/rod do not stretch.
// Defaults: clr .20; e=3 mm; past 12° / 0.66 mm lift; clickAt ≈ .07; overlapAt .65.
// Rigid lever+cam. Mould: lever 2-plate around the cam; PL off the lobe land; side action N.
// Choice: remove +Y hub/cam halves; show the rod's front half at the cam and its cross-pin.
// Land keeps its bearing plane, but needs an open rod slot; a solid land blocks the skewer.
// Outboard rod reach follows the solved pivot; this illustrates draw, not elastic strain.
(function () {
  const A = Atlas, TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
  const clamp = x => Math.max(0, Math.min(1, x));
  const P = { s: 0, clr: .2, span: 34, t: 4, w: 22, h: 26, zA: 13, axleR: 5, hubR: 9,
    rodR: 2.2, eyeR: 3.8, nutR: 6.2, nutL: 7, camR: 7, e: 3, camW: 7, land: 2.4, landW: 14, landH: 14,
    levT: 3.6, levW: 5.2, levLen: 26, past: 12, throw: 165, unseat: .65, drop: 18, segs: 32 };
  function derive(p) {
    const c = Math.max(.05, p.clr), th0 = Math.PI + rad(p.past), th = th0 - p.s * rad(p.throw);
    const landX = p.span + 2 * p.t + p.land, px = landX - p.e * Math.cos(th) + p.camR;
    const drop = p.drop * clamp((p.s - p.unseat) / (1 - p.unseat));
    const pastMm = p.e * (1 - Math.cos(rad(p.past)));
    const clickAt = p.throw > 0 ? p.past / p.throw : 0, overlapAt = p.unseat;
    return { c, th, th0, landX, px, drop, pastMm, clickAt, overlapAt,
      falseClick: clickAt >= overlapAt, pops: pastMm <= .05 || p.past <= .2,
      slot: p.axleR + c, zDrop: p.zA - drop };
  }
  function alongX(ro, ri, len, x0, z) {
    const g = ri ? A.tube(ro, ri, len) : A.cyl(ro, ro, len);
    return g.rotateY(Math.PI / 2).translate(x0, 0, z);
  }
  function halfAlongX(ro, ri, len, x0, z, front, segs) {
    const arc = r => Array.from({ length: segs / 2 + 1 }, (_, i) => {
      const a = i * TAU / segs; return [r * Math.cos(a), (front ? 1 : -1) * r * Math.sin(a)];
    });
    const profile = arc(ro).concat(ri ? arc(ri).reverse() : [[0, 0]]);
    return A.extrude(A.poly(profile), len).rotateY(Math.PI / 2).translate(x0, 0, z);
  }
  function dropout(p, d, x0) {
    const s = d.slot, t = p.t, w = p.w, h = p.h, zA = p.zA;
    return [A.cube(t, w / 2 - s, h, x0, -w / 2, 0), A.cube(t, w / 2 - s, h, x0, s, 0),
      A.cube(t, 2 * s, h - (zA + s), x0, -s, zA + s)];
  }
  function pieces(p, d) {
    const z = d.zDrop, bore = p.rodR + d.c, right = p.span + p.t;
    const cam = A.poly(Array.from({ length: p.segs }, (_, i) => {
      const a = i * TAU / p.segs; return [p.camR * Math.cos(a) + p.e, p.camR * Math.sin(a)];
    }));
    cam.holes.push(A.circ(bore)); // Pivot is at local zero, offset e from the lobe centre.
    const fork = dropout(p, d, 0).concat(dropout(p, d, right),
      [A.cube(p.land, p.landW / 2 - bore, p.landH, d.landX - p.land, -p.landW / 2, p.zA - p.landH / 2),
        A.cube(p.land, p.landW / 2 - bore, p.landH, d.landX - p.land, bore, p.zA - p.landH / 2),
        A.cube(p.land, 2 * bore, p.landH / 2 - bore, d.landX - p.land, -bore, p.zA + bore)]);
    const lever = [
      A.extrude(cam, p.camW / 2).rotateX(Math.PI / 2),
      A.cube(p.levT, p.levW, p.levLen, -p.levT / 2, -p.levW / 2, p.camR - 1)
    ].map(g => g.rotateY(d.th).translate(d.px, 0, z));
    const rod = [alongX(p.rodR, 0, p.nutL + p.span + 2 * p.t, -p.nutL, z),
      alongX(p.nutR, bore, p.nutL, -p.nutL, z),
      halfAlongX(p.rodR, 0, d.px - bore - (right + p.t), right + p.t, z, true, p.segs),
      A.tube(p.eyeR, bore, p.rodR).rotateX(Math.PI / 2).translate(d.px, p.rodR, z)];
    const pin = A.cyl(p.rodR, p.rodR, p.camW).rotateX(Math.PI / 2).translate(d.px, p.camW / 2, z);
    const hub = [halfAlongX(p.hubR, bore, p.span - 2 * d.c, p.t + d.c, z, false, p.segs),
      halfAlongX(p.axleR, bore, p.t, 0, z, false, p.segs),
      halfAlongX(p.axleR, bore, p.t, right, z, false, p.segs)];
    const rodOut = p.nutL + p.span + 2 * p.t + 8;
    return [
      { part: 1, tag: 'fork dropouts / housing, open slots and cam land', geos: fork, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'cam lever / eccentric lobe', geos: lever, at: [0, 0, 0], stage: 1, explode: [0, 28, 0] },
      { part: 3, tag: 'skewer rod / bought metal', geos: rod, at: [0, 0, 0], stage: 1, explode: [-rodOut, 0, 0] },
      { part: 3, tag: 'skewer transverse pivot pin / bought metal', geos: [pin], at: [0, 0, 0], stage: 0, explode: [0, 28, 0] },
      { part: 4, tag: 'hub axle / keeper', geos: hub, at: [0, 0, 0], stage: 2, explode: [0, 0, -(p.zA + p.axleR + 10)] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.2, X = x => 40 + x * k, Z = z => 150 - z * k;
    const cx = d.px + p.e * Math.cos(d.th), cz = d.zDrop - p.e * Math.sin(d.th);
    const lx = d.px + p.levLen * Math.sin(d.th), lz = d.zDrop + p.levLen * Math.cos(d.th);
    svg.innerHTML = `<rect x="${X(0)}" y="${Z(p.h)}" width="${p.t * k}" height="${p.h * k}" fill="var(--p3)"/>
      <rect x="${X(p.span + p.t)}" y="${Z(p.h)}" width="${p.t * k}" height="${p.h * k}" fill="var(--p3)"/>
      <rect x="${X(d.landX - p.land)}" y="${Z(p.zA + p.landH / 2)}" width="${p.land * k}" height="${p.landH * k}" fill="var(--p3)"/>
      <rect x="${X(p.t + d.c)}" y="${Z(d.zDrop + p.hubR)}" width="${(p.span - 2 * d.c) * k}" height="${(p.hubR - p.rodR - d.c) * k}" fill="var(--p6)"/>
      <rect x="${X(p.t + d.c)}" y="${Z(d.zDrop - p.rodR - d.c)}" width="${(p.span - 2 * d.c) * k}" height="${(p.hubR - p.rodR - d.c) * k}" fill="var(--p6)"/>
      <circle cx="${X(cx)}" cy="${Z(cz)}" r="${p.camR * k}" fill="var(--p4)" fill-opacity=".9"/>
      <line x1="${X(d.px)}" y1="${Z(d.zDrop)}" x2="${X(lx)}" y2="${Z(lz)}" stroke="var(--p4)" stroke-width="4"/>
      <rect x="${X(-p.nutL)}" y="${Z(d.zDrop + p.rodR)}" width="${(d.px + p.nutL) * k}" height="${2 * p.rodR * k}" fill="var(--p5)"/>
      <rect x="${X(-p.nutL)}" y="${Z(d.zDrop + p.nutR)}" width="${p.nutL * k}" height="${2 * p.nutR * k}" fill="var(--p5)"/>
      <circle cx="${X(d.px)}" cy="${Z(d.zDrop)}" r="${p.rodR * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".7"/>
      <line x1="${X(d.px)}" y1="${Z(d.zDrop)}" x2="${X(cx)}" y2="${Z(cz)}" stroke="var(--ink)" stroke-dasharray="2 1"/>
      <circle cx="${X(cx)}" cy="${Z(cz)}" r="1" fill="var(--ink)"/>
      <text x="8" y="14" font-size="10">XZ · hub ±X into dropouts · cam → land · load is tension in the skewer</text>
      <text x="8" y="188" font-size="9">${d.pops ? 'AT/BEFORE CENTRE — opens by itself' : 'closed ' + p.past.toFixed(1) + '° / ' + d.pastMm.toFixed(2) + ' mm past peak'}</text>`;
  }
  Atlas.run({
    title: 'Bicycle QR cam', eyebrow: 'design-library / latches / bicycle-qr-cam',
    blurb: 'An eccentric cam on a lever pulls a skewer through two fork dropouts. Flip the lever past centre and the hub is clamped; short of centre it opens by itself.',
    meta: [['Row', 'L4-14'], ['Exemplar', 'Shimano QR skewer'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Wheel/hub trying to leave the dropouts. Clamp is axial: hub faces into the dropout inners, cam lobe into the right land, nut into the left outer. The skewer is in tension and is bought metal.',
      '<b>Stroke.</b> s=0 the lever sits past centre. 0–0.65 flips it through the peak; 0.65–1 drops the hub out of the open-bottom slots. Pivot X is solved so the cam stays on the land — the give in a real QR is skewer stretch, not modelled as a mesh.',
      '<b>Past centre is the lock.</b> The readout is degrees and millimetres of cam lift past the peak. At or before centre a load opens the lever by itself — that is the failure that matters on a bicycle. Click is the slap through centre (L5-12).',
      '<b>Teaching pose.</b> The +Y halves of hub and cam are removed. The skewer runs through the open hub and land slot to the offset cross-pin; its front half is shown beside the cam. The outboard reach tracks pivot draw, not elastic strain. Explode draws the skewer out along its axis, then the cam, then the hub down out of the slots.',
      '<b>Mould / print.</b> Lever 2-plate around the cam profile; parting off the lobe land; side action N. Print the lever on a cheek. Buy the skewer. Fork --p3 Overture red PETG; lever --p4 Overture white PETG; skewer --p5 Overture green PETG; hub --p6 Overture black PETG. A PETG cam is a week-scale flattening experiment, not a wheel.'
    ],
    public: {
      title: 'Bicycle QR cam', eyebrow: 'Moraine Works / latches / bicycle QR cam',
      blurb: 'A lever with an eccentric cam pulls a rod through a fork end. Past centre it clamps; short of centre it opens by itself.',
      meta: [['Mechanism', 'over-centre eccentric cam'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Clamping a hub in fork dropouts. The load is axial: hub faces into the dropout inners, cam into the outboard land, nut on the far side.',
        '<b>How it releases.</b> Flip the lever through dead centre and the cam draw falls off; the hub can then drop out of the open slots.',
        '<b>Past centre is the lock.</b> The closed pose must sit past the cam peak. The readout reports how far. At or before centre the same load that should hold the wheel opens the lever.',
        '<b>The click.</b> The lever slapping through centre. Capture of the hub in the slots must precede that slap on closing.',
        '<b>Making it.</b> The lever is a two-plate part around the cam. The skewer is bought metal. A moulded or printed lever under clamp will flatten — this coupon teaches the geometry, not a rating.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 clamped past centre; 1 hub out', min: 0, max: 1, step: .01, note: 'Flips the lever through centre, then drops the hub out of the slots.', affects: 'all' },
      { key: 'past', label: 'Closed past-centre', min: 0, max: 22, step: 1, unit: '°', note: 'Zero sits on the peak: a load then opens the lever by itself.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Slot, hub faces, nut land and skewer bore.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 280 200',
    readouts: (p, d) => [
      ['Past centre (closed)', d.pops ? 'AT/BEFORE CENTRE — opens by itself' : p.past.toFixed(1) + '° / ' + d.pastMm.toFixed(2) + ' mm lift past peak', d.pops ? 'warn' : 'ok'],
      ['Click vs overlap', 'centre at ' + d.clickAt.toFixed(2) + '; hub falls from ' + d.overlapAt.toFixed(2), d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Cam slap', d.falseClick ? 'FALSE CLICK' : d.pops ? 'NO LOCK' : Math.abs(p.s - d.clickAt) < .02 ? 'CLICK — geometric centre' : p.s < d.clickAt ? 'past centre · clamped' : p.s < d.overlapAt ? 'unlocked · hub still in slots' : 'RELEASED · hub out', d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Cam draw now', (d.px - d.landX).toFixed(2) + ' mm pivot outboard of the land', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', d.c > .45 ? 'warn' : 'ok'],
      ['Load / land', '±X hub faces → dropout inners; cam → right land', d.pops ? 'warn' : 'ok']
    ],
    works: { touch: [['eccentric', 'fork'], ['hub', 'fork']], moves: ['cam lever', 'skewer rod', 'pivot pin', 'hub'], stays: ['fork'] },
    parts: [
      { n: 1, name: 'Fork dropouts / housing', tok: '--p3' },
      { n: 2, name: 'Cam lever', tok: '--p4' },
      { n: 3, name: 'Skewer rod', tok: '--p5' },
      { n: 4, name: 'Hub axle / keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [38, 0, 12], span: 78, theta: 1.35, phi: 1.12 }
  });
})();
