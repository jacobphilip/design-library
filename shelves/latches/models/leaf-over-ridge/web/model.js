// L5-05 — leaf over a ridge; rotary speed-dial / oven-knob detent. Coupon, not a teardown.
// The RING carries discrete cam ridges on a circular OD; a FLAT leaf pad rides them.
// Distinct from L5-07 star-wheel-click: there the wheel IS the lobes and the leaf is a
// straight V-nose; here the ring stays round and the ridges sit on it.
// Load: leaf preload pushes the pad into a valley; turning the knob drives the pad up a
// ridge flank. Light torsion against vibration; force unknown.
// Click: cam-drop, pad falling off the crest into the next valley. clickAt 1.00; overlapAt
// = crest trailing edge (~0.70 at N=6). Warn if the pad cannot seat or the leaf jams.
// Flexure: leaf rotated about its clamp; a real leaf curves, this angle is the chord.
// Pad stays clr off the ring by bisection. Roof-free plate. Mould: ridge-ring open-shut,
// ridges on the PL, side action N. Leaf is a bought stamped strip. clr .20.
// Choice: 3 mm margin around post/clamp joined by a trimmed plate; close, near-plan view.
(function () {
  const A = Atlas, PI = Math.PI, TAU = 2 * PI, rad = PI / 180;
  const P = { s: 0, clr: .2, N: 6, rRing: 18, ridgeH: 3.5, ridgeBase: 7, crestW: 3.2, wheelT: 6, wheelZ: 5,
    knobR: 10, knobH: 6, axleR: 3.2, axleH: 18, plateT: 3.2, plateMargin: 3, leafT: 2.4, leafW: 8, leafZ: 4,
    padT: 5, padW: 4, rootY: -32, anchorL: 10, anchorW: 6, anchorH: 10, screwR: 1.6, headR: 2.6, headT: 2.2, swingMax: 28 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function ridgePts(p) {
    const pts = [], pitch = TAU / p.N, n = 4;
    for (let k = 0; k < p.N; k++) {
      const a0 = k * pitch, crest = a0 + pitch / 2, a1 = a0 + pitch;
      const b = Math.atan((p.ridgeBase / 2) / p.rRing), cAng = Math.atan((p.crestW / 2) / (p.rRing + p.ridgeH));
      for (let i = 0; i < n; i++) { const a = a0 + (crest - b - a0) * i / n; pts.push([p.rRing * Math.cos(a), p.rRing * Math.sin(a)]); }
      pts.push([(p.rRing + p.ridgeH) * Math.cos(crest - cAng), (p.rRing + p.ridgeH) * Math.sin(crest - cAng)],
        [(p.rRing + p.ridgeH) * Math.cos(crest + cAng), (p.rRing + p.ridgeH) * Math.sin(crest + cAng)]);
      for (let i = 0; i < n; i++) { const a = crest + b + (a1 - crest - b) * i / n; pts.push([p.rRing * Math.cos(a), p.rRing * Math.sin(a)]); }
    }
    return pts;
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), pitch = TAU / p.N, phi = pitch * clamp(p.s), pts = ridgePts(p);
    const bAng = Math.atan((p.ridgeBase / 2) / p.rRing);
    const rAt = t => { const d = [Math.cos(t), Math.sin(t)], n = pts.length; let best = Infinity;
      for (let i = 0; i < n; i++) { const P1 = pts[i], P2 = pts[(i + 1) % n], e = [P2[0] - P1[0], P2[1] - P1[1]];
        const den = e[0] * d[1] - e[1] * d[0]; if (Math.abs(den) < 1e-9) continue;
        const u = (d[0] * P1[1] - d[1] * P1[0]) / den; if (u < -1e-9 || u > 1 + 1e-9) continue;
        const r = (P1[0] + u * e[0]) * d[0] + (P1[1] + u * e[1]) * d[1]; if (r > 0 && r < best) best = r; }
      return best; };
    const padIn = p.rRing + c + .15, xLeaf = padIn + p.padT + p.leafT / 2, root = [xLeaf, p.rootY], apex0 = [padIn, 0];
    const apexAt = a => { const v = rot([apex0[0] - root[0], apex0[1] - root[1]], -a); return [root[0] + v[0], root[1] + v[1]]; };
    const gap = a => { const q = apexAt(a); return Math.hypot(q[0], q[1]) - rAt(Math.atan2(q[1], q[0]) - phi) - c; };
    let lo = 0, hi = p.swingMax * rad, stuck = gap(hi) < 0;
    for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (gap(m) < 0) lo = m; else hi = m; }
    const swing = stuck ? hi : (lo + hi) / 2, apex = apexAt(swing);
    const valleyW = (pitch - 2 * bAng) * p.rRing, fits = p.padW < valleyW - 1;
    const crestFrom = (pitch / 2 - bAng) / pitch, crestTo = (pitch / 2 + bAng) / pitch;
    const postEdge = p.axleR + p.plateMargin, anchorX = xLeaf + p.leafT / 2 + c;
    const clampLeft = anchorX - p.plateMargin, clampRight = anchorX + p.anchorW + p.plateMargin;
    const clampBottom = p.rootY - p.anchorL / 2 - p.plateMargin, clampTop = p.rootY + p.anchorL / 2 + p.plateMargin;
    const framePts = [[-postEdge, postEdge], [-postEdge, -postEdge], [clampLeft, clampBottom],
      [clampRight, clampBottom], [clampRight, clampTop], [postEdge, postEdge]];
    return { c, pitch, phi, pts, rAt, root, apex, swing, stuck, padIn, xLeaf, fits, valleyW, crestFrom, crestTo,
      overlapAt: crestTo, clickAt: 1, lift: Math.hypot(apex[0], apex[1]) - padIn, bAng, framePts };
  }
  function pieces(p, d) {
    const sw = d.swing, rt = d.root, swingG = g => g.translate(-rt[0], -rt[1], 0).rotateZ(-sw).translate(rt[0], rt[1], 0);
    const shape = A.poly(d.pts); shape.holes.push(A.circ(p.axleR + d.c));
    const ring = [A.extrude(shape, p.wheelT, p.wheelZ).rotateZ(d.phi)];
    const knobS = A.disc(p.knobR); knobS.holes.push(A.circ(p.axleR + d.c));
    const knob = [A.extrude(knobS, p.knobH, p.wheelZ + p.wheelT + d.c),
      A.cube(p.rRing - 4 - (p.axleR + d.c), 2.4, 2.4, p.axleR + d.c, -1.2, p.wheelZ + p.wheelT + d.c + p.knobH)].map(g => g.rotateZ(d.phi));
    const anchorX = d.xLeaf + p.leafT / 2 + d.c;
    const yzHole = A.poly([[p.rootY - p.anchorL / 2, p.plateT], [p.rootY + p.anchorL / 2, p.plateT],
      [p.rootY + p.anchorL / 2, p.plateT + p.anchorH], [p.rootY - p.anchorL / 2, p.plateT + p.anchorH]]);
    yzHole.holes.push(A.circ(p.screwR + d.c, p.rootY, p.leafZ + p.leafW / 2));
    const anchor = A.extrude(yzHole, p.anchorW).rotateX(PI / 2).rotateZ(PI / 2).translate(anchorX, 0, 0);
    const frame = [A.extrude(A.poly(d.framePts), p.plateT),
      A.cyl(p.axleR, p.axleR, p.axleH, 0, 0, p.plateT), anchor];
    const leafS = A.poly([[p.rootY - p.anchorL / 2, p.leafZ], [p.leafT, p.leafZ], [p.leafT, p.leafZ + p.leafW], [p.rootY - p.anchorL / 2, p.leafZ + p.leafW]]);
    leafS.holes.push(A.circ(p.screwR + d.c, p.rootY, p.leafZ + p.leafW / 2));
    const leaf = [swingG(A.extrude(leafS, p.leafT).rotateX(PI / 2).rotateZ(PI / 2).translate(d.xLeaf - p.leafT / 2, 0, 0))];
    const pad = [swingG(A.cube(p.padT, p.padW, p.wheelT, d.padIn, -p.padW / 2, p.wheelZ))];
    const zs = p.leafZ + p.leafW / 2;
    const screw = [A.cyl(p.screwR, p.screwR, p.leafT + d.c + p.anchorW + 1, 0, 0, 0).rotateY(PI / 2).translate(d.xLeaf - p.leafT / 2, p.rootY, zs),
      A.cyl(p.headR, p.headR, p.headT, 0, 0, 0).rotateY(-PI / 2).translate(d.xLeaf - p.leafT / 2, p.rootY, zs)];
    return [
      { part: 1, tag: 'frame plate, axle post, leaf clamp', geos: frame, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'knob / dial with pointer', geos: knob, at: [0, 0, 0], explode: [0, 0, p.axleH + 20] },
      { part: 3, tag: 'contact pad on the leaf', geos: pad, at: [0, 0, 0], explode: [[0, 0, p.leafW + 8], [p.rRing + 14, 0, 0]] },
      { part: 4, tag: 'ridged ring, cam ridges on a circular OD', geos: ring, at: [0, 0, 0], stage: 1, explode: [0, 0, p.axleH + 4] },
      { part: 5, tag: 'click leaf spring, clamped at the root', geos: leaf, at: [0, 0, 0], stage: 1, explode: [[0, 0, p.leafW + 10], [p.rRing + 6, 0, 0]] },
      { part: 6, tag: 'clamp screw', geos: screw, at: [0, 0, 0], explode: [[-(p.anchorW + p.leafT + 4), 0, 0], [-(p.rRing - 4), 0, p.leafW + 4]] }];
  }
  function elevation(svg, p, d) {
    const k = 4.2, X = x => 106 + x * k, Y = y => 110 - y * k, pts = q => q.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    const turned = d.pts.map(q => rot(q, d.phi)), sw = d.swing, rt = d.root, S = q => { const v = rot([q[0] - rt[0], q[1] - rt[1]], -sw); return [rt[0] + v[0], rt[1] + v[1]]; };
    const xl = d.xLeaf, pad = [[d.padIn, -p.padW / 2], [d.padIn + p.padT, -p.padW / 2], [d.padIn + p.padT, p.padW / 2], [d.padIn, p.padW / 2]].map(S);
    const leaf = [[xl - p.leafT / 2, p.rootY - p.anchorL / 2], [xl + p.leafT / 2, p.rootY - p.anchorL / 2], [xl + p.leafT / 2, p.leafT], [xl - p.leafT / 2, p.leafT]].map(S);
    const state = d.stuck ? 'JAMMED' : p.s < d.crestFrom ? 'riding the flank — held' : p.s < d.crestTo ? 'on the crest' : p.s < .99 ? 'past the crest — falling in' : 'CLICK — pad in the next valley';
    svg.innerHTML = `<polygon points="${pts(d.framePts)}" fill="var(--p3)" opacity=".35"/>
      <polygon points="${pts(turned)}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".5"/><circle cx="${X(0)}" cy="${Y(0)}" r="${p.knobR * k}" fill="var(--p4)" opacity=".85"/>
      <polygon points="${pts(leaf)}" fill="var(--p1)"/><polygon points="${pts(pad)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".5"/>
      <circle cx="${X(xl)}" cy="${Y(p.rootY)}" r="${p.headR * k}" fill="var(--p7)"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">PLAN · RING turns CCW one ridge per stroke · leaf pad rides the circular OD, drops off a ridge</text>
      <text x="6" y="294" font-size="9" fill="var(--ink)">${state} · leaf lifted ${d.lift.toFixed(2)} mm · ${p.N} clicks per turn</text>`;
  }
  Atlas.run({
    title: 'Leaf over a ridge', eyebrow: 'design-library / latches / leaf-over-ridge',
    blurb: 'A circular ring carries discrete cam ridges; a flat leaf pad rides the valleys and drops off each crest — the oven-knob / speed-dial click. Not a star wheel: the ring stays round.',
    meta: [['Row', 'L5-05'], ['Exemplar', 'rotary speed dial / oven knob'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> A detent, not a latch. The leaf preload pushes a flat pad into a valley on a circular ring; turning the knob lifts the pad up a ridge and it falls into the next valley. Each fall is one click and one position.',
      '<b>Not L5-07.</b> On a star wheel the lobes ARE the wheel and the leaf is a V-nose. Here the ring stays round and the ridges sit on its OD; the leaf is a flat pad that rides them.',
      '<b>Stroke.</b> One ridge pitch. The detent is lost at the crest trailing edge; the click is the landing at stroke 1, so it cannot sound early. Force is unknown.',
      '<b>Approximation.</b> The leaf is rotated rigidly about its clamp; a real leaf curves and the angle here is the chord. Swing is solved so the pad stays the clearance off the ring.',
      '<b>Print.</b> Plate flat, ring flat, knob flat; the leaf on its side face. Frame --p3 Overture red PETG, knob --p4 Overture white PETG, pad --p5 Overture green PETG, ridged ring --p6 Overture black PETG, leaf --p1 Anycubic grey PETG stand-in for a spring-steel strip, screw --p7 Anycubic clear PETG.',
      '<b>Mould.</b> Ridge-ring open-shut with the ridges on the parting line, side action N. The leaf is a bought stamped strip.'],
    public: { title: 'Leaf over a ridge', eyebrow: 'Moraine Works / latches / leaf over a ridge',
      blurb: 'A circular ring with cam ridges and a flat leaf: one click per position.',
      meta: [['Mechanism', 'leaf detent over ridges on a ring'], ['Parts', 'frame, knob, pad, ring, leaf, screw'], ['Force', 'unmeasured']],
      how: ['<b>What it does.</b> The leaf pad sits in a valley on a circular ring. Turning the knob lifts it over a ridge and drops it into the next valley. Each drop is a click.',
        '<b>Not a star wheel.</b> The ring stays round; the ridges are added on its outer face. A star wheel is lobed all the way in.',
        '<b>Timing.</b> The knob is unheld from the crest trailing edge; the click is the landing a moment later, so it never sounds early.',
        '<b>Wear.</b> A pad wider than the valley never seats and the click goes dull. A ridge taller than the leaf can swing jams the knob.',
        '<b>Making.</b> The ring moulds open-shut; the leaf is a stamped strip. Force is unmeasured.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Turn the knob one ridge. Watch the pad ride up, sit on the crest, and drop.', affects: 'all' },
      { key: 'N', label: 'Ridges', min: 4, max: 12, step: 1, note: 'Clicks per turn. More ridges means narrower valleys for the same pad.', affects: 'all' },
      { key: 'ridgeH', label: 'Ridge height', min: 2, max: 6, step: .25, unit: ' mm', note: 'How far the pad must lift. Too tall and the leaf cannot swing over it.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .5, step: .05, unit: ' mm', note: 'Pad-to-ring and hole fits.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 300 300',
    readouts: (p, d) => [
      ['Clicks per turn', `${p.N}`, 'ok'],
      ['Pad', d.stuck ? 'JAMMED — leaf cannot swing over the ridge' : p.s < d.crestFrom ? 'riding the flank' : p.s < d.crestTo ? 'on the crest' : p.s < .99 ? 'falling into the next valley' : 'CLICK — seated', d.stuck ? 'warn' : 'ok'],
      ['Click vs overlap', `detent lost at ${d.overlapAt.toFixed(2)}, click at 1.00`, 'ok'],
      ['Pad fits the valley', d.fits ? `pad ${p.padW.toFixed(1)} mm in a ${d.valleyW.toFixed(1)} mm valley` : `NO SEAT — pad ${p.padW.toFixed(1)} mm wider than the ${d.valleyW.toFixed(1)} mm valley`, d.fits ? 'ok' : 'warn'],
      ['Leaf lift now', `${d.lift.toFixed(2)} mm · swing ${(d.swing / rad).toFixed(1)}°`, 'ok'],
      ['Ridge height', `${p.ridgeH.toFixed(1)} mm on a Ø${(2 * p.rRing).toFixed(0)} mm ring`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['contact pad', 'ridged ring']], moves: ['knob / dial', 'ridged ring'], stays: ['frame plate', 'clamp screw'] },
    parts: [{ n: 1, name: 'Frame plate with axle post and clamp', tok: '--p3' }, { n: 2, name: 'Knob / dial', tok: '--p4' },
      { n: 3, name: 'Contact pad on the leaf', tok: '--p5' }, { n: 4, name: 'Ridged ring', tok: '--p6' },
      { n: 5, name: 'Click leaf spring', tok: '--p1' }, { n: 6, name: 'Clamp screw', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [7, -9, 7], span: 49, theta: -PI / 2, phi: 0.30 }
  });
})();
