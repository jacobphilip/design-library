// L3-15 — quarter-turn + ratchet fuel cap; OE filler vocabulary, coupon not a teardown.
// Load +Z on the cap: lug TOPS bear on filler-roof UNDERSIDES. The ratchet is a torque fuse,
// not the hold. Choice: two lugs, 90° land (the named quarter-turn); many OE caps use three.
// Stroke 0→.62 turns the inner plate 90° (silent drive); .62→1 lifts 14 mm through the slots.
// Click: pawl over tooth WHILE TIGHTENING; silent opening. Pawl faces are cut at different
// angles — shallow α climbs and slips on tighten, steep β drives on open. clickAt null on
// this (opening) stroke; overlapAt ≈ .35 at defaults. Rigid pawl, no flexure.
// Defaults: clr .20; α 34° / β 78°; 8 ratchet teeth, each its own primitive.
// Outer skirt is a fixed +Y teaching section; pawl and inner plate turn together on opening.
// Mould: lugs on the PL, side action N (INDEX). Seal omitted; force unknown.
(function () {
  const A = Atlas, PI = Math.PI, TAU = 2 * PI, rad = PI / 180;
  const P = { s: 0, clr: .20, twist: 90, turnEnd: .62, lift: 14,
    neckRo: 19, neckRi: 16.4, bore: 12.2, neckH: 12, pipe: 8,
    innerR: 11.6, lug: 3.6, lugW: 9, lugH: 2.6, lugZ: 5.2, roofSpan: 68, roofT: 2.4,
    nLug: 2, nTooth: 8, tRi: 8.2, tRo: 11.2, toothH: 3.2, tip: .8,
    alpha: 34, beta: 78, pawlL: 6.5, pawlW: 3.2, pawlT: 3.2,
    capRo: 22.2, capRi: 19.5, capZ: 12, capH: 10, stemR: 7, toothZ: 14 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const sector = (ro, ri, a0, a1, h, z) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  const half = r => A.poly(Array.from({ length: 33 }, (_, i) => [r * Math.cos(i * PI / 32), r * Math.sin(i * PI / 32)]));
  function toothPts(p, i) {
    const a = (i + .5) * TAU / p.nTooth, ri = p.tRi, ro = p.tRo;
    const yb = (ro - ri) / Math.tan(p.beta * rad), ya = (ro - ri) / Math.tan(p.alpha * rad);
    return [[ri, 0], [ro, yb], [ro, yb + p.tip], [ri, ya]].map(([r, y]) =>
      [r * Math.cos(a) - y * Math.sin(a), r * Math.sin(a) + y * Math.cos(a)]);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), theta = p.twist * rad * clamp(p.s / p.turnEnd);
    const lift = p.lift * clamp((p.s - p.turnEnd) / (1 - p.turnEnd));
    const lugHalf = Math.atan((p.lugW / 2) / (p.innerR + p.lug)) / rad, roofHalf = p.roofSpan / 2;
    const overlapAt = p.turnEnd * (roofHalf + lugHalf) / p.twist, clickAt = null;
    const bothWays = p.beta - p.alpha < 20 || p.alpha > 50, slipOpen = p.beta < 60;
    // ⭐⭐ CONTACT AS AN INVARIANT — 2026-09-19. The pawl used to be drawn at angle 0
    // with its inner radius set to tRo + clr, while the teeth sit at (i+.5)·τ/nTooth. It
    // therefore parked in the GAP BETWEEN two teeth, 1.33 mm clear of both: a torque
    // fuse that never touched the ratchet it is supposed to slip over. bears.js found it.
    // Both numbers now come from the tooth itself, so no value of nTooth, beta or tip can
    // put the pawl anywhere but on a tooth.
    const yb = (p.tRo - p.tRi) / Math.tan(p.beta * rad);
    const tipR = Math.hypot(p.tRo, yb + p.tip);                     // tooth tip corner, radius
    const tipAng = .5 * TAU / p.nTooth + Math.atan2(yb + p.tip, p.tRo);   // ...and its bearing
    return { c, theta, lift, overlapAt, clickAt, falseClick: false, lugHalf, roofHalf,
      tipR, tipAng, pawlRi: tipR + c,
      roofZ: p.lugZ + p.lugH + c, bothWays, slipOpen,
      released: p.lugZ + lift - (p.lugZ + p.lugH + c + p.roofT) };
  }
  function pieces(p, d) {
    const h = p.roofSpan / 2 * rad, spin = g => g.rotateZ(d.theta);
    const neck = [
      sector(p.neckRo, p.neckRi, 0, PI, p.pipe, -p.pipe),
      sector(p.neckRo, p.neckRi, 0, PI, p.neckH, 0),
      sector(p.neckRi, p.bore, -h, h, p.roofT, d.roofZ),
      sector(p.neckRi, p.bore, PI - h, PI + h, p.roofT, d.roofZ)];
    const outer = [
      sector(p.capRo, p.capRi, .2, PI, p.capH, p.capZ),
      A.extrude(half(p.capRo), 2.4, p.capZ + p.capH)];
    const ri = d.pawlRi, ro = ri + p.pawlL, w = p.pawlW / 2;
    // the pawl rides ON a tooth tip: its own angle is the tip's bearing, not zero
    const onTooth = g => g.rotateZ(d.theta + d.tipAng);
    const pawl = [onTooth(A.extrude(A.poly([
      [ri, -.7], [ri + 1.2, -2.0], [ro, -2.0], [ro, 2.6], [ri + 2.8, 2.6], [ri, .5]]), p.pawlT, p.toothZ))];
    const inner = [A.cyl(p.stemR, p.stemR, p.toothZ - p.lugZ, 0, 0, p.lugZ, 28),
      A.tube(p.tRi, p.stemR, p.toothH, 0, 0, p.toothZ)];
    for (const a of [0, PI]) inner.push(A.cube(p.lug, p.lugW, p.lugH, p.innerR, -p.lugW / 2, p.lugZ).rotateZ(a));
    for (let i = 0; i < p.nTooth; i++) inner.push(A.extrude(A.poly(toothPts(p, i)), p.toothH, p.toothZ));
    return [
      { part: 1, tag: 'filler neck housing / lug roofs / sectioned bore', geos: neck, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'outer cap shell / sectioned skirt', geos: outer, at: [0, 0, d.lift], explode: [0, 0, 36] },
      { part: 3, tag: 'clutch pawl / asymmetric faces', geos: pawl, at: [0, 0, d.lift],
        explode: [[0, 0, 20], [p.capRo + 8, 0, 0]], jump: true, stage: 1 },
      { part: 4, tag: 'ratchet teeth and bayonet lugs', geos: inner.map(spin), at: [0, 0, d.lift],
        explode: [[0, 0, 20], [-(p.capRo + 8), 0, 0]], jump: true, stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 5.2, X = x => 150 + x * k, Y = y => 132 - y * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const rot = (pts, a) => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
    const ri = d.pawlRi, ro = ri + p.pawlL;
    const pawl = rot([[ri, -.7], [ri + 1.2, -2.0], [ro, -2.0], [ro, 2.6], [ri + 2.8, 2.6], [ri, .5]], d.theta + d.tipAng);
    const teeth = Array.from({ length: p.nTooth }, (_, i) => poly(rot(toothPts(p, i), d.theta), '--p6')).join('');
    svg.setAttribute('viewBox', '0 0 320 250');
    svg.innerHTML = `<circle cx="${X(0)}" cy="${Y(0)}" r="${p.capRo * k}" fill="var(--p4)" opacity=".35"/>
      ${teeth}${poly(pawl, '--p5')}
      <text x="8" y="16" font-size="9" fill="var(--ink)">PLAN · α ${p.alpha}° ramp slips on tighten · β ${p.beta}° drives on open</text>
      <text x="8" y="32" font-size="9" fill="var(--ink)">CLICKS ONE WAY ONLY — shallow climb face, steep drive face</text>
      <text x="8" y="238" font-size="9" fill="var(--ink)">${p.s === 0 ? 'SEATED / SILENT' : p.s < d.overlapAt ? 'turning, lugs still under roofs' : d.lift > 0 ? 'LIFTING' : 'lugs in the slots'} · θ ${(d.theta / rad).toFixed(0)}°</text>`;
  }
  Atlas.run({
    title: 'Fuel-cap ratchet', eyebrow: 'design-library / latches / fuel-cap-ratchet',
    blurb: 'Bayonet lugs land on a quarter turn. A ratchet clutch between the grip and the lug plate clicks while tightening and is silent opening, because the pawl faces are cut at different angles.',
    meta: [['Row', 'L3-15'], ['Exemplar', 'OE fuel cap'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Pulling the cap +Z loads lug tops against the filler-roof undersides. The ratchet is a torque fuse after the lugs have landed; it does not carry the seal load. Seal omitted; force unknown.',
      '<b>Stroke.</b> 0–0.62 turns the inner plate 90° under a fixed sectioned outer skirt; the pawl stays seated on the steep faces and drives silently. 0.62–1 lifts through the slots. Reverse the turn to close.',
      '<b>Click.</b> Pawl over tooth WHILE TIGHTENING only — the shallow α ramps let the pawl climb and drop. Opening is silent because the steep β faces drive without climbing. This opening stroke has no click, by design.',
      '<b>Mould.</b> Lugs on the parting line, side action N. Print the neck on its section face and the inner plate with teeth in the bed plane. Keep flash off the lug tops and the drive faces.',
      '<b>Colour.</b> Neck --p3 Overture red PETG; outer skirt --p4 Overture white PETG; pawl --p5 Overture green PETG; inner lugs and ratchet teeth --p6 Overture black PETG.'],
    public: {
      title: 'Fuel-cap ratchet', eyebrow: 'Moraine Works / latches / fuel cap ratchet',
      blurb: 'Lugs land on a quarter turn. The clutch clicks one way only: it slips while tightening and drives silently when you open it.',
      meta: [['Mechanism', 'bayonet lugs + one-way ratchet clutch'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Close a filler on a short twist without over-crushing the seal. The lugs hold the cap; the ratchet is only a torque fuse.',
        '<b>Asymmetry.</b> It clicks while tightening and is silent opening. The pawl faces are cut at different angles: a shallow ramp that the pawl can climb, and a steep face that it cannot.',
        '<b>Stroke.</b> Opening turns the lug plate until the lugs line up with the slots, then lifts. The outer skirt is sectioned and stays facing the cut so the clutch stays visible.',
        '<b>Making it.</b> Lugs draw on the parting line. This coupon shows the faces; it does not predict the slip torque.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 seated; 1 lifted off', min: 0, max: 1, step: .01, note: 'Turn 90° (silent drive), then lift. Tightening click is not on this stroke.', affects: 'all' },
      { key: 'alpha', label: 'Ramp α (tightening slip)', min: 20, max: 70, step: 1, unit: '°', note: 'Shallow = clicks on tighten. Raise it toward β and the clutch may stop being one-way.', affects: 'all' },
      { key: 'beta', label: 'Drive β (opening)', min: 50, max: 88, step: 1, unit: '°', note: 'Steep = silent drive on open. Too shallow and it can slip open.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .45, step: .05, unit: ' mm', note: 'Lug-to-roof stack, pawl-to-tooth, skirt-to-neck.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 320 250',
    readouts: (p, d) => [
      ['Click vs overlap', 'opening: no click — by design; overlapAt ' + d.overlapAt.toFixed(2) + ', clickAt null', 'ok'],
      ['Direction', d.bothWays ? 'α too close to β — may click or slip BOTH ways' : d.slipOpen ? 'β too shallow — may slip open' : 'CLICKS ONE WAY ONLY — α ' + p.alpha + '° ramp slips on tighten; β ' + p.beta + '° drives on open', d.bothWays || d.slipOpen ? 'warn' : 'ok'],
      ['Opening', p.s === 0 ? 'SEATED / silent' : p.s < d.overlapAt ? 'turning, still under the roofs' : d.lift > 0 ? 'lifting through the slots' : 'lugs in the slots, silent', 'ok'],
      ['Lug / roof gap after lift', d.released.toFixed(2) + ' mm', p.s === 1 && d.released <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Pawl on the tooth', 'rides the tip at r ' + d.tipR.toFixed(2) + ' mm, bearing ' + (d.tipAng / rad).toFixed(1) + '°', 'ok'],
      ['Load / land', '+Z · lug top → roof underside; ratchet is a fuse, not the hold', 'ok']],
    works: { touch: [['bayonet', 'filler'], ['clutch', 'ratchet']],
      moves: ['outer cap', 'clutch', 'ratchet'], stays: ['filler'] },
    parts: [
      { n: 1, name: 'Filler neck, sectioned', tok: '--p3' },
      { n: 2, name: 'Outer cap, sectioned', tok: '--p4' },
      { n: 3, name: 'Clutch pawl', tok: '--p5' },
      { n: 4, name: 'Inner lug plate and ratchet teeth', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 7, 12], span: 64, theta: -1.3, phi: .9 }
  });
})();
