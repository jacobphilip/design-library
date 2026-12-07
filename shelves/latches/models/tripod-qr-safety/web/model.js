// L1-16 — Manfrotto RC2 / 200PL-class quick release. A lever pulls a jaw that clamps a
// dovetail plate between two capturing lips. A spring-loaded SAFETY PIN in the body stands up
// into a hole in the lever handle and must be pressed (a fingertip through that hole) before
// the lever can swing — a knocked lever cannot drop the camera.
// Load: camera weight −Z and tipping; the fixed-rail lip and the jaw lip stop the plate
// lifting. The pin carries none of it — it only blocks the lever. Force unknown.
// Click: the pin snapping UP into the lever hole as the lever closes — return stroke only.
// Two stages: 0–.35 pin pressed −Z clear of the handle · .35–1 lever swings about its post,
// the drive pin drags the jaw +Y, the jaw lip clears, the plate tips up about the fixed lip
// (a 200PL unhooks by tilting; it does not slide out the end). No flexure.
// clickAt .35 (return) · overlapAt ≈ .75 at defaults — the clamp holds before the click.
// Housing = floor, rail, two end walls, ONE back-wall extrusion with the pin bore cut in it,
// and the pivot post. Teaching section: the back wall is cut to the bore axis over a window
// so bore, spring and pin read from the near side. Body around metal; PL on the floor; bore
// and pocket both pull −Z, no side action; the lips are the undercuts a machined dovetail
// would carry.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: 0.20, pinThrow: 4.0, stage1: 0.35,
    L: 60, floor: 3, endW: 3, railW: 6, wallH: 14, lipO: 2.5, lipGap: 1.4, wallT: 8.4, win: 12,
    plateX0: 5, plateL: 50, plateW: 14, plateH: 7, tiltMax: 20,
    jawW: 10, jawTravel: 5, jawLipO: 2.0,
    px: 12, postR: 3, hubR: 6.5, armW: 6, legR: 2.2, levZ: 0.5, levT: 5.5, handleL: 40, handleW: 8,
    holeD: 3, pinx: 30, pinR: 2, pinL: 6.5, springR: 1.4, wireR: 0.25, turns: 3 };   // 2026-10-03: was pinL 8, 1-mm wire, 5 turns: 6.0 mm solid in a 6.3-mm space, pressed to 2.3
  const clamp = x => Math.max(0, Math.min(1, x));
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  function helix(r, wr, h, turns, cx, cy, z0) {   // compression spring as wire segments; the pitch tracks the stroke
    const out = [], N = turns * 10, pt = i => [cx + r * Math.cos(2 * PI * i / 10), cy + r * Math.sin(2 * PI * i / 10), z0 + h * i / N];
    for (let i = 0; i < N; i++) {
      const a = pt(i), b = pt(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
      out.push(A.cyl(wr, wr, len + wr, 0, 0, -wr / 2, 10).rotateY(Math.acos(dz / len)).rotateZ(Math.atan2(dy, dx)).translate(a[0], a[1], a[2]));
    }
    return out;
  }
  const circ = (r, cx, cy, n = 48) => A.poly(Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * PI * i / n), cy + r * Math.sin(2 * PI * i / n)]));
  function derive(p) {
    const c = Math.max(0.05, p.clr), s1 = p.stage1, zf = p.floor;
    const plateY0 = p.railW + c, plateY1 = plateY0 + p.plateW, plateZ0 = zf + c, plateZ1 = plateZ0 + p.plateH;
    const lipZ = plateZ1 + p.lipGap;
    const jawY0 = plateY1 + c, jawY1 = jawY0 + p.jawW, jawMid = jawY0 + p.jawW / 2;
    const backY = jawY1 + p.jawTravel + c, W = backY + p.wallT, py = backY + p.wallT / 2;
    const rDrive = py - jawMid, thMax = Math.acos(1 - p.jawTravel / rDrive);
    const levZ0 = p.wallH + p.levZ, rb = p.pinR + c, need = p.holeD + c;
    const pinOut = p.pinThrow * clamp(p.s / s1), pinClear = p.pinThrow >= need - 1e-6;
    const blocked = p.s > s1 && !pinClear;                       // a short throw leaves the pin in the hole: the lever stays put
    const th = blocked ? 0 : thMax * clamp((p.s - s1) / (1 - s1));
    const jawShift = rDrive * (1 - Math.cos(th)), eng = p.jawLipO - jawShift;   // lip overhang still over the plate edge
    const thClear = Math.acos(Math.max(-1, 1 - p.jawLipO / rDrive));
    const overlapAt = s1 + (1 - s1) * Math.min(1, thClear / thMax), free = jawShift >= p.jawLipO - 1e-6;
    const tilt = free ? p.tiltMax * rad * clamp((p.s - overlapAt) / Math.max(0.05, 1 - overlapAt)) : 0;
    const pinZ0 = levZ0 + p.holeD - p.pinL, springH = Math.max(0.6, pinZ0 - pinOut - zf - 0.2);
    const solid = 2 * p.wireR * (p.turns + 1);   // the spring's solid height: its coils touching (atlas 39b0600 fails the drawn coils passing through each other)
    return { c, s1, plateY0, plateY1, plateZ0, plateZ1, lipZ, jawY0, jawY1, jawMid, backY, W, py, rDrive, thMax,
      levZ0, rb, need, pinOut, pinClear, blocked, th, jawShift, eng, overlapAt, free, tilt, pinZ0, springH, solid,
      clickAt: s1, falseClick: false, lift: p.plateW * Math.sin(tilt) };
  }
  function pieces(p, d) {
    const c = d.c, zf = p.floor, H = p.wallH;
    const arc = Array.from({ length: 17 }, (_, i) => { const a = -PI * i / 16; return [p.pinx + d.rb * Math.cos(a), d.py + d.rb * Math.sin(a)]; });
    const wx0 = p.pinx - p.win / 2, wx1 = p.pinx + p.win / 2;
    const wall = A.poly([[0, d.backY], [p.L, d.backY], [p.L, d.W], [wx1, d.W], [wx1, d.py], ...arc, [wx0, d.py], [wx0, d.W], [0, d.W]]);
    const body = [
      box(0, p.L, 0, d.W, 0, zf),                                        // floor
      box(0, p.L, 0, p.railW, zf, H),                                    // fixed rail
      box(0, p.L, p.railW, p.railW + p.lipO, d.lipZ, H),                 // its lip, over the plate edge
      box(0, p.endW, p.railW, d.backY, zf, H),                           // end wall −X
      box(p.L - p.endW, p.L, p.railW, d.backY, zf, H),                   // end wall +X
      A.extrude(wall, H - zf, zf),                                       // back wall: bore in it, cut to the axis over the window
      A.cyl(p.postR, p.postR, p.levZ + p.levT + 0.5, p.px, d.py, H)];    // lever pivot post
    const hub = circ(p.hubR, p.px, d.py); hub.holes.push(circ(p.postR + c, p.px, d.py));
    const hx0 = p.px + 4, hy0 = d.py - p.handleW / 2, hy1 = d.py + p.handleW / 2;
    const handle = A.poly([[hx0, hy0], [hx0 + p.handleL, hy0], [hx0 + p.handleL, hy1], [hx0, hy1]]);
    handle.holes.push(circ(d.rb, p.pinx, d.py));
    const spin = g => g.translate(-p.px, -d.py, 0).rotateZ(d.th).translate(p.px, d.py, 0);
    const legZ = zf + c + 0.5;
    const lever = [A.extrude(hub, p.levT, d.levZ0), A.extrude(handle, p.levT, d.levZ0),
      box(p.px - p.armW / 2, p.px + p.armW / 2, d.jawMid - p.armW / 2, d.py - p.hubR + 1, d.levZ0, d.levZ0 + p.levT),
      A.cyl(p.legR, p.legR, d.levZ0 - legZ, p.px, d.jawMid, legZ)].map(spin);
    const jx0 = p.endW + c, jx1 = p.L - p.endW - c, sy0 = d.jawMid - p.legR - c, sy1 = d.jawMid + p.legR + c;
    const sx0 = p.px - p.legR - c - 0.5, sx1 = p.px + d.rDrive * Math.sin(d.thMax) + p.legR + c + 0.5;
    const jawSh = A.poly([[jx0, d.jawY0], [jx1, d.jawY0], [jx1, d.jawY1], [jx0, d.jawY1]]);
    jawSh.holes.push(A.poly([[sx0, sy0], [sx1, sy0], [sx1, sy1], [sx0, sy1]]));
    const jaw = [A.extrude(jawSh, H - zf - c, zf + c), box(jx0, jx1, d.jawY0 - p.jawLipO, d.jawY0, d.lipZ, H)];
    const plate = box(p.plateX0, p.plateX0 + p.plateL, d.plateY0, d.plateY1, d.plateZ0, d.plateZ1)
      .translate(0, -d.plateY0, -d.plateZ1).rotateX(d.tilt).translate(0, d.plateY0, d.plateZ1);
    return [
      { part: 1, tag: 'QR body housing / channel, jaw pocket, pin bore, pivot post', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'clamp lever / hub, arm, drive pin, safety hole', geos: lever, at: [0, 0, 0], explode: [[0, 0, 30], [0, 22, 0]], stage: 0 },
      { part: 3, tag: 'clamp jaw / catch', geos: jaw, at: [0, d.jawShift, 0], explode: [0, 0, 40], stage: 1 },
      { part: 4, tag: 'dovetail plate / keeper', geos: [plate], at: [0, 0, 0], explode: [[0, p.lipO + c + 0.5, 0], [0, 0, 24]], stage: 2 },
      { part: 5, tag: 'pin return spring envelope — bought', geos: helix(p.springR - p.wireR, p.wireR, d.springH - 2 * p.wireR, p.turns, p.pinx, d.py, zf + p.wireR),
        at: [0, 0, 0], explode: [0, 0, 30], stage: 1 },
      { part: 6, tag: 'safety pin / button', geos: [A.cyl(p.pinR, p.pinR, p.pinL, p.pinx, d.py, d.pinZ0)],
        at: [0, 0, -d.pinOut], explode: [0, 0, 30], stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 5, X = y => 14 + y * k, Zs = z => 160 - z * k;
    const r = (y0, y1, z0, z1, tok, extra = '') => `<rect x="${X(y0)}" y="${Zs(z1)}" width="${(y1 - y0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"${extra}/>`;
    const hy = Math.min(14, (p.pinx - p.px) * Math.tan(d.th)), hs = d.jawShift;   // handle centreline where it crosses x = pinx once swung
    const stage = p.s <= d.s1 ? 'STAGE 1 — press the safety pin; lever blocked' : d.blocked ? 'BLOCKED — pin throw too short, pin still in the hole'
      : d.free ? 'STAGE 2 — lever open; jaw lip clear; plate tips out' : 'STAGE 2 — lever swinging; jaw retracting';
    svg.setAttribute('viewBox', '0 0 360 200');
    svg.innerHTML = r(0, d.W, 0, p.floor, '--p3') + r(0, p.railW, p.floor, p.wallH, '--p3') + r(p.railW, p.railW + p.lipO, d.lipZ, p.wallH, '--p3')
      + r(d.backY, d.W, p.floor, p.wallH, '--p3') + r(d.py - d.rb, d.py + d.rb, p.floor, p.wallH, '--stage')
      + r(d.py - p.handleW / 2 + hy, d.py + p.handleW / 2 + hy, d.levZ0, d.levZ0 + p.levT, '--p4') + r(d.py - d.rb + hy, d.py + d.rb + hy, d.levZ0, d.levZ0 + p.levT, '--stage')
      + r(d.py - p.springR, d.py + p.springR, p.floor, p.floor + d.springH, '--p1')
      + r(d.py - p.pinR, d.py + p.pinR, d.pinZ0 - d.pinOut, d.pinZ0 - d.pinOut + p.pinL, '--p7')
      + r(d.jawY0 + hs, d.jawY1 + hs, p.floor + d.c, p.wallH, '--p5') + r(d.jawY0 - p.jawLipO + hs, d.jawY0 + hs, d.lipZ, p.wallH, '--p5')
      + r(d.plateY0, d.plateY1, d.plateZ0, d.plateZ1, '--p6', ` transform="rotate(${(-d.tilt / rad).toFixed(2)} ${X(d.plateY0)} ${Zs(d.plateZ1)})"`)
      + '<text x="14" y="16" font-size="10" fill="var(--ink)">YZ at the pin axis · plate loaded −Z · pin pressed −Z clear of the handle</text>'
      + `<text x="14" y="188" font-size="9" fill="var(--ink)">${stage}</text>`;
  }
  Atlas.run({
    title: 'Tripod QR safety', eyebrow: 'design-library / latches / tripod-qr-safety',
    blurb: 'A lever pulls a jaw that clamps a dovetail plate under two lips. A safety pin standing up into the lever handle must be pressed before the lever can swing, so a knocked lever does not drop the camera.',
    meta: [['Row', 'L1-16'], ['Exemplar', 'Manfrotto RC2 / 200PL class'], ['Stages', 'pin, then lever'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> The camera pulls the plate down and tips it. The fixed-rail lip and the jaw lip hold the plate\'s two long edges; the pin takes none of that load — it only blocks the lever. Force unknown.',
      '<b>Two stages.</b> Stroke 0–0.35 presses the pin down through the hole in the handle until it is clear of the lever (stage 1). Only then 0.35–1 swings the lever about its post; the drive pin at the end of the arm drags the jaw back, the jaw lip clears the plate edge, and the plate tips up about the fixed lip (stage 2). A knocked lever cannot skip stage 1.',
      '<b>Click.</b> The pin snapping up into the handle hole as the lever closes — on the return, after the jaw has already clamped. Quiet on the press. The click says the safety is armed; it does not say a plate is in the channel.',
      '<b>Assembly.</b> Spring into the bore, pin on top, jaw into the pocket, plate hooked under the rail lip, lever over the post with the drive pin into the jaw slot and the hole over the pin. Explode reverses that. The back wall is cut to the bore axis over a window so the bore reads.',
      '<b>Print.</b> Body on its floor — the bore and the pocket both pull straight up, no side action; plate and jaw on broad faces; lever flat, hole in the layer plane. Buy the pin spring. Production RC2 is a machined dovetail; this coupon uses two capturing lips.',
      '<b>Colour.</b> Body --p3 Overture red PETG; lever --p4 Overture white PETG; jaw --p5 Overture green PETG; plate --p6 Overture black PETG; spring --p1 Anycubic grey PETG envelope; pin --p7 Anycubic purple PETG.'
    ],
    public: {
      title: 'Tripod QR safety', eyebrow: 'Moraine Works / latches / tripod QR safety',
      blurb: 'Press the safety pin, then swing the lever. A knocked lever cannot drop the plate.',
      meta: [['Sequence', '0–0.35 pin; 0.35–1 lever'], ['Click', 'pin up into the lever hole'], ['Force', 'unmeasured']],
      how: [
        '<b>Two stages.</b> Stage 1 presses a spring-loaded pin down out of a hole in the lever handle. Stage 2 swings the lever, which pulls the clamp jaw back so the dovetail plate can tip out. A knocked lever cannot skip the pin.',
        '<b>Load.</b> Two lips — one on the fixed rail, one on the jaw — hold the plate down. The pin only blocks the lever and carries none of the plate load.',
        '<b>Click on return.</b> The pin snapping up into the handle hole after the jaw has clamped. That sound means the safety is armed, not that a plate is present.',
        '<b>See inside.</b> The back wall is sectioned at the pin axis so the bore, the spring and the pin are visible under the handle. The lips stand in for a production dovetail.',
        '<b>Making it.</b> Body, jaw, plate and lever print as coupons; buy the pin spring. Force is unmeasured.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — pin, then lever', min: 0, max: 1, step: 0.01, note: '0–0.35 presses the safety pin down. 0.35–1 swings the lever, retracts the jaw, then tips the plate out.', affects: 'all' },
      { key: 'pinThrow', label: 'Pin throw', min: 1, max: 5.5, step: 0.5, unit: ' mm', note: 'How far the button travels. Under hole depth + clearance the pin never leaves the handle and the lever stays blocked — which is the point of the pin.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Channel, pocket, slot, bore and hole fits.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 200',
    readouts: (p, d) => [
      ['Stage', p.s <= d.s1 ? '1 — press the safety pin; lever blocked' : d.blocked ? 'BLOCKED — pin still in the lever hole' : (d.free ? '2 — lever open; plate tipping out' : '2 — lever swinging; jaw retracting'), d.blocked ? 'warn' : 'ok'],
      ['Stage 1 · pin', d.pinClear ? 'pressed ' + d.pinOut.toFixed(2) + ' mm — clears the handle at ' + d.need.toFixed(2) : 'throw ' + p.pinThrow.toFixed(1) + ' mm < ' + d.need.toFixed(2) + ' needed — pin never clears the hole', d.pinClear ? 'ok' : 'warn'],
      ['Pin spring', d.springH.toFixed(1) + ' mm long here; solid at ' + d.solid.toFixed(1) + ' mm' + (d.springH < d.solid + 0.2 ? ' — PRESSED SOLID: the pin bottoms on its coils' : ''), d.springH < d.solid + 0.2 ? 'warn' : 'ok'],
      ['Stage 2 · jaw', d.jawShift.toFixed(2) + ' / ' + p.jawTravel.toFixed(1) + ' mm retracted · lever ' + (d.th / rad).toFixed(0) + '°', 'ok'],
      ['Jaw lip', d.free ? 'clear of the plate edge' : d.eng.toFixed(2) + ' mm still over the plate — held', 'ok'],
      ['Plate', d.free && d.tilt > 0 ? 'tipped ' + (d.tilt / rad).toFixed(1) + '° — jaw edge up ' + d.lift.toFixed(1) + ' mm' : 'held under both lips', 'ok'],
      ['Click vs overlap', 'RETURN: clamp holds from ' + d.overlapAt.toFixed(2) + ' → pin seats at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Safety click', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — pin up into the handle hole (return stroke only)' : 'Quiet on the press; the snap is on return, after the clamp', 'ok'],
      ['Click meaning', 'Safety armed — does not prove a plate is in the channel', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['clamp jaw', 'dovetail plate'], ['QR body', 'dovetail plate'], ['clamp lever', 'clamp jaw']], moves: ['clamp lever', 'clamp jaw', 'dovetail plate', 'safety pin'], stays: ['QR body'] },
    parts: [
      { n: 1, name: 'QR body, back wall sectioned at the bore', tok: '--p3' },
      { n: 2, name: 'Clamp lever', tok: '--p4' },
      { n: 3, name: 'Clamp jaw', tok: '--p5' },
      { n: 4, name: 'Dovetail plate', tok: '--p6' },
      { n: 5, name: 'Pin spring — bought', tok: '--p1' },
      { n: 6, name: 'Safety pin', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [30, 22, 8], span: 76, theta: 2.35, phi: 1.05 }
  });
})();
