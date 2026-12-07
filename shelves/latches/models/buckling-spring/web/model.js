// L5-17 — buckling helical spring, IBM Model M exemplar. Built 2026-09-24 to FABLE-BRIEF.
// A slider in a barrel stands a long thin coil spring on a pivoting hammer; the hammer's far end
// sits raised above the membrane. Load: finger −Z on the keycap → slider → spring → hammer → pin.
// Click: SPRING BUCKLING — the column snaps sideways (an instability, source #1 family, not a corner);
// degrades least. Force unknown — not stated. The bought spring is a display stand-in.
// Spring: a helix of short cylinders on a cubic axis from the hammer seat to the slider underside;
// the axis bows sideways (sin², so both ends stay square) by `bow` after the snap. The hammer holds the
// foot at `tilt`, so the spring is slightly pre-bent at rest — that is what fixes the buckle direction.
// Hammer: a rigid rocker on a pin; rotated about the pin — a real pivot, not a stand-in. Its seat pocket
// for the spring foot is omitted. Stroke: slider linear in s; spring buckles at s = snap; the hammer tips
// over the next 0.25 of stroke and lands on the membrane. Defaults: clickAt 0.55, overlapAt N/A
// (a detent; no catch or keeper), contactAt 0.80, clr .20. Barrel, frame, slider and keycap are +Y
// halves (cut at y = 0); the spring, hammer, pin and membrane below the barrel are drawn whole.
// Controls: s, snap, bow motion; travel, tilt dimensions. Mould: barrel draws ±Z in an open-and-shut
// tool, hammer and its boss draw along the pin axis, no side action; PL at the barrel flange.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, coilR: 4, wireR: 1, turns: 6, segs: 14, free: 30, travel: 8, snap: 0.55,
    bow: 3, tilt: 18, hamL: 13.5, hamT: 3, hamY: 10, seat: 8, pinR: 1.5, pz: 8, bossR: 3, stemH: 12,
    capW: 28, capD: 10, capT: 4, wall: 3, baseW: 44, hd: 14, baseT: 2, frameZ: 14, frameT: 2,
    barrelTop: 46, postW: 3, exZ: 24 };
  const seg = 32;
  function halfRing(ro, ri, h, z) {
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; pts.push([ro * Math.cos(a), ro * Math.sin(a)]); }
    if (ri > 0) for (let i = seg; i >= 0; i--) { const a = Math.PI * i / seg; pts.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    return A.extrude(A.poly(pts), h, z);
  }
  function halfPlate(w, d, hole, h, z) {
    const pts = [[w / 2, 0], [w / 2, d], [-w / 2, d], [-w / 2, 0]];
    for (let i = 0; i <= seg; i++) { const a = Math.PI - Math.PI * i / seg; pts.push([hole * Math.cos(a), hole * Math.sin(a)]); }
    return A.extrude(A.poly(pts), h, z);
  }
  function rod(a, b, r) {                                   // a cylinder from point a to point b
    const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...v);
    return A.cyl(r, r, L, 0, 0, 0, 10).rotateY(Math.acos(v[2] / L)).rotateZ(Math.atan2(v[1], v[0])).translate(a[0], a[1], a[2]);
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), phi0 = p.tilt * Math.PI / 180, w = p.hamT / 2 + p.wireR;
    const tipF = Math.min(1, Math.max(0, (p.s - p.snap) / 0.25)), phi = phi0 * (1 - tipF);
    const bow = p.s < p.snap ? 0 : p.bow * Math.min(1, (p.s - p.snap) / 0.15);
    const px = -(p.seat * Math.cos(phi0) - w * Math.sin(phi0));               // pin x: spring foot at x = 0 at rest
    const footOf = f => [px + p.seat * Math.cos(f) - w * Math.sin(f), 0, p.pz + p.seat * Math.sin(f) + w * Math.cos(f)];
    const foot = footOf(phi), nB = [-Math.sin(phi), 0, Math.cos(phi)];
    const stemBot0 = footOf(phi0)[2] + p.free + p.wireR, stemBot = stemBot0 - p.s * p.travel;
    const top = [0, 0, stemBot - p.wireR], bore = p.coilR + p.wireR + p.bow + 1 + c, stemR = bore - c;
    const padTop = p.pz - p.hamT / 2 - 0.05, tipZ = p.pz + p.hamL * Math.sin(phi) - (p.hamT / 2) * Math.cos(phi);
    const tipTop = p.pz + p.hamL * Math.sin(phi) + (p.hamT / 2) * Math.cos(phi);
    const L = Math.hypot(top[0] - foot[0], top[2] - foot[2]), h = L / 3;
    const P1 = [foot[0] + h * nB[0], 0, foot[2] + h * nB[2]], P2 = [top[0], 0, top[2] - h];
    const axis = t => { const u = 1 - t, W = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [0, 1, 2].map(i => W[0] * foot[i] + W[1] * P1[i] + W[2] * P2[i] + W[3] * top[i] - (i === 0 ? bow * Math.sin(Math.PI * t) ** 2 : 0)); };
    const K = p.turns * p.segs, pts = [];
    for (let k = 0; k <= K; k++) {
      const t = k / K, a = axis(t), b = axis(Math.min(1, t + 1e-3)), c0 = axis(Math.max(0, t - 1e-3));
      let n = [b[0] - c0[0], b[1] - c0[1], b[2] - c0[2]]; const nl = Math.hypot(...n); n = n.map(v => v / nl);
      let e1 = [-n[2], 0, n[0]]; const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1);
      const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      const th = 2 * Math.PI * p.turns * t;
      pts.push([0, 1, 2].map(i => a[i] + p.coilR * (Math.cos(th) * e1[i] + Math.sin(th) * e2[i])));
    }
    const inBore = pts.filter(q => q[2] >= p.frameZ).map(q => Math.hypot(q[0], q[1]));
    return { c, phi, phi0, bow, px, foot, top, stemBot, bore, stemR, padTop, tipZ, tipTop, pts,
      clickAt: p.snap, overlapAt: null, contactAt: Math.min(1, p.snap + 0.25), memGap: tipZ - padTop,
      boreMargin: bore - Math.max(...inBore) - p.wireR, capGap: stemBot + p.stemH - p.barrelTop,
      frameGap: p.frameZ - tipTop, padT: padTop - p.baseT };
  }
  function pieces(p, d) {
    const hy = p.hamY / 2, ro = d.bore + p.wall, yB = hy + d.c;
    return [
      { part: 1, tag: 'sectioned barrel / frame / base / pin bracket', at: [0, 0, 0], explode: [0, 0, 0], geos: [
        A.cube(p.baseW, p.hd + hy + 2, p.baseT, -p.baseW / 2, -hy - 2, 0),
        A.cube(p.postW, p.hd, p.frameZ - p.baseT, -ro - 1 - p.postW, 0, p.baseT),
        A.cube(p.postW, p.hd, p.frameZ - p.baseT, ro + 1, 0, p.baseT),
        halfPlate(2 * (ro + 1 + p.postW), p.hd, d.bore, p.frameT, p.frameZ),
        halfRing(ro, d.bore, p.barrelTop - p.frameZ, p.frameZ),
        A.tube(p.bossR + 0.5, p.pinR + d.c, hy + 3 - yB).rotateX(-Math.PI / 2).translate(d.px, yB, p.pz),
        A.cube(2 * (p.bossR + 0.5), hy + 3 - yB, p.pz - p.bossR - 0.5 - p.baseT, d.px - p.bossR - 0.5, yB, p.baseT)] },
      { part: 2, tag: 'slider and keycap', at: [0, 0, 0], explode: [0, 0, p.exZ], geos: [
        halfRing(d.stemR, 0, p.stemH, d.stemBot),
        A.cube(p.capW, p.capD, p.capT, -p.capW / 2, 0, d.stemBot + p.stemH)] },
      { part: 3, tag: 'hammer / rocker', at: [0, 0, 0], explode: [0, -0.4 * p.exZ, 0], geos: [
        A.tube(p.bossR, p.pinR + d.c, p.hamY).rotateX(-Math.PI / 2).translate(d.px, -hy, p.pz),
        A.cube(p.hamL - 2, p.hamY, p.hamT, 2, -hy, -p.hamT / 2).rotateY(-d.phi).translate(d.px, 0, p.pz)] },
      { part: 4, tag: 'membrane contact stack', at: [0, 0, 0], explode: [0, -0.5 * p.exZ, 0], geos: [
        A.cube(p.hamL - 4, p.hamY, d.padT, d.px + 5, -hy, p.baseT)] },
      { part: 5, tag: 'buckling coil spring', at: [0, 0, 0], explode: [0, 0, 0.5 * p.exZ], geos:
        d.pts.slice(1).map((q, i) => rod(d.pts[i], q, p.wireR)) },
      { part: 6, tag: 'hammer pivot pin', at: [0, 0, 0], explode: [0, -p.exZ, 0], geos: [
        A.cyl(p.pinR, p.pinR, 2 * hy + 3, 0, 0, 0).rotateX(-Math.PI / 2).translate(d.px, -hy, p.pz)] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.7, X = x => 160 + x * k, Z = z => 186 - z * k, ro = d.bore + p.wall;
    const rect = (a, b, lo, hi, tok) => `<rect x="${X(a)}" y="${Z(hi)}" width="${(b - a) * k}" height="${(hi - lo) * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    let g = rect(-p.baseW / 2, p.baseW / 2, 0, p.baseT, '--p3');
    for (const sgn of [-1, 1]) {
      const r = (a, b, lo, hi, tok) => rect(sgn < 0 ? -b : a, sgn < 0 ? -a : b, lo, hi, tok);
      g += r(ro + 1, ro + 1 + p.postW, p.baseT, p.frameZ, '--p3') + r(d.bore, ro + 1 + p.postW, p.frameZ, p.frameZ + p.frameT, '--p3');
      g += r(d.bore, ro, p.frameZ, p.barrelTop, '--p3');
    }
    g += rect(d.px + 5, d.px + 1 + p.hamL, p.baseT, d.padTop, '--p6');
    const cs = Math.cos(d.phi), sn = Math.sin(d.phi), H = p.hamT / 2;
    const ham = [[2, -H], [p.hamL, -H], [p.hamL, H], [2, H]].map(([u, w]) => `${X(d.px + u * cs - w * sn)},${Z(p.pz + u * sn + w * cs)}`).join(' ');
    g += `<polygon points="${ham}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`;
    g += `<circle cx="${X(d.px)}" cy="${Z(p.pz)}" r="${p.bossR * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/><circle cx="${X(d.px)}" cy="${Z(p.pz)}" r="${p.pinR * k}" fill="var(--p7)"/>`;
    g += `<polyline points="${d.pts.map(q => `${X(q[0])},${Z(q[2])}`).join(' ')}" fill="none" stroke="var(--p1)" stroke-width="${2 * p.wireR * k}" stroke-linejoin="round"/>`;
    g += rect(-d.stemR, d.stemR, d.stemBot, d.stemBot + p.stemH, '--p4') + rect(-p.capW / 2, p.capW / 2, d.stemBot + p.stemH, d.stemBot + p.stemH + p.capT, '--p4');
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = g + `<path d="M${X(0)} ${Z(d.stemBot + p.stemH + p.capT) - 16} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · finger −Z · keycap → slider → spring → hammer → pin</text>
      <text x="8" y="196" font-size="9" fill="var(--ink)">${d.bow > 0 ? 'BUCKLED · bow ' + d.bow.toFixed(1) + ' mm' : 'STRAIGHT · compressing'} · hammer ${(d.phi * 180 / Math.PI).toFixed(0)}° · membrane gap ${d.memGap.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Buckling helical spring', eyebrow: 'design-library / latches / buckling-spring',
    blurb: 'The IBM Model M key: a long thin coil spring stood on a pivoting hammer. Press it and the spring snaps sideways — the click — and its foot tips the hammer onto the membrane.',
    meta: [['Row', 'L5-17'], ['Exemplar', 'IBM Model M keyboard'], ['Force', 'unknown — not stated']],
    how: [
      '<b>Purpose.</b> A click from a column instability, kept separate from the contact. There is no catch or keeper; the hammer landing on the membrane is contact, not retention.',
      '<b>Assembly.</b> Pin the hammer in its bracket on the base, stand the spring on its seat, drop the slider into the barrel from above so its underside rests on the spring, and cap it. The membrane stack sits under the hammer\'s far end.',
      '<b>Stroke.</b> The slider goes straight down. The spring compresses straight until the snap point, then bows sideways; over the next quarter of the stroke the hammer tips flat and lands. The hammer holds the foot at a slight tilt at rest, which is what makes the buckle go the same way every time.',
      '<b>Load path.</b> Finger to slider to spring to hammer to pin; the membrane only ever sees the hammer. Buy the spring — a printed coil neither buckles cleanly nor recovers. No force, rate or life is stated.',
      '<b>Print.</b> Barrel and frame on the section face, slider flat face down, hammer on its broad face, keycap top down. The pin is a length of filament or a bought pin.',
      '<b>Colour.</b> Barrel and frame --p3 Overture red PETG; slider --p4 Overture white PETG; hammer --p5 Overture black PETG; membrane --p6 Overture green PETG; spring --p1 Anycubic grey PETG display only; pin --p7 Anycubic clear PETG.'
    ],
    public: {
      title: 'Buckling spring', eyebrow: 'Moraine Works / latches / buckling helical spring',
      blurb: 'The classic keyboard click: a long thin spring that snaps sideways, and a hammer that its foot tips onto the membrane.',
      meta: [['Detent', 'spring buckling'], ['Degrades by', 'least of the five'], ['Force', 'unknown']],
      how: [
        '<b>The click is a column failing.</b> A slender spring compressed end-on stays straight until it cannot, then bows all at once. That release is the click, and it survives wear because nothing has a corner to round off.',
        '<b>Contact is separate from click.</b> The spring foot stands on a pivoting hammer. Only once the spring has buckled does the hammer tip over and land on the membrane, later in the stroke than the click.',
        '<b>Stroke.</b> The slider travels straight down; the spring compresses, snaps sideways at the snap point, and the hammer tips flat over the next quarter of the travel. The bow shape is illustrative.',
        '<b>Pre-bend.</b> The hammer holds the spring foot at a slight angle at rest, so the buckle direction is decided before the finger arrives.',
        '<b>Sectioned.</b> The barrel, frame and slider are cut on one plane; the spring, hammer, pin and membrane below are drawn whole. Buy the spring; the rest prints.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Press: straight compression, buckle at the snap point, hammer tips and lands a quarter-stroke later.', affects: 'all' },
      { key: 'snap', label: 'Snap point', min: 0.3, max: 0.75, step: 0.05, note: 'Where in the travel the column buckles — moves the click and the contact together.', affects: 'all' },
      { key: 'bow', label: 'Buckle bow', min: 1, max: 4, step: 0.5, unit: ' mm', note: 'Sideways amplitude of the buckled spring; the bore is sized to give it room.', affects: 'all' },
      { key: 'travel', label: 'Key travel', min: 5, max: 9, step: 0.5, unit: ' mm', note: 'Slider travel over the full stroke; the keycap must still clear the barrel top at s = 1.', affects: 'all' },
      { key: 'tilt', label: 'Hammer rest tilt', min: 10, max: 22, step: 1, unit: '°', note: 'How far the hammer is raised at rest; sets the pre-bend and how far it falls.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Click source', 'SPRING BUCKLING — a column instability, not a corner; degrades least', 'ok'],
      ['Click vs overlap', 'clickAt ' + d.clickAt.toFixed(2) + '; overlapAt N/A — no catch or keeper; contact at ' + d.contactAt.toFixed(2), 'ok'],
      ['Spring state', Math.abs(p.s - d.clickAt) < 0.005 ? 'CLICK — column buckles' : d.bow > 0 ? 'buckled; bow ' + d.bow.toFixed(1) + ' mm' : 'straight, compressing', 'ok'],
      ['Hammer', (d.phi * 180 / Math.PI).toFixed(0) + '°; membrane gap ' + d.memGap.toFixed(2) + ' mm' + (d.memGap <= 0.06 ? ' — CONTACT' : ''), d.memGap < -0.001 ? 'warn' : 'ok'],
      ['Spring in bore', d.boreMargin.toFixed(2) + ' mm to the wall', d.boreMargin <= 0 ? 'warn' : 'ok'],
      ['Keycap to barrel top', d.capGap.toFixed(2) + ' mm', d.capGap < 0.5 ? 'warn' : 'ok'],
      ['Hammer tip to frame', d.frameGap.toFixed(2) + ' mm', d.frameGap <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm; bore Ø ' + (2 * d.bore).toFixed(2), d.c > 0.4 ? 'warn' : 'ok'],
      ['Retention', 'none — a click cannot prove a latch holds, and this row has no latch', 'ok']
    ],
    works: { touch: [['slider and keycap', 'buckling coil spring'], ['buckling coil spring', 'rocker'], ['rocker', 'pivot pin'], ['pivot pin', 'sectioned barrel'], ['membrane', 'sectioned barrel']],
      moves: ['slider and keycap', 'buckling coil spring', 'rocker'], stays: ['sectioned barrel', 'membrane', 'pivot pin'] },
    parts: [
      { n: 1, name: 'Barrel, frame and base, sectioned', tok: '--p3' },
      { n: 2, name: 'Slider and keycap — the actuator', tok: '--p4' },
      { n: 3, name: 'Hammer — the rocker the spring tips', tok: '--p5' },
      { n: 4, name: 'Membrane contact stack — what the hammer lands on', tok: '--p6' },
      { n: 5, name: 'Spring — bought buckling coil', tok: '--p1' },
      { n: 6, name: 'Hammer pivot pin', tok: '--p7' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'teaching coupon mm' })),
    view: { center: [0, 2, 28], span: 78, theta: -1.15, phi: 1.25 }
  });
})();
