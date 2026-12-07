// L2-03 — L-hook; dishwasher toe-kick / monitor bezel clip. Coupon, not a teardown.
// Load −Z on the panel: short-leg underside / tooth β-face bears on the keeper sill; the ELBOW takes the moment.
// Release: flex the elbow. The short hook is rotated about the fillet centre; a real frame curves, and this angle is the chord.
// Do not drop an L into the straight-beam L³/3EI formula — strain lives at the inside radius.
// Click: L5-14 tip snapping into the slot on return; clickAt 0, overlapAt ≈ 0.41 at defaults.
// Defaults: L=22 S=16 t=3.2 r=3.2 ov=2.0 tw=2.6 clr=.20 w=8. Sharp elbow: r < 0.5·t — that is where these break.
// Choice: section away the foreground −Y wall/jamb; retain the +Y rear wall so elbow, tooth and sill stay exposed.
// s=0–0.68 opens the elbow; then the clip withdraws −X. The section is fixed throughout the stroke.
// Mould: elbow in the PL profile, generous inside radius, side action N. Force unknown.
// 2026-09-24 fix: arm and hook are ONE moulded L drawn as two colours; the hook rotates rigidly about the
// fillet centre. Its outer corner was sharp, so at full flex its outer face cut the arm's tip (probe sweep,
// s=1). The outer elbow is now the concentric arc R = r + t — uniform wall through the bend, and every hook
// face near the elbow stays on or inside the circle the arm's boundary lies on, at any angle.
(function () {
  const A = Atlas, PUB = A.public, clamp = x => Math.max(0, Math.min(1, x));
  const P = { s: 0, open: 0, clr: 0.20, L: 22, S: 16, t: 3.2, r: 3.2, ov: 2.0, w: 8,
    tw: 2.6, wall: 3.2, houseW: 22, pad: 8, travel: 16, z0: -5, H: 34, headroom: 8 };
  const box = (sx, sy, sz, x, y, z) => (sx < 0.05 || sy < 0.05 || sz < 0.05) ? null : A.cube(sx, sy, sz, x, y, z);
  const pack = xs => xs.filter(Boolean);
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  function hookProf(p, d) {
    const r = d.r, t = p.t, L = p.L, S = p.S, ov = p.ov, tw = p.tw, cx = d.cx, cz = d.cz, n = 8, R = r + t, pts = [];
    // Outer elbow: concentric arc R = r + t, angle π (outer face of the arm) → π/2 (top of the short leg).
    for (let i = 0; i <= 2 * n; i++) {
      const a = Math.PI - Math.PI / 2 * i / (2 * n);
      pts.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]);
    }
    pts.push([t + S, L + t], [t + S, L - ov], [t + S - tw, L - ov], [t + S - tw, L]);
    for (let i = 0; i <= n; i++) {
      const a = Math.PI / 2 + Math.PI / 2 * i / n;
      pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
    // Concentric elbow boundary leaves a real relief above the fixed long arm.
    const end = Math.PI + Math.acos(r / R);
    for (let i = 0; i < 24; i++) {
      const a = end + (Math.PI - end) * i / 24;
      pts.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]);
    }
    return pts;
  }
  function armProf(p, d) {
    const pts = [[0, 0], [p.t, 0]], R = d.r + p.t, end = Math.PI + Math.acos(d.r / R);
    for (let i = 0; i <= 24; i++) {
      const a = end + (Math.PI - end) * i / 24;
      pts.push([d.cx + R * Math.cos(a), d.cz + R * Math.sin(a)]);
    }
    return pts;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), r = Math.min(p.r, p.L - 2.4, p.S - 2.4), t = p.t;
    const cx = t + r, cz = p.L - r, xWall = t + r + 1.6, xOuter = xWall + p.wall;
    const dx = xOuter + c - cx, dz = r - p.ov, thM = 0.42, flex = 0.68;
    const R = Math.hypot(dx, dz), C = r - c, phi = Math.atan2(dz, dx);
    const thClear = (R < 1e-6 || Math.abs(C) > R) ? Infinity : Math.asin(C / R) - phi;
    const theta = thM * clamp(p.s / flex), pull = p.travel * clamp((p.s - flex) / (1 - flex));
    const zBot = cz + dx * Math.sin(theta) + dz * Math.cos(theta);
    const remain = p.L - c - zBot, overlapAt = flex * Math.max(0, Math.min(1, thClear / thM));
    const clickAt = 0, sharp = r < 0.5 * t, seated = p.ov - c;
    return { c, r, cx, cz, xWall, xOuter, dx, dz, thM, flex, theta, pull, zBot, remain,
      overlapAt, clickAt, sharp, seated, falseClick: clickAt > overlapAt || seated < 0.3,
      winY: p.w / 2 + c, winTop: p.L + t + p.headroom + (t + p.S) * Math.sin(thM),
      z0: p.z0, H: p.H, toothBehind: p.t + p.S - p.tw - (xOuter + c) };
  }
  function housing(p, d) {
    const w = p.wall, W = p.houseW, y0 = -W / 2, x0 = -p.pad, xW = d.xWall;
    return pack([
      box(xW - x0, w, d.H - w, x0, W / 2 - w, d.z0 + w),
      box(xW - x0 + w, W, w, x0, y0, d.z0),
      box(w, W / 2 - d.winY, d.H - w, xW, d.winY, d.z0 + w),
      box(w, 2 * d.winY, d.z0 + d.H - d.winTop, xW, -d.winY, d.winTop)
    ]);
  }
  function pieces(p, d) {
    const rot = g => g.translate(-d.cx, 0, -d.cz).rotateY(-d.theta).translate(d.cx, 0, d.cz);
    const out = [[-(p.pad + p.t + p.S + p.travel), 0, 0], [0, p.houseW + p.w, 0]];
    return [
      { part: 1, tag: 'housing / through-window', geos: housing(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'clip pad and long arm / actuator', geos: pack([
        box(p.pad + p.t, p.w + 2, p.t, -p.pad, -(p.w + 2) / 2, 0),
        xz(armProf(p, d), p.w, -p.w / 2)
      ]), at: [-d.pull, p.open, 0], explode: out, jump: true },
      { part: 3, tag: 'short hook and elbow fillet / catch', geos: pack([
        rot(xz(hookProf(p, d), p.w, -p.w / 2))
      ]), at: [-d.pull, p.open, 0], explode: out, jump: true },
      { part: 4, tag: 'keeper sill', geos: pack([
        box(p.wall, 2 * d.winY, p.L - d.c - (d.z0 + p.wall), d.xWall, -d.winY, d.z0 + p.wall)
      ]), at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 86 + x * k, Z = z => 168 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rr = (x, z) => {
      const dx = x - d.cx, dz = z - d.cz, c = Math.cos(d.theta), s = Math.sin(d.theta);
      return [d.cx + dx * c - dz * s - d.pull, d.cz + dx * s + dz * c];
    };
    const x0 = -p.pad;
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${poly([[x0, d.z0], [d.xWall + p.wall, d.z0], [d.xWall + p.wall, d.z0 + p.wall], [x0, d.z0 + p.wall]], '--p3')}
      ${poly([[d.xWall, d.z0 + p.wall], [d.xWall + p.wall, d.z0 + p.wall], [d.xWall + p.wall, p.L - d.c], [d.xWall, p.L - d.c]], '--p6')}
      ${poly([[d.xWall, d.winTop], [d.xWall + p.wall, d.winTop], [d.xWall + p.wall, d.z0 + d.H], [d.xWall, d.z0 + d.H]], '--p3')}
      ${poly([[-p.pad, 0], [p.t, 0], [p.t, p.t], [-p.pad, p.t]].map(([x, z]) => [x - d.pull, z]), '--p4')}
      ${poly(armProf(p, d).map(([x, z]) => [x - d.pull, z]), '--p4')}
      ${poly(hookProf(p, d).map(([x, z]) => rr(x, z)), '--p5')}
      <path d="M${X(p.t + p.S * 0.55)} ${Z(p.L + p.t + 3)} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">XZ · load −Z on the short leg · bend at the elbow</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${d.sharp ? 'SHARP ELBOW' : d.remain > 0 ? 'HOLDING' : 'RELEASED'} · r ${d.r.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'L-hook clip', eyebrow: 'design-library / latches / l-hook-clip',
    blurb: 'An L-shaped clip: the panel sits on the short leg, but the part bends at the elbow. A sharp inside radius is where these crack.',
    meta: [['Row', 'L2-03'], ['Exemplar', 'dishwasher toe-kick / monitor bezel'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Panel hang (−Z). The short-leg tooth’s back face bears on the keeper sill’s outer face; the moment goes to the elbow, not along a straight beam. Force unknown.',
      '<b>Stroke.</b> s=0 is holding. Opening the elbow rotates the short hook about the fillet centre (a real frame curves; this angle is the chord). After the tooth clears, the clip withdraws −X. Open is view-only.',
      '<b>The elbow.</b> Inside radius is a live slider. Below half the arm thickness the corner is a notch — stress-whitening, then a crack. That is the failure, not the tooth. The outer corner is the concentric radius r + t, so the wall is uniform through the bend.',
      '<b>Click.</b> L5-14 tip into the slot on return, at s=0, after overlap is restored. Press is quiet. Inadequate seated overlap warns of a false click.',
      '<b>Print and mould.</b> Clip on its side so the L lies in the bed plane; a Z-built elbow dies on a layer. Elbow in the PL profile, side action N. Housing --p3 Overture red PETG; long arm --p4 Overture white PETG; hook/fillet --p5 Overture green PETG; keeper --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'L-hook clip', eyebrow: 'Moraine Works / latches / L-hook clip',
      blurb: 'The load sits on the short leg; the part bends at the elbow. Keep that inside radius generous.',
      meta: [['Mechanism', 'folded L-hook'], ['Failure', 'sharp elbow'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A kick-panel or bezel clip: the short leg catches a slot, the long arm runs parallel to the panel.',
        '<b>How it holds.</b> The tooth behind the slot takes the hang. Stroke opens the elbow until the tooth clears, then the clip comes out.',
        '<b>Where it breaks.</b> A sharp inside corner at the elbow is a crack starter. The radius readout warns when that corner is too tight.',
        '<b>Making it.</b> The L is the parting-line profile; no side action. Print the coupon on its side so the elbow is not a layer-step.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Opens the elbow, then withdraws the clip once the tooth is clear.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 22, step: 1, unit: ' mm', note: 'Offsets the clip along Y. Changes nothing about the part.', affects: 'all' },
      { key: 'r', label: 'Elbow inside radius', min: 0.3, max: 6, step: 0.1, unit: ' mm', note: 'The fillet at the inside corner. Below half the arm thickness it is a notch.', affects: 'all' },
      { key: 'ov', label: 'Tooth overlap', min: 0.4, max: 3.2, step: 0.1, unit: ' mm', note: 'How far the tooth hangs past the sill. Below ~0.3 mm the catch does not hold.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Window, sill gap and running faces. Loaded faces touch at zero.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Elbow inside radius', d.r.toFixed(2) + ' mm' + (d.sharp ? ' — SHARP, this is where these break' : ' (≥ ½t)'), d.sharp ? 'warn' : 'ok'],
      ['r / t', d.r.toFixed(2) + ' / ' + p.t.toFixed(2), d.sharp ? 'warn' : 'ok'],
      ['Overlap remaining', d.remain.toFixed(2) + ' mm', d.remain < 0.3 && p.s <= d.overlapAt + 0.02 ? 'warn' : 'ok'],
      ['Click vs overlap', 'click at ' + d.clickAt.toFixed(2) + ' on return; overlap lost at ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Seat cue', d.falseClick ? 'FALSE CLICK — inadequate seated overlap' : p.s <= d.clickAt + 0.01 ? 'CLICK — expected on closure; impact not simulated' : 'quiet on flex', d.falseClick ? 'warn' : 'ok'],
      ['Tooth behind sill', d.toothBehind.toFixed(2) + ' mm', d.toothBehind < 0.4 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['short hook', 'keeper']], moves: ['clip pad', 'short hook'], stays: ['housing', 'keeper'] },
    parts: [
      { n: 1, name: 'Housing with through-window', tok: '--p3' },
      { n: 2, name: 'Clip pad and long arm', tok: '--p4' },
      { n: 3, name: 'Short hook and elbow fillet', tok: '--p5' },
      { n: 4, name: 'Keeper sill', tok: '--p6' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    view: { center: [8, 0, 12], span: 56, theta: -1.15, phi: 1.18 }
  });
})();
