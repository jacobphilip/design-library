// L5-07 — star wheel + click spring, the kitchen-timer / mouse-wheel detent. A lobed wheel on
// an axle post and a leaf spring clamped to the frame whose riveted V-nose rides the lobes:
// one countable click per lobe. No load is held — this is a detent, the shelf's L5 control case.
// Load: the leaf's preload pushes the nose radially into a valley; turning the wheel drives the
// nose up a lobe flank, the reaction being the leaf's bending at its clamped root.
// Stroke: the wheel and knob turn one lobe pitch (360/N). The nose rides the flank, sits on the
// crest flat, then drops into the next valley. overlapAt = the crest's trailing edge (detent
// lost, nothing holds the wheel back); clickAt = 1.00, the nose landing in the next valley — the
// impact is the sound, so it is always after overlap. Warn when the nose is wider than the valley
// (it rides the flanks and never seats — the click dulls) or the leaf swing cannot clear the crest.
// The leaf is a flexure: the whole leaf is rotated rigidly about its clamp; a real leaf curves and
// the angle here is the chord. The nose stays on the profile by solving the swing angle so the
// V apex sits `clr` off the wheel along the ray through it (bisection). Roof-free by nature — a
// plate with posts — so the default view needs no section. Moulding: wheel and frame open-shut,
// PL on the plate's flat faces; the leaf is a stamped strip; no side action.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: .2, N: 8, rIn: 12, rOut: 16, crestW: 6, wheelT: 5, wheelZ: 5, knobR: 9, knobH: 6, axleR: 3, axleH: 17,
    plateT: 3, leafT: 2, leafW: 8, leafZ: 4, noseHalf: 30, rootY: -30, anchorL: 10, anchorW: 6, anchorH: 10,
    screwR: 1.5, headR: 2.5, headT: 2, swingMax: 25 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // star polygon: valley at 0°, crest flat centred at half a pitch, straight flanks between
  const star = p => { const pts = [], pitch = 2 * PI / p.N, w = p.crestW / 2 * rad;   // half crest width, radians
    for (let k = 0; k < p.N; k++) { const a = k * pitch, c0 = a + pitch / 2 - w, c1 = a + pitch / 2 + w;
      pts.push([p.rIn * Math.cos(a), p.rIn * Math.sin(a)], [p.rOut * Math.cos(c0), p.rOut * Math.sin(c0)], [p.rOut * Math.cos(c1), p.rOut * Math.sin(c1)]); }
    return pts; };
  function derive(p) {
    const c = Math.max(.05, p.clr), pitch = 2 * PI / p.N, w = p.crestW / 2, phi = pitch * clamp(p.s);
    const pts = star(p);
    // radius of the star along the ray at angle t (star-shaped about the centre: exactly one edge crosses each ray)
    const rAt = t => { const d = [Math.cos(t), Math.sin(t)], n = pts.length; let best = Infinity;
      for (let i = 0; i < n; i++) { const P1 = pts[i], P2 = pts[(i + 1) % n], e = [P2[0] - P1[0], P2[1] - P1[1]];
        const den = e[0] * d[1] - e[1] * d[0]; if (Math.abs(den) < 1e-9) continue;
        const u = (d[0] * P1[1] - d[1] * P1[0]) / den; if (u < -1e-9 || u > 1 + 1e-9) continue;
        const r = (P1[0] + u * e[0]) * d[0] + (P1[1] + u * e[1]) * d[1]; if (r > 0 && r < best) best = r; }
      return best; };
    // the leaf swings about its clamp; the nose apex must sit c off the (turned) star along its own ray
    const xLeaf = p.rOut + c + 1 + p.leafT / 2, noseH = xLeaf - p.leafT / 2 - (p.rIn + c), root = [xLeaf, p.rootY], apex0 = [p.rIn + c, 0];   // leaf 1 mm outside the crests
    const apexAt = a => { const v = rot([apex0[0] - root[0], apex0[1] - root[1]], -a); return [root[0] + v[0], root[1] + v[1]]; };   // +swing = leaf lifts outward (CW about the clamp)
    const gap = a => { const q = apexAt(a); return Math.hypot(q[0], q[1]) - rAt(Math.atan2(q[1], q[0]) - phi) - c; };
    let lo = 0, hi = p.swingMax * rad, stuck = gap(hi) < 0;
    for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (gap(m) < 0) lo = m; else hi = m; }
    const swing = stuck ? hi : (lo + hi) / 2, apex = apexAt(swing);
    const crestFrom = (pitch / 2 - w * rad) / pitch, crestTo = (pitch / 2 + w * rad) / pitch;   // stroke fractions of the crest flat
    // does the V fit the valley? valley half-angle from the radial, measured at the valley vertex
    const fl = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], valleyHalf = Math.atan2(Math.abs(fl[1]), fl[0]) / rad;
    const fits = p.noseHalf < valleyHalf - 1;
    return { c, pitch, phi, pts, rAt, root, apex, swing, stuck, overlapAt: crestTo, clickAt: 1, crestFrom, crestTo, valleyHalf, fits,
      lift: Math.hypot(apex[0], apex[1]) - (p.rIn + c), xLeaf, noseH };
  }
  function pieces(p, d) {
    const c = d.c, sw = d.swing, rt = d.root;
    const swingG = g => g.translate(-rt[0], -rt[1], 0).rotateZ(-sw).translate(rt[0], rt[1], 0);
    const shape = A.poly(d.pts); shape.holes.push(A.circ(p.axleR + c));
    const wheel = [A.extrude(shape, p.wheelT, p.wheelZ).rotateZ(d.phi)];
    const knobS = A.disc(p.knobR); knobS.holes.push(A.circ(p.axleR + c));
    const knob = [A.extrude(knobS, p.knobH, p.wheelZ + p.wheelT + c), A.cube(p.rIn - 1 - (p.axleR + c + .5), 2, 2, p.axleR + c + .5, -1, p.wheelZ + p.wheelT + c + p.knobH)].map(g => g.rotateZ(d.phi));
    const anchorX = d.xLeaf + p.leafT / 2 + c;
    const yzHole = A.poly([[p.rootY - p.anchorL / 2, p.plateT], [p.rootY + p.anchorL / 2, p.plateT], [p.rootY + p.anchorL / 2, p.plateT + p.anchorH], [p.rootY - p.anchorL / 2, p.plateT + p.anchorH]]);
    yzHole.holes.push(A.circ(p.screwR + c, p.rootY, p.leafZ + p.leafW / 2));
    const anchor = A.extrude(yzHole, p.anchorW).rotateX(PI / 2).rotateZ(PI / 2).translate(anchorX, 0, 0);   // YZ profile extruded along +X
    const frame = [A.cube(anchorX + p.anchorW + 5 + p.rOut + 8, p.rOut + 6 - (p.rootY - 10), p.plateT, -p.rOut - 8, p.rootY - 10, 0), A.cyl(p.axleR, p.axleR, p.axleH, 0, 0, p.plateT), anchor];
    // the leaf: a YZ profile (length along Y, width along Z) extruded through its thickness along X, so the screw hole runs along X
    const leafS = A.poly([[p.rootY - p.anchorL / 2, p.leafZ], [p.leafT, p.leafZ], [p.leafT, p.leafZ + p.leafW], [p.rootY - p.anchorL / 2, p.leafZ + p.leafW]]);
    leafS.holes.push(A.circ(p.screwR + c, p.rootY, p.leafZ + p.leafW / 2));
    const leaf = [swingG(A.extrude(leafS, p.leafT).rotateX(PI / 2).rotateZ(PI / 2).translate(d.xLeaf - p.leafT / 2, 0, 0))];
    const hn = d.noseH * Math.tan(p.noseHalf * rad);
    const nose = [swingG(A.extrude(A.poly([[p.rIn + c, 0], [d.xLeaf - p.leafT / 2, hn], [d.xLeaf - p.leafT / 2, -hn]]), p.wheelT, p.wheelZ))];
    const zs = p.leafZ + p.leafW / 2, screw = [A.cyl(p.screwR, p.screwR, p.leafT + c + p.anchorW + 1, 0, 0, 0).rotateY(PI / 2).translate(d.xLeaf - p.leafT / 2, p.rootY, zs),
      A.cyl(p.headR, p.headR, p.headT, 0, 0, 0).rotateY(-PI / 2).translate(d.xLeaf - p.leafT / 2, p.rootY, zs)];
    return [
      { part: 1, tag: 'frame plate, axle post, spring anchor block', geos: frame, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'knob / dial with pointer', geos: knob, at: [0, 0, 0], explode: [0, 0, p.axleH + 22] },
      { part: 3, tag: 'click nose — riveted V on the leaf', geos: nose, at: [0, 0, 0], explode: [[0, 0, p.leafW + 8], [p.rOut + 16, 0, 0]] },
      { part: 4, tag: 'star wheel, N lobes', geos: wheel, at: [0, 0, 0], stage: 1, explode: [0, 0, p.axleH + 4] },
      { part: 5, tag: 'click leaf spring, clamped at the anchor', geos: leaf, at: [0, 0, 0], stage: 1, explode: [[0, 0, p.leafW + 10], [p.rOut + 6, 0, 0]] },
      { part: 6, tag: 'clamp screw', geos: screw, at: [0, 0, 0], explode: [[-(p.anchorW + p.leafT + 4), 0, 0], [-(p.rOut - 4), 0, p.leafW + 4]] }];   // out along its axis first, then clear
  }
  function elevation(svg, p, d) {
    const k = 3.4, X = x => 130 + x * k, Y = y => 150 - y * k, pts = q => q.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    const turned = d.pts.map(q => rot(q, d.phi)), sw = d.swing, rt = d.root, S = q => { const v = rot([q[0] - rt[0], q[1] - rt[1]], -sw); return [rt[0] + v[0], rt[1] + v[1]]; };
    const hn = d.noseH * Math.tan(p.noseHalf * rad), xl = d.xLeaf;
    const leaf = [[xl - p.leafT / 2, p.rootY - p.anchorL / 2], [xl + p.leafT / 2, p.rootY - p.anchorL / 2], [xl + p.leafT / 2, p.leafT], [xl - p.leafT / 2, p.leafT]].map(S);
    const nose = [[p.rIn + d.c, 0], [xl - p.leafT / 2, hn], [xl - p.leafT / 2, -hn]].map(S);
    svg.innerHTML = `<rect x="${X(-p.rOut - 8)}" y="${Y(p.rOut + 6)}" width="${(xl + p.leafT / 2 + d.c + p.anchorW + 5 + p.rOut + 8) * k}" height="${(p.rOut + 6 - (p.rootY - 10)) * k}" fill="var(--p3)" opacity=".35"/>
      <polygon points="${pts(turned)}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".5"/><circle cx="${X(0)}" cy="${Y(0)}" r="${p.knobR * k}" fill="var(--p4)" opacity=".85"/>
      <rect x="${X(xl + p.leafT / 2 + d.c)}" y="${Y(p.rootY + p.anchorL / 2)}" width="${p.anchorW * k}" height="${p.anchorL * k}" fill="var(--p3)"/>
      <polygon points="${pts(leaf)}" fill="var(--p1)"/><polygon points="${pts(nose)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".5"/>
      <circle cx="${X(xl)}" cy="${Y(p.rootY)}" r="${p.headR * k}" fill="var(--p7)"/>
      <path d="M${X(-p.rOut - 4)} ${Y(4)} a${(p.rOut + 4) * k} ${(p.rOut + 4) * k} 0 0 1 ${(p.rOut + 4) * k * .5} ${-(p.rOut + 4) * k * .85}" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">PLAN · wheel turns CCW one lobe per stroke · nose rides the flank, drops into the next valley</text>
      <text x="6" y="${Y(p.rootY - 16)}" font-size="9" fill="var(--ink)">${p.s < d.crestFrom ? 'riding up the flank — held back' : p.s < d.crestTo ? 'on the crest' : p.s < .99 ? 'past the crest — falling in' : 'CLICK — nose in the next valley'} · leaf lifted ${d.lift.toFixed(2)} mm · ${p.N} clicks per turn</text>`;
  }
  Atlas.run({
    title: 'Star wheel and click spring', eyebrow: 'design-library / latches / star-wheel-click',
    blurb: 'A lobed wheel and a leaf spring whose V-nose rides the lobes: one countable click per lobe. The kitchen-timer and mouse-wheel detent — the shelf\'s pure detent, holding no load.',
    meta: [['Row', 'L5-07'], ['Exemplar', 'kitchen timer / scroll wheel'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> A detent, not a latch: nothing is held against a load. The leaf\'s preload pushes the nose into a valley; turning the wheel lifts the nose up the flank against the leaf, over the crest flat, and it falls into the next valley. Each fall is one click and one count.',
      '<b>Stroke.</b> One lobe pitch of wheel rotation. Readouts give the stroke at which the nose leaves the crest (the detent is lost — nothing holds the wheel back) and the stroke of the landing, which is the sound. The landing is always after the loss, so this detent cannot click falsely.',
      '<b>Approximation, stated.</b> The leaf is rotated rigidly about its clamp screw; a real leaf curves and the angle here is the chord. The swing angle is solved so the V apex stays the clearance off the wheel along its own ray.',
      '<b>Warnings.</b> Widen the nose past the valley angle and it rides on the flanks instead of seating — that is the "it went quiet" failure of L5: the click dulls before the wheel wears. Raise the crest beyond what the leaf can swing and the wheel jams.',
      '<b>Print.</b> Plate flat, wheel flat, knob flat; the leaf on its side face. Frame --p3 Overture red PETG, knob --p4 Overture white PETG, nose --p5 Overture green PETG, star wheel --p6 Overture black PETG, leaf --p1 Anycubic grey PETG stand-in for a spring-steel strip, screw --p7 Anycubic clear PETG.',
      '<b>Mould.</b> Wheel, knob and frame all open-shut with the parting line on the flat faces; the leaf is a stamped strip with a formed or riveted nose. No side action anywhere.'],
    public: { title: 'Star wheel click', eyebrow: 'Moraine Works / latches / star wheel and click spring',
      blurb: 'A lobed wheel and a leaf spring: one countable click per lobe.',
      meta: [['Mechanism', 'leaf detent over a star wheel'], ['Parts', 'frame, wheel, knob, leaf, nose, screw'], ['Force', 'unmeasured']],
      how: ['<b>What it does.</b> The spring nose sits in a valley between lobes; turning the wheel lifts it over a lobe and drops it into the next valley. Each drop is a click and a count.',
        '<b>Timing.</b> The wheel is unheld from the moment the nose leaves the crest; the click is the landing a moment later, so it never sounds early.',
        '<b>Wear.</b> A nose wider than the valley never seats and the click goes dull — the common way these fail.',
        '<b>Approximation.</b> The leaf is shown swinging rigidly about its clamp; a real leaf bends along its length.',
        '<b>Making.</b> All parts mould open-shut; the leaf is a stamped strip. Force is unmeasured.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Turn the wheel one lobe. Watch the nose ride up, sit on the crest, and drop.', affects: 'all' },
      { key: 'N', label: 'Lobes', min: 4, max: 16, step: 1, note: 'Clicks per turn. More lobes means narrower valleys for the same nose.', affects: 'all' },
      { key: 'noseHalf', label: 'Nose half-angle', min: 15, max: 60, step: 1, unit: '°', note: 'Wider than the valley and the nose rides the flanks — no seat, dull click.', affects: 'all' },
      { key: 'rOut', label: 'Crest radius', min: 13, max: 20, step: .5, unit: ' mm', note: 'Lobe height above the valley (valley radius fixed). Too tall and the leaf cannot swing over it.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .5, step: .05, unit: ' mm', note: 'Nose-to-wheel and hole fits.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 300 300',
    readouts: (p, d) => [
      ['Clicks per turn', `${p.N}`, 'ok'],
      ['Nose', d.stuck ? 'JAMMED — leaf cannot swing over the crest' : p.s < d.crestFrom ? 'riding the flank' : p.s < d.crestTo ? 'on the crest flat' : p.s < .99 ? 'falling into the next valley' : 'CLICK — seated', d.stuck ? 'warn' : 'ok'],
      ['Click vs overlap', `detent lost at ${d.overlapAt.toFixed(2)}, click at 1.00`, 'ok'],
      ['Nose fits the valley', d.fits ? `V ${p.noseHalf}° in a ${d.valleyHalf.toFixed(0)}° valley` : `NO SEAT — V ${p.noseHalf}° wider than the ${d.valleyHalf.toFixed(0)}° valley, rides the flanks`, d.fits ? 'ok' : 'warn'],
      ['Leaf lift now', `${d.lift.toFixed(2)} mm · swing ${(d.swing / rad).toFixed(1)}°`, 'ok'],
      ['Lobe height', `${(p.rOut - p.rIn).toFixed(1)} mm`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['click nose', 'star wheel']], moves: ['knob / dial', 'star wheel'], stays: ['frame plate', 'clamp screw'] },
    parts: [{ n: 1, name: 'Frame plate with axle post and anchor', tok: '--p3' }, { n: 2, name: 'Knob / dial', tok: '--p4' },
      { n: 3, name: 'Click nose (V), riveted to the leaf', tok: '--p5' }, { n: 4, name: 'Star wheel', tok: '--p6' },
      { n: 5, name: 'Click leaf spring', tok: '--p1' }, { n: 6, name: 'Clamp screw', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [4, -8, 6], span: 62, theta: -1.05, phi: 0.85 }
  });
})();
