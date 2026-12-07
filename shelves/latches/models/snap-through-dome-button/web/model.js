// L5-01 — bought metal snap-through dome, Snaptron / tactile-switch exemplar.
// Choice: detent coupon, not a latch; no catch, keeper or electrical contact is implied.
// Thumb −Z; head underside lands on the guide bridge top, then feet carry load to base.
// Click: SNAP-THROUGH BUCKLING — an instability, not a corner; force is unmeasured.
// Thin stepped shell and its rigid inverted state illustrate endpoints, not elastic strain.
// Stroke approaches the crown, jumps with the shell at .55, then stays on the hard stop.
// Defaults: clr .20 (round floor .05), clickAt .55, overlapAt null (no retention).
// Teaching inversion is 2.8 mm; neither travel nor snap timing specifies a purchased dome.
// Well has a continuous rim seat and a floor below the inverted crown; dome is bought.
// Mould: separate open well and bridge draw ±Z, no side action; PL at outer top edges.
// Button PL at head perimeter; bore, rim seat and stop lands stay within tool halves.
// Review kept in the response: the instruction to change only this file takes precedence.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, bw: 32, bd: 24, floor: 1.6, well: 2.6,
    domeR: 7, activeR: 6, crownR: 1.6, domeH: 1.4, metalT: 0.18,
    bh: 12, roof: 2.4, bridgeD: 8, footW: 4, stemR: 2.8,
    headR: 6, headT: 2.4, nipR: 1.2, nipH: 1.2, pre: 0.75,
    snap: 0.55, exZ: 24 };
  const sides = 64, bands = 12;
  function circle(r) {
    return A.poly(Array.from({ length: sides }, (_, i) => {
      const a = i * 2 * Math.PI / sides;
      return [r * Math.cos(a), r * Math.sin(a)];
    }));
  }
  function ring(ro, ri, h, z) {
    const sh = circle(ro);
    if (ri > 0) sh.holes.push(circle(ri));
    return A.extrude(sh, h, z);
  }
  function plate(w, depth, hole, h, z) {
    const sh = A.poly([[-w / 2, -depth / 2], [w / 2, -depth / 2],
      [w / 2, depth / 2], [-w / 2, depth / 2]]);
    if (hole > 0) sh.holes.push(circle(hole));
    return A.extrude(sh, h, z);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), rimZ = p.floor + p.well;
    const wellTop = rimZ + p.metalT + c, bore = p.stemR + c;
    const restTop = rimZ + p.domeH + p.metalT;
    const invertedTop = rimZ - p.domeH + p.metalT;
    const snapped = p.s >= p.snap, clickAt = p.snap, overlapAt = null;
    const nipZ = snapped ? invertedTop : restTop + p.pre * (1 - p.s / clickAt);
    const stem = p.bh - invertedTop - p.nipH, headZ = nipZ + p.nipH + stem;
    return { c, rimZ, wellTop, bore, restTop, invertedTop, snapped, clickAt, overlapAt,
      nipZ, stem, headZ, stopGap: headZ - p.bh, floorGap: p.well - p.domeH,
      stopLand: p.headR - bore, wellR: p.domeR + c };
  }
  // Horizontal annular bands form a hollow stepped shell, with a flat supported rim.
  function shellBands(p) {
    const out = [[0, p.crownR, p.domeH, p.domeH + p.metalT]];
    const height = r => p.domeH * (1 - Math.pow((r - p.crownR) / (p.activeR - p.crownR), 2));
    for (let i = 0; i < bands; i++) {
      const ri = p.crownR + (p.activeR - p.crownR) * i / bands;
      const ro = p.crownR + (p.activeR - p.crownR) * (i + 1) / bands;
      out.push([ri, ro, height(ro), height(ri) + p.metalT]);
    }
    out.push([p.activeR, p.domeR, 0, p.metalT]);
    return out;
  }
  function pieces(p, d) {
    const dome = shellBands(p).map(([ri, ro, lo, hi]) => {
      const geo = ring(ro, ri, hi - lo, lo);
      if (d.snapped) geo.rotateX(Math.PI).translate(0, 0, p.metalT);
      return geo.translate(0, 0, d.rimZ);
    });
    return [
      { part: 1, tag: 'open well / continuous rim seat / floor', at: [0, 0, 0], explode: [0, 0, 0], geos: [
        plate(p.bw, p.bd, 0, p.floor, 0),
        plate(p.bw, p.bd, p.activeR, p.well, p.floor),
        plate(p.bw, p.bd, d.wellR, p.metalT + d.c, d.rimZ)] },
      { part: 2, tag: 'rigid plunger / stop shoulder', at: [0, 0, 0], explode: [0, 0, p.exZ * 3], geos: [
        ring(p.headR, 0, p.headT, d.headZ),
        ring(p.stemR, 0, d.stem, d.nipZ + p.nipH),
        ring(p.nipR, 0, p.nipH, d.nipZ)] },
      { part: 3, tag: 'bought dome / thin shell', at: [0, 0, 0], explode: [0, 0, p.exZ], geos: dome },
      { part: 4, tag: 'removable guide bridge / hard stop', at: [0, 0, 0], explode: [0, 0, p.exZ * 2], geos: [
        plate(p.bw, p.bridgeD, d.bore, p.roof, p.bh - p.roof),
        ...[-p.bw / 2, p.bw / 2 - p.footW].map(x => A.cube(p.footW, p.bridgeD,
          p.bh - p.roof - d.wellTop, x, -p.bridgeD / 2, d.wellTop))] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 6, X = x => 130 + x * k, Z = z => 168 - z * k;
    const rect = (a, b, lo, hi, tok) => `<rect x="${X(a)}" y="${Z(hi)}" width="${(b - a) * k}" height="${(hi - lo) * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    let drawing = rect(-p.bw / 2, p.bw / 2, 0, p.floor, '--p3');
    for (const sign of [-1, 1]) {
      const r = (a, b, lo, hi, tok) => rect(sign < 0 ? -b : a, sign < 0 ? -a : b, lo, hi, tok);
      drawing += r(p.activeR, p.bw / 2, p.floor, d.rimZ, '--p3');
      drawing += r(d.wellR, p.bw / 2, d.rimZ, d.wellTop, '--p3');
      drawing += r(p.bw / 2 - p.footW, p.bw / 2, d.wellTop, p.bh - p.roof, '--p7');
      drawing += r(d.bore, p.bw / 2, p.bh - p.roof, p.bh, '--p7');
      for (const [ri, ro, lo, hi] of shellBands(p)) {
        drawing += r(ri, ro, d.rimZ + (d.snapped ? p.metalT - hi : lo),
          d.rimZ + (d.snapped ? p.metalT - lo : hi), '--p1');
      }
    }
    drawing += rect(-p.nipR, p.nipR, d.nipZ, d.nipZ + p.nipH, '--p4');
    drawing += rect(-p.stemR, p.stemR, d.nipZ + p.nipH, d.headZ, '--p4');
    drawing += rect(-p.headR, p.headR, d.headZ, d.headZ + p.headT, '--p4');
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = drawing + `<path d="M${X(0)} ${Z(d.headZ + p.headT) - 16} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">XZ · thumb −Z · head → bridge → base</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${d.snapped ? 'INVERTED · hard stop seated' : 'REST · approaching crown'} · no keeper</text>`;
  }
  Atlas.run({
    title: 'Snap-through dome button', eyebrow: 'design-library / latches / snap-through-dome-button',
    blurb: 'A bought metal dome supported in a shallow well. A rigid plunger snaps down; its shoulder meets a bridge that carries further thumb load into the base.',
    meta: [['Row', 'L5-01'], ['Exemplar', 'Snaptron tactile dome'], ['Force', 'unmeasured; teaching dimensions']],
    how: [
      '<b>Purpose.</b> A separate tactile detent. It has no catch, keeper or electrical contact; a click alone proves no retention.',
      '<b>Assembly.</b> Drop the bought dome onto the continuous rim seat, attach the separate guide bridge to the base, then insert the plunger from above. Bridge attachment is omitted from this display coupon.',
      '<b>Stroke.</b> Pre-travel approaches the crown. At 0.55 the thin stepped shell and plunger jump to inverted endpoints; further input stays at the stop. This rigid-state illustration omits pre-snap deflection, stress and return hysteresis.',
      '<b>Load and wear.</b> Snap-through buckling is an instability, not a corner. The head underside meets the bridge top; its feet carry overtravel load to the base. Match the stop to a real dome supplier\'s travel limits; fatigue life is unmeasured.',
      '<b>Print.</b> Well floor down, bridge top down, button head down. Keep the rim seat, bore and stop faces free of elephant foot. Buy the spring dome; a printed shell is a visual stand-in only.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; plunger --p4 Overture white PETG; spring dome --p1 Anycubic grey PETG display only; bridge --p7 Anycubic clear PETG.'
    ],
    public: {
      title: 'Snap-through dome', eyebrow: 'Moraine Works / latches / snap-through dome',
      blurb: 'A supported metal dome supplies the click. The rigid button lands on a separate guide bridge so extra thumb load bypasses the spring.',
      meta: [['Detent', 'snap-through buckling'], ['Dome', 'bought'], ['Force', 'unmeasured']],
      how: [
        '<b>The click is an instability, not a corner.</b> Snap-through buckling releases stored energy. The dome remains subject to fatigue; this model makes no life prediction.',
        '<b>Assembly.</b> Seat the purchased dome in the open well, attach the guide bridge, then insert the plunger. The bridge attachment is omitted from the display.',
        '<b>Stroke.</b> The plunger approaches the crown, then jumps with the shell into the pressed state and stays on the hard stop. These rigid endpoints omit elastic deflection and return hysteresis; dimensions and timing are illustrative.',
        '<b>No retention claim.</b> There is no catch, keeper or circuit here. The click cannot certify engagement. The broad head shoulder transfers further load through the bridge feet into the base.',
        '<b>Making it.</b> Print the well floor down, bridge top down and button head down; keep contact faces free of elephant foot. Buy the metal dome and set the stop from its specified travel.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Press sequence: approach, snap at 0.55, hold on the stop. Rigid endpoints, not a displacement or force simulation.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Radial gap at stem/bore and dome/well; the rim still rests on its seat.', affects: 'all' },
      { key: 'domeH', label: 'Teaching dome rise', min: 0.8, max: 1.6, step: 0.1, unit: ' mm', note: 'Changes the illustrated inversion and matched plunger length; not a purchased dome specification.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Click source', 'SNAP-THROUGH BUCKLING — an instability, not a corner', 'ok'],
      ['Click vs overlap', 'clickAt ' + d.clickAt.toFixed(2) + '; overlapAt N/A — no catch or keeper', 'ok'],
      ['Dome state', Math.abs(p.s - d.clickAt) < 0.005 ? 'CLICK — rigid endpoint switch' : d.snapped ? 'inverted; head seated on stop' : 'rest; plunger approaching crown', 'ok'],
      ['Stop gap / land', d.stopGap.toFixed(2) + ' / ' + d.stopLand.toFixed(2) + ' mm', d.stopGap < -0.001 || d.stopLand <= 0 ? 'warn' : 'ok'],
      ['Inverted shell / floor', d.floorGap.toFixed(2) + ' mm; supplier travel still required', d.floorGap <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm; bore Ø ' + (2 * d.bore).toFixed(2), d.c > 0.4 ? 'warn' : 'ok'],
      ['Retention', 'none — a tactile click cannot prove a latch holds', 'ok']
    ],
    works: { touch: [['bought dome', 'open well']], moves: ['rigid plunger', 'bought dome'], stays: ['open well', 'removable guide'] },
    parts: [
      { n: 1, name: 'Housing — open well and rim seat', tok: '--p3' },
      { n: 2, name: 'Rigid plunger / stop shoulder', tok: '--p4' },
      { n: 3, name: 'Spring — bought metal dome', tok: '--p1' },
      { n: 4, name: 'Guide bridge / hard stop', tok: '--p7' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'teaching coupon mm' })),
    view: { center: [0, 0, 8], span: 48, theta: -0.95, phi: 1.08 }
  });
})();
