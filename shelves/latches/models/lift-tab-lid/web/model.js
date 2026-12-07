// L4-23 — lift-tab food-box lid. Coupon, not a measured tub.
// Load +Z on the lid; bead lower face bears on the lip's upper face.
// Click: hook rebound (L5-15) — lip passing the bead crest. clickAt = overlapAt.
// Tab-end lip is rotated about its root at the lid front; a real lid peels as a
// progressing unhook, and the angle here is the chord. After the lip is clear the
// lid tilts about the back rim so the peel starts at the tab and does not lift straight up.
// Defaults: clr .20; capture 2.20 mm; overlapAt ≈ .32; clickAt = overlapAt; MA ≈ 6×.
// Teaching pose: +Y half cut away. The tab arm versus the lip is the point of the row.
// Mould: Mw, or Mr at the rim (L7-05); PL at the mouth, off the bead land. Force unknown.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: 0.20, L: 40, W: 24, H: 20, wall: 2.4, floor: 2.4, lidT: 2.4,
    bead: 2.4, skirt: 2.4, tab: 14, tabW: 10, peelEnd: 0.40, phiMax: 32, openMax: 55 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  const about = (g, x, z, a) => g.translate(-x, 0, -z).rotateY(-a).translate(x, 0, z);
  const rot2 = ([x, z], cx, cz, a) => [cx + (x - cx) * Math.cos(a) - (z - cz) * Math.sin(a),
    cz + (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  function derive(p) {
    const c = Math.max(0.05, p.clr), capture = p.bead - c;
    const zLid = p.H + c, zTop = zLid + p.lidT, hx = p.wall, hz = zTop;
    const x0 = p.L + c, x1 = p.L + p.bead + c, x2 = x1 + p.skirt;
    const zB = p.H - p.bead - c, zBot = zB - p.bead;
    const phi = p.phiMax * rad * (p.s <= p.peelEnd ? clamp(p.s / p.peelEnd) : 1);
    const theta = p.openMax * rad * clamp((p.s - p.peelEnd) / (1 - p.peelEnd));
    const dz = zTop - zB, R = Math.hypot(dz, p.bead), alpha = Math.atan2(p.bead, dz);
    const clearAngle = capture > 0 ? alpha - Math.asin(Math.min(1, c / R)) : 0;
    const stuck = clearAngle > p.phiMax * rad;
    const overlapAt = stuck ? 1 : p.peelEnd * clearAngle / (p.phiMax * rad), clickAt = overlapAt;
    const cornerX = x1 - p.bead * Math.cos(phi) + dz * Math.sin(phi);
    const tabArm = p.skirt + p.tab, lipArm = Math.hypot(x1 - x0, zTop - zB);
    return { c, capture, zLid, zTop, hx, hz, x0, x1, x2, zB, zBot, phi, theta, overlapAt, clickAt, stuck,
      remaining: p.L + p.bead - cornerX, clearDeg: clearAngle / rad, falseClick: capture <= 0,
      tabArm, lipArm, ma: lipArm > 0.05 ? tabArm / lipArm : 0, tabTip: x2 + p.tab };
  }
  const lipPts = d => [[d.x2, d.zTop], [d.x2, d.zBot], [d.x0, d.zBot], [d.x0, d.zB], [d.x1, d.zB], [d.x1, d.zTop]];
  const beadPts = p => [[p.L, p.H - p.bead], [p.L, p.H], [p.L + p.bead, p.H - p.bead * 0.3], [p.L + p.bead * 0.45, p.H - p.bead]];
  function pieces(p, d) {
    const t = p.wall, y = -p.W / 2, w = p.W / 2;
    const body = [
      A.cube(p.L, w, p.floor, 0, y, 0),
      A.cube(t, w, p.H - p.floor, 0, y, p.floor),
      A.cube(p.L - 2 * t, t, p.H - p.floor, t, y, p.floor),
      A.cube(t, w, p.H - p.floor, p.L - t, y, p.floor)];
    const Hinge = g => about(g, d.hx, d.hz, d.theta);
    const Pry = g => about(g, d.x1, d.zTop, d.phi);
    const lid = [Hinge(A.cube(d.x1 - d.hx, w, p.lidT, d.hx, y, d.zLid))];
    const tab = [Hinge(Pry(A.cube(p.tab, p.tabW, p.lidT, d.x2, -p.tabW, d.zLid)))];
    const catchG = [Hinge(Pry(xz(lipPts(d), w, y)))];
    return [
      { part: 1, tag: 'sectioned box body / cavity', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'lid and lift tab / actuator', geos: lid.concat(tab), at: [0, 0, 0],
        explode: [[0, 0, p.H + 10], [p.L / 2, 0, 0]], jump: true },
      { part: 3, tag: 'lid lip / catch', geos: catchG, at: [0, 0, 0],
        explode: [[0, 0, 8], [p.L / 2 + p.tab, 0, 0]], jump: true },
      { part: 4, tag: 'keeper rim bead', geos: [xz(beadPts(p), w, y)], at: [0, 0, 0],
        explode: [p.bead + 10, 0, 0], stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 2.6, X = x => 18 + x * k, Z = z => 188 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const H = q => rot2(q, d.hx, d.hz, d.theta), S = q => H(rot2(q, d.x1, d.zTop, d.phi));
    const state = p.s === 0 ? 'HELD · lip under the bead' : Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — lip over the crest'
      : d.remaining > 0 ? 'prying at the tab · ' + d.remaining.toFixed(2) + ' mm still under'
      : p.s === 1 ? 'RELEASED · peeled from the tab' : 'clear · lid tilting about the back';
    svg.setAttribute('viewBox', '0 0 340 210');
    svg.innerHTML = `${poly(rect(0, 0, p.L, p.floor), '--p3')}${poly(rect(0, p.floor, p.wall, p.H - p.floor), '--p3')}
      ${poly(rect(p.L - p.wall, p.floor, p.wall, p.H - p.floor), '--p3')}${poly(beadPts(p), '--p6')}
      ${poly(rect(d.hx, d.zLid, d.x1 - d.hx, p.lidT).map(H), '--p4')}
      ${poly(rect(d.x2, d.zLid, p.tab, p.lidT).map(S), '--p4')}${poly(lipPts(d).map(S), '--p5')}
      <path d="M${X(p.L + 12)} ${Z(p.H + 8)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section · load +Z · tab pries the lip over the bead, then the lid tilts about the back</text>
      <text x="8" y="202" font-size="9" fill="var(--ink)">${state} · MA ${d.ma.toFixed(1)}× · tab ${d.tabArm.toFixed(1)} / lip ${d.lipArm.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Lift-tab lid', eyebrow: 'design-library / latches / lift-tab-lid',
    blurb: 'A box rim bead and a lid lip, plus a lift tab that is the long arm of the pry. Stroke peels from the tab end, then tilts the lid about the back.',
    meta: [['Row', 'L4-23'], ['Exemplar', 'food-storage box lid'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z. The lip\'s upper face bears on the bead\'s lower face. The tab holds nothing; it is the lever.',
      '<b>Stroke.</b> 0 to 0.4 the tab-end lip rotates about its root at the lid front until the hook is past the bead — a rigid stand-in for a peeling skirt; a real lid curves, and the angle here is the chord. After that the lid tilts about the back rim so the front rises first. The lip stays at the clear chord so the tilt does not re-hook; a real lip rebounds.',
      '<b>Mechanical advantage.</b> The readout is tab arm over lip arm about that front root. Shorten the tab on the slider and the pry stops being a pry.',
      '<b>Click.</b> The lip passing the bead crest. Overlap and click coincide in this rigid approximation. Force unmeasured.',
      '<b>Teaching pose.</b> The near half is cut away; the cut face is the section — bead under the lip at the tab end, cavity behind. Print the cut face on the bed.',
      '<b>Mould / colour.</b> The lip is an annular undercut: side action N only if hot stripping is qualified; otherwise split. Part at the mouth, off the land. Body --p3 Overture red PETG; lid and tab --p4 Overture white PETG; lip --p5 Overture green PETG; bead --p6 Overture black PETG. A printed coupon is geometry; production lids of this family are usually PE or PP.'
    ],
    public: {
      title: 'Lift-tab lid', eyebrow: 'Moraine Works / latches / lift tab lid',
      blurb: 'A lid that peels off a box from a tab. The tab is a long lever; the lip is the short one.',
      meta: [['Catch', 'lid lip over a rim bead'], ['Release', 'peel from the tab'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A food-box lid that stays shut on a rim bead until you lift a tab and peel it off.',
        '<b>How it releases.</b> Stroke first pries the lip over the bead at the tab end, then tilts the lid about the back so the peel starts at the tab and progresses. The lip swing is drawn as a rigid rotation about its root; a real lid peels.',
        '<b>Mechanical advantage.</b> The tab arm over the lip arm is the point of the drawing. If that ratio collapses, the tab is no longer a lever.',
        '<b>The click.</b> The lip passing the bead crest. This drawing does not assign a force.',
        '<b>What you are looking at.</b> The near half of the box is cut away. You should see the bead, the lip hooked under it, and the tab sticking out past the lip.',
        '<b>Making it.</b> The lip is an annular undercut. Side action is not required only if hot stripping is qualified; otherwise the tool splits. A printed coupon checks the overlap, not the peel of a moulded skirt.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Pry the lip over the bead at the tab, then tilt the lid about the back.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Seat under the bead and the skirt gap. Capture is bead minus this.', affects: 'all' },
      { key: 'tab', label: 'Tab length', min: 4, max: 22, step: 0.5, unit: ' mm', note: 'Long arm of the pry. The ratio against the lip is the teaching number.', affects: 'all' },
      { key: 'phiMax', label: 'Lip flex at peel', min: 12, max: 45, step: 1, unit: '°', note: 'How far the tab-end lip is swung. If the hook needs more than this, the lid never peels.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 210',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated capture', d.capture.toFixed(2) + ' mm (bead − clr)', d.capture <= 0 ? 'warn' : 'ok'],
      ['Mechanical advantage', 'tab ' + d.tabArm.toFixed(1) + ' mm / lip ' + d.lipArm.toFixed(1) + ' mm = ' + d.ma.toFixed(1) + '×', d.ma < 2 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — no seated capture' : d.stuck ? 'NEVER CLEARS at this flex' : 'release: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Lip vs bead', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — crest' : d.remaining > 0 ? 'under bead · ' + d.remaining.toFixed(2) + ' mm to clear' : p.s === 1 ? 'RELEASED' : 'clear · lid tilting', d.falseClick ? 'warn' : 'ok'],
      ['Skirt swing', (d.phi / rad).toFixed(0) + '° now · clears at ' + d.clearDeg.toFixed(1) + '° of ' + p.phiMax + '°', d.stuck ? 'warn' : 'ok'],
      ['Load / land', '+Z on the lid · lip upper face → bead lower face', 'ok']
    ],
    works: { touch: [['lid lip', 'keeper']], moves: ['lid and', 'lid lip'], stays: ['sectioned', 'keeper'] },
    parts: [
      { n: 1, name: 'Box body — sectioned cavity', tok: '--p3' },
      { n: 2, name: 'Lid and lift tab', tok: '--p4' },
      { n: 3, name: 'Lip on the lid — catch', tok: '--p5' },
      { n: 4, name: 'Rim bead — keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [24, -2, 14], span: 58, theta: 1.25, phi: 1.15 }
  });
})();
