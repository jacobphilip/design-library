// L6-10 — Extension coil; exemplar the screen-door closer spring. Drawn from INDEX L6-10 (initial tension + k, hook fatigue).
// Load: the spring pulls the door anchor pin toward the jamb anchor pin; the door's inner face stops on the frame stop at s=0.
// Click: none — an extension spring has no detent; clickAt null, "no click — by design".
// No flexure stand-in. The coil is a helix of short wire cylinders whose PITCH tracks the pin-to-pin distance:
//   s=0 close-wound at rest length (coils touching = initial tension), s=1 the door is open 60° and the coil is stretched.
// Hooks are rigid wire loops (radius = coil radius) around each anchor pin, bearing on the pin at clr at every s.
// The door swings about a real hinge pin; the jamb anchor sits deep in the frame (-Y) so the pin-to-pin distance
//   grows for the whole swing — a jamb bracket behind the hinge would go slack, which is why real closers mount inboard.
// clickAt null; overlapAt 0.02 (the door leaves the stop as soon as the stroke starts — there is no catch, only preload).
// Mould: the spring is bought steel. Frame and door are two open mouldings, pins are core pins along the draw (Z),
//   side action N, parting line on the sill underside. Hook fatigue at the bend is the row's failure mode.
// Initial tension and rate are NOT modelled and no force number is given — INDEX gives none.
// Choice 2026-09-24: hook legs stay fixed length, only the pitch changes; hinge pin flush in the knuckle (coil passes over it at s=1). Explode is up (Z), the assembly axis.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, H: 16, t: 6, doorL: 44, hingeR: 2, knR: 4, kz: 8, pinR: 2.7, bossR: 4.5, bh: 3, ph: 6,
    d: 2.2, Rm: 4, Na: 14, jx: -8.7, jy: -26, r: 30, thMax: 60, stopX0: 6, stopX1: 24, stopT: 4,
    postX0: -13.2, postY0: -31, postY1: 4, sill: 4, ex: 12 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(0.05, p.clr), th = p.thMax * Math.PI / 180 * clamp(p.s);
    const dpx = p.r * Math.cos(th), dpy = p.r * Math.sin(th);            // door anchor pin, world XY
    const L0 = Math.hypot(p.r - p.jx, -p.jy), L = Math.hypot(dpx - p.jx, dpy - p.jy);
    const phi = Math.atan2(dpy - p.jy, dpx - p.jx);
    const leg = (L0 - p.Na * p.d) / 2, coil = L - 2 * leg, pitch = coil / p.Na;
    const zs = p.H + p.bh + p.ph / 2;                                     // spring axis height = mid pin
    const gapFar = p.stopX1 * Math.sin(th) + 3 * (1 - Math.cos(th));      // door face off the stop at its far end
    const overlapAt = Math.asin(Math.min(1, 2 * c / p.stopX1)) / (p.thMax * Math.PI / 180);
    return { c, th, dpx, dpy, L0, L, phi, leg, coil, pitch, zs, gapFar, ext: L - L0, overlapAt, clickAt: null,
      postX1: -p.knR - c, bore: p.pinR + c, hb: p.hingeR + c };
  }
  // A wire: consecutive points joined by short cylinders of radius r (a helix of straight cylinders, never a rigid coil).
  function wire(pts, r) {
    const g = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(v[0], v[1], v[2]);
      if (len < 1e-6) continue;
      const th = Math.acos(Math.max(-1, Math.min(1, v[2] / len))), ph = Math.atan2(v[1], v[0]);
      g.push(A.cyl(r, r, len, 0, 0, 0, 8).rotateY(th).rotateZ(ph).translate(a[0], a[1], a[2]));
    }
    return g;
  }
  function springPts(p, d) {                                             // local frame: jamb pin at origin, axis +X to the door pin
    const R = p.Rm, pts = [], M = 12, deg = Math.PI / 180;
    for (let a = 330; a >= 90; a -= 15) pts.push([R * Math.cos(a * deg), R * Math.sin(a * deg), 0]);      // jamb hook, opens toward the coil
    pts.push([d.leg, R, 0]);                                                                                // leg
    for (let k = 1; k <= p.Na * M; k++) {                                                                  // helix, pitch = d.pitch
      const psi = k * 2 * Math.PI / M;
      pts.push([d.leg + d.coil * k / (p.Na * M), R * Math.cos(psi), R * Math.sin(psi)]);
    }
    pts.push([d.L, R, 0]);                                                                                  // leg
    for (let a = 75; a >= -150; a -= 15) pts.push([d.L + R * Math.cos(a * deg), R * Math.sin(a * deg), 0]); // door hook
    return pts;
  }
  function pieces(p, d) {
    const c = d.c, rot = g => g.rotateZ(d.th), sillX0 = p.postX0, sillW = p.doorL + p.knR + 6 - sillX0;
    const frame = [
      A.cube(sillW, p.postY1 - p.postY0 + 2, p.sill, sillX0, p.postY0, -p.sill),
      A.cube(d.postX1 - p.postX0, p.postY1 - p.postY0, p.H, p.postX0, p.postY0, 0),
      A.tube(p.knR, d.hb, p.kz, 0, 0, 0),
      A.cube(-(d.hb + c) - d.postX1 + 0.01, 4, p.kz, d.postX1 - 0.01, -2, 0),
      A.cube(p.stopX1 - p.stopX0, p.stopT, p.H, p.stopX0, -p.t / 2 - c - p.stopT, 0),
      A.tube(p.bossR, d.bore, p.bh, p.jx, p.jy, p.H)];
    const door = [
      A.cube(p.doorL, p.t, p.H - c, p.knR + c, -p.t / 2, c),
      A.tube(p.knR, d.hb, p.H - p.kz - c, 0, 0, p.kz + c),
      A.cube(p.knR + 2 * c - (d.hb + c), 4, p.H - p.kz - c, d.hb + c, -2, p.kz + c),
      A.tube(p.bossR, d.bore, p.bh, p.r, 0, p.H)].map(rot);
    const pinLen = p.bh - c + p.ph;
    const spring = wire(springPts(p, d), p.d / 2).map(g => g.rotateZ(d.phi));
    return [
      { part: 1, tag: 'frame: jamb post / stop / sill / hinge knuckle', geos: frame, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'door leaf / hinge knuckle / closer boss', geos: door, at: [0, 0, 0], explode: [0, 0, p.ex] },
      { part: 3, tag: 'extension spring — coil and two hooks', geos: spring, at: [p.jx, p.jy, d.zs], explode: [0, 0, 2.2 * p.ex] },
      { part: 4, tag: 'jamb anchor pin', geos: [A.cyl(p.pinR, p.pinR, pinLen, p.jx, p.jy, p.H + c)], at: [0, 0, 0], explode: [0, 0, 0.6 * p.ex] },
      { part: 4, tag: 'door anchor pin', geos: [rot(A.cyl(p.pinR, p.pinR, pinLen, p.r, 0, p.H + c))], at: [0, 0, 0], explode: [0, 0, 1.6 * p.ex] },
      { part: 5, tag: 'hinge pin', geos: [A.cyl(p.hingeR, p.hingeR, p.H - 2 * c, 0, 0, c)], at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  const parts = [
    { n: 1, name: 'Frame — jamb post, stop, sill, lower hinge knuckle, jamb boss', tok: '--p3', qty: 1 },
    { n: 2, name: 'Door leaf — upper hinge knuckle, closer boss', tok: '--p4', qty: 1 },
    { n: 3, name: 'Extension spring — bought steel wire, close-wound, two hooks', tok: '--p1', qty: 1 },
    { n: 4, name: 'Anchor pins — jamb and door', tok: '--p6', qty: 2 },
    { n: 5, name: 'Hinge pin', tok: '--p7', qty: 1 }
  ].map(x => ({ ...x, status: 'design', dims: 'coupon mm' }));
  const readouts = (p, d) => [
    ['Pin to pin', d.L.toFixed(1) + ' mm · rest ' + d.L0.toFixed(1) + ' mm · door ' + (d.th * 180 / Math.PI).toFixed(0) + '°', 'ok'],
    ['Extension', d.ext.toFixed(1) + ' mm · coil pitch ' + d.pitch.toFixed(2) + ' mm on ' + p.d.toFixed(1) + ' mm wire, ' + p.Na + ' coils', 'ok'],
    ['Initial tension', 'coils touch at rest — preload is real but its value and the rate are unknown; not modelled', 'ok'],
    ['Hooks', 'both bear on their pins at clr = ' + d.c.toFixed(2) + ' mm at every stroke; the bend is where they fatigue', 'ok'],
    ['Door on stop', d.gapFar <= 2 * d.c ? 'HOLDING — inner face on the stop' : 'off the stop by ' + d.gapFar.toFixed(1) + ' mm at the far end', 'ok'],
    ['Click vs overlap', 'no click — by design; clickAt null; leaves the stop at overlapAt ' + d.overlapAt.toFixed(2), 'ok']
  ];
  function elevation(svg, p, d) {
    const faces = [], project = ([x, y, z]) => [x + 0.35 * y, -z + 0.35 * y];
    for (const pc of pieces(p, d)) for (const g of pc.geos) {
      const a = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : a.count;
      for (let i = 0; i < n; i += 3) {
        const v = []; for (let j = 0; j < 3; j++) { const k = ix ? ix.getX(i + j) : i + j; v.push([a.getX(k) + pc.at[0], a.getY(k) + pc.at[1], a.getZ(k) + pc.at[2]]); }
        faces.push({ v: v.map(project), depth: v.reduce((t, q) => t + q[1], 0), tok: parts.find(q => q.n === pc.part).tok });
      }
    }
    const all = faces.flatMap(f => f.v), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, k = Math.min(650 / w, 250 / h);
    svg.innerHTML = faces.sort((a, b) => b.depth - a.depth).map(f => '<polygon points="' + f.v.map(q => (25 + (q[0] - x) * k) + ',' + (30 + (q[1] - y) * k)).join(' ') + '" fill="var(' + f.tok + ')" stroke="var(--ink)" stroke-width=".15"/>').join('') +
      '<text x="25" y="18" font-size="11" font-family="var(--f-mono)" fill="var(--muted)">front, from −Y · pin to pin ' + d.L.toFixed(1) + ' mm · pitch ' + d.pitch.toFixed(2) + ' mm</text>';
  }
  Atlas.run({
    eyebrow: 'design-library / latches / extension-coil-closer',
    title: 'Extension coil',
    blurb: 'A screen-door closer: a close-wound extension spring hooked over a pin on the frame and a pin on the door. Stroke swings the door open and the coil stretches — the pitch opens, the hooks stay on their pins.',
    meta: [['Row', 'L6-10'], ['Exemplar', 'screen-door closer'], ['Rate', 'initial tension + k — not modelled'], ['Force', 'unknown'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>Mechanism.</b> An extension spring stores its preload as initial tension: the coils are wound touching and nothing moves until the pull exceeds it. From there the pull rises with extension at rate k. Neither number is in INDEX and none is invented here.',
      '<b>Stroke.</b> s=0 the door is shut on the frame stop and the spring sits at rest length, pin to pin. Stroke swings the door to 60° about the hinge pin; the door pin swings away from the jamb pin and the coil pitch grows to match. The helix is short straight cylinders re-laid every frame, so no coil ever overlaps a pin, a boss or itself as a rigid part would.',
      '<b>Why the jamb pin sits deep in the frame.</b> A bracket behind the hinge would have its spring SHORTEN as the door opens. Mounted inboard (−Y here), the pin-to-pin distance grows over the whole swing, which is the geometry real closers use.',
      '<b>Hooks.</b> Each hook is the coil radius wrapped 240° round its pin and bears on the pin face nearest the far pin. The bend from hook to coil is the fatigue site the row names; a stress-relieved bought spring is the answer, not a printed one.',
      '<b>Teaching pose.</b> Nothing is enclosed: frame, door, both pins and the whole spring are in view. Explode lifts the door off the hinge pin, the pins out of their bosses and the spring off the pins — the real assembly order, all along Z.',
      '<b>Making it.</b> Frame and door print on their flat faces; the pin bores are core pins along the draw, no side action, parting on the sill underside. Pins are printed or bought steel; the spring is bought. Frame --p3, door --p4, spring --p1, anchor pins --p6, hinge pin --p7.'
    ],
    public: {
      title: 'Extension coil', eyebrow: 'Moraine Works / latches / extension coil',
      blurb: 'The screen-door closer spring: hooked over a pin on the frame and a pin on the door, close-wound at rest, stretched as the door opens.',
      meta: [['Row', 'L6-10'], ['Exemplar', 'screen-door closer'], ['Force', 'unknown']],
      how: [
        '<b>How it works.</b> The coils are wound touching, so the spring already pulls before it stretches. That initial tension holds the door shut; opening the door stretches the coil and the pull rises.',
        '<b>Stroke.</b> Swings the door open. Watch the coil pitch open between the two hooks — the hooks never leave their pins.',
        '<b>Where it fails.</b> At the bend where the hook leaves the coil. Buy the spring; do not print one.',
        '<b>Mounting.</b> The frame pin sits well inside the frame, not behind the hinge, so the spring gets longer for the whole swing.',
        '<b>Making it.</b> Frame and door print flat; the pins drop into bores. No side action.'
      ]
    },
    params: P, derive, readouts, parts, pieces,
    controls: [{ key: 's', label: 'STROKE — swing the door open', min: 0, max: 1, step: 0.01, affects: 'all',
      note: 'Door 0° → 60°. Pin-to-pin distance and coil pitch follow it; hooks stay on their pins.' }],
    works: { touch: [['spring', 'jamb anchor'], ['spring', 'door anchor'], ['door leaf', 'frame']],
      moves: ['door leaf', 'door anchor', 'spring'], stays: ['frame', 'hinge pin', 'jamb anchor'] },
    view: { center: [12, -8, 10], span: 96, theta: -0.75, phi: 0.95 },
    elevation, elevationBox: '0 0 700 300'
  });
})();
