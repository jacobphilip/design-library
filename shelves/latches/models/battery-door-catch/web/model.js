// L1-11 — battery-door catch; TV remote / controller pack door, coupon interpretation.
// Choice: two mouldings, tray and door; the actuator, hook and spring ARE the door.
// Load +X exits the OPEN mouth; hook +X shoulder stops against keeper -X face.
// Click: L5-06 flexure over a bump / cam-drop on closure, not a separate striker.
// The tip is rotated about the root; a real beam curves, and the tip angle here is the chord.
// Defaults: clr .20; seated overlap .60; overlapAt ≈ .066; clickAt = 0 on return.
// Stroke lifts first (0–.55), then slides +X; closure reverses this thumb-held sequence.
// Door has a real U-slot; tray has a cavity and an attached keeper, no +X end wall.
// Mould: door side action N, split at its upper perimeter; hook land in lower half.
// Tray overhanging rails need side action Y as drawn; no invented floor shutoff windows.
// No draft/tooling qualification or force prediction; click is a seating cue, not impact.
// File-only restriction chosen over the conflicting request for a separate review file.
(function () {
  const A = Atlas;
  const P = { s: 0, open: 0, clr: 0.20, L: 16, t: 2.4, w: 8, ov: 1.6, alpha: 32, angle: 18,
    doorL: 22, doorW: 22, wall: 2.4, floor: 2, cavity: 4, trayL: 52,
    lip: 4, rail: 1.5, ribT: 1.8, ribH: 3.2, ramp: 3.2, rampL: 4,
    travel: 54, liftEnd: 0.55, minOv: 0.3 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function box(sx, sy, sz, x, y, z) { return A.cube(sx, sy, sz, x, y, z); }
  function xz(pts, w, y0) {
    return A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  }
  function derive(p) {
    const c = Math.max(0, p.clr), a = p.angle * Math.PI / 180;
    const xStart = p.wall + c, xRoot = p.wall + p.lip + p.doorL, xHead = xRoot + p.L;
    // The lowest corner sweeps slightly forward before it rises clear.
    const radius = Math.hypot(p.L, p.ov), xGap = c + radius - p.L, xRib = xHead + xGap;
    const zDoor = p.floor + p.cavity + c, ribTop = p.floor + p.ribH;
    const lead = p.ov / Math.tan(p.alpha * Math.PI / 180);
    const theta = a * clamp(p.s / p.liftEnd);
    const tipZ = zDoor + p.L * Math.sin(theta) - p.ov * Math.cos(theta);
    const clearZ = tipZ - ribTop, seatedOverlap = ribTop - (zDoor - p.ov);
    const atOverlap = ov => p.liftEnd * (Math.atan2(p.ov, p.L)
      + Math.asin(Math.max(-1, Math.min(1, (ribTop - zDoor - ov) / radius)))) / a;
    const overlapAt = atOverlap(0), adequateAt = atOverlap(p.minOv), clickAt = 0;
    const canSlide = zDoor + p.L * Math.sin(a) - p.ov * Math.cos(a) >= ribTop + c;
    const pull = canSlide ? p.travel * clamp((p.s - p.liftEnd) / (1 - p.liftEnd)) : 0;
    return { c, xStart, xRoot, xHead, xRib, xGap, zDoor, ribTop, lead, theta, clearZ,
      seatedOverlap, overlapAt, adequateAt, clickAt, canSlide, pull,
      falseClick: seatedOverlap < p.minOv || clickAt > adequateAt,
      W: p.doorW + 2 * (p.wall + c), railZ: zDoor + p.t + c,
      slotY: p.w / 2 + c, doorEnd: p.trayL - c };
  }
  function tray(p, d) {
    const t = p.wall, W = d.W, H = d.railZ + t;
    return [
      box(p.trayL, W, p.floor, 0, -W / 2, 0),
      box(p.trayL, t, H, 0, -W / 2, 0),
      box(p.trayL, t, H, 0, W / 2 - t, 0),
      box(t, W, H, 0, -W / 2, 0),
      box(p.lip, W - 2 * t, t, t, -W / 2 + t, d.railZ),
      box(p.trayL - t, p.rail, t, t, -W / 2 + t, d.railZ),
      box(p.trayL - t, p.rail, t, t, W / 2 - t - p.rail, d.railZ),
      box(p.ribT, p.w, p.ribH, d.xRib, -p.w / 2, p.floor)
    ];
  }
  function pieces(p, d) {
    const rot = g => g.translate(-d.xRoot, 0, -d.zDoor).rotateY(-d.theta).translate(d.xRoot, 0, d.zDoor);
    return [
      { part: 1, tag: 'tray and integral keeper / open +X mouth', geos: tray(p, d),
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'one door / integral cantilever and hook', geos: [
        box(d.xRoot - d.xStart, p.doorW, p.t, d.xStart, -p.doorW / 2, d.zDoor),
        box(d.doorEnd - d.xRoot, p.doorW / 2 - d.slotY, p.t, d.xRoot, d.slotY, d.zDoor),
        box(d.doorEnd - d.xRoot, p.doorW / 2 - d.slotY, p.t, d.xRoot, -p.doorW / 2, d.zDoor),
        box(p.wall, 2 * d.slotY, p.t, d.doorEnd - p.wall, -d.slotY, d.zDoor),
        rot(box(p.L, p.w, p.t, d.xRoot, -p.w / 2, d.zDoor)),
        rot(xz([[d.xHead - p.rampL, p.t], [d.xHead, p.t],
          [d.xHead - p.rampL, p.t + p.ramp]], p.w, -p.w / 2).translate(0, 0, d.zDoor)),
        rot(xz([[d.xHead - d.lead, 0], [d.xHead, 0],
          [d.xHead, -p.ov]], p.w, -p.w / 2).translate(0, 0, d.zDoor))
      ], at: [d.pull, p.open, 0], explode: [p.trayL + p.wall, 0, 0], jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.65, ox = 20, oz = 150;
    const X = x => ox + (x + d.pull) * k, Z = z => oz - z * k, X0 = x => ox + x * k;
    const poly = (pts, tok, xfn = X) => `<polygon points="${pts.map(([x, z]) => xfn(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x0, x1, z0, z1, tok, xf) => poly([[x0,z0],[x1,z0],[x1,z1],[x0,z1]], tok, xf);
    const c = Math.cos(d.theta), s = Math.sin(d.theta);
    const rr = (x, z) => [d.xRoot + (x - d.xRoot) * c - (z - d.zDoor) * s,
      d.zDoor + (x - d.xRoot) * s + (z - d.zDoor) * c];
    svg.setAttribute('viewBox', '0 0 340 200');
    svg.innerHTML = `${rect(0, p.trayL, 0, p.floor, '--p3', X0)}
      ${rect(0, p.wall, 0, d.railZ + p.wall, '--p3', X0)}
      ${rect(p.wall, p.wall + p.lip, d.railZ, d.railZ + p.wall, '--p3', X0)}
      ${rect(d.xRib, d.xRib + p.ribT, p.floor, d.ribTop, '--p3', X0)}
      ${rect(d.xStart, d.xRoot, d.zDoor, d.zDoor + p.t, '--p4')}
      ${rect(d.doorEnd - p.wall, d.doorEnd, d.zDoor, d.zDoor + p.t, '--p4')}
      ${poly([rr(d.xRoot, d.zDoor), rr(d.xHead, d.zDoor), rr(d.xHead, d.zDoor + p.t), rr(d.xRoot, d.zDoor + p.t)], '--p4')}
      ${poly([rr(d.xHead - d.lead, d.zDoor), rr(d.xHead, d.zDoor), rr(d.xHead, d.zDoor - p.ov)], '--p4')}
      ${poly([rr(d.xHead - p.rampL, d.zDoor + p.t), rr(d.xHead, d.zDoor + p.t), rr(d.xHead - p.rampL, d.zDoor + p.t + p.ramp)], '--p4')}
      <path d="M${X0(p.trayL + 2)} ${Z(p.floor + 2)} h16 m-4,-3 l4,3 l-4,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="8" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ centre section · load +X off OPEN mouth</text>
      <text x="8" y="192" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${d.clearZ >= 0 ? 'CLEAR' : 'HOLDING'} · lift tab, then slide +X</text>`;
  }
  Atlas.run({
    title: 'Battery-door catch', eyebrow: 'design-library / latches / battery-door-catch',
    blurb: 'The catch is the door. An integral cantilever hooks behind a rib in an open-ended tray. Lift the tab, then slide the cover out.',
    meta: [['Row', 'L1-11'], ['Exemplar', 'TV remote / controller battery door'], ['Force', 'unknown']],
    how: [
      '<b>One catch moulding.</b> Door, thumb ramp, hook and spring are connected regions of one part. The keeper grows from the tray floor. The U-slot frees the tab; the space below the cover is a real cavity.',
      '<b>Load +X.</b> The hook’s +X shoulder bears on the rib’s -X face. The rails stop peeling. The initial shoulder gap includes the small forward sweep of the lifted tip.',
      '<b>Stroke.</b> Lift the tab first, then slide the cover out the open +X mouth. Reverse to close while holding the tab up. Root rotation stands in for a curved beam; Explode jumps the snap along its removal axis.',
      '<b>Click.</b> L5-06 flexure cam-drop on closure. The s=0 cue indicates expected seating after overlap; neither spring impact nor sound is simulated. Force and spring preload are unmeasured.',
      '<b>Print and mould.</b> Door on its outer face, tab length in the bed plane; watch root peeling and hook-edge rounding. Tray cavity-up, support the rails. Door tooling splits at its upper perimeter, with the hook land in the lower half; tray rail undercuts need side action as drawn.',
      '<b>Colour.</b> Tray and keeper --p3 Overture red PETG; the complete door --p4 Overture white PETG. Two physical pieces; no bought spring.'
    ],
    public: {
      title: 'Battery-door catch', eyebrow: 'Moraine Works / latches / battery door',
      blurb: 'A door with its own spring tab and hook. Lift the tab to clear the keeper, then slide the cover out of the tray.',
      meta: [['Mechanism', 'integral cantilever on the door'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A removable cover held against sliding by a hook on its own flexible tab. The tray rails retain the cover against lifting.',
        '<b>How it works.</b> Lift the tab and slide the door out the open end. To close, hold the tab up, slide back, and let it seat. The drawing rotates the tab about its root; a real beam curves.',
        '<b>Two pieces.</b> The hook and spring belong to the door, and the keeper belongs to the tray. The slot around the tab and the cavity under the cover are open spaces.',
        '<b>The click.</b> Seating is marked after the hook regains overlap. This is an expected closure cue; impact, sound and spring force are not simulated.',
        '<b>Making it.</b> Print the door on its outer face with the tab length in the bed plane. Watch root peeling and rounded holding edges. Tray rails require print support and additional mould tooling as drawn.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Lift the tab over the rib, then slide the door out the open mouth.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', note: 'Separates the door along Y for inspection; not an assembly motion.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Running gap at the rails, tab slot and door underside datum.', affects: 'all' },
      { key: 'angle', label: 'Tab lift', min: 10, max: 26, step: 1, unit: '°', note: 'Chord rotation at the root. The hook must clear before sliding.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 200',
    readouts: (p, d) => [
      ['Mouth', 'OPEN at +X — door leaves that end', 'ok'],
      ['Click vs overlap', 'return 1→0: overlap at ' + d.overlapAt.toFixed(3) + '; adequate at ' + d.adequateAt.toFixed(3) + '; click at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Closure cue', d.falseClick ? 'FALSE CLICK — inadequate seated overlap' : (p.s === d.clickAt ? 'CLICK — expected seating; impact not simulated' : 'quiet on release'), d.falseClick ? 'warn' : 'ok'],
      ['Hook vs rib height', d.clearZ >= 0 ? ('clear by ' + d.clearZ.toFixed(2) + ' mm') : ('overlap ' + (-d.clearZ).toFixed(2) + ' mm'), p.s >= p.liftEnd && !d.canSlide ? 'warn' : 'ok'],
      ['Slide', 'door +X ' + d.pull.toFixed(1) + ' mm', p.s === 1 && !d.canSlide ? 'warn' : 'ok'],
      ['Rail / slot fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated shoulder gap', d.xGap.toFixed(2) + ' mm including tip sweep', ''],
      ['Chord at root', (d.theta * 180 / Math.PI).toFixed(1) + '° · not a curved beam', '']
    ],
    works: { touch: [['one door', 'tray']], moves: ['one door'], stays: ['tray'] },
    parts: [
      { n: 1, name: 'Tray — cavity, rails and keeper', tok: '--p3' },
      { n: 2, name: 'Door — integral tab, ramp and hook', tok: '--p4' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    view: { center: [46, 0, 7], span: 116, theta: -0.8, phi: 0.95 }
  });
})();
