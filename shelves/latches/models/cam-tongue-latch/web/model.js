// L3-18 — cam tongue, quarter-turn cabinet latch. L3-07 is the detent-optional sibling.
// Choice: separate shaft and tongue (INDEX: 2 parts) plus the door and frame they trap. NO detent.
// Load +Z (door opening): tongue TOP bears on the frame BACK; shaft in tension through the panel.
// Stroke rotates the rigid shaft and tongue 90°. No flexure. clickAt null.
// Readout: "no click unless a detent is added" — that detent is L3-07's optional 0/90 ball/ridge.
// Defaults: clr .20/face, tongue 3.2 mm thick, 4.5 mm frame trapped at clr; overlapAt ≈ 0.73.
// Mould: M0, separate shaft and tongue; PL around the tongue perimeter, off the load face (L7-02).
// Explode: tongue −Z off the shaft, shaft +Z through the panel bore, frame +Y.
// View choice: underside oblique, exposing the tongue sweeping across the frame's back face.
(function () {
  const A = Atlas, TAU = Math.PI * 2;
  const P = { s: 0, clr: .20, shaftR: 3.6, headR: 8, headH: 4.8, wing: 16, wingW: 4, wingT: 3.2,
    tPanel: 4, bossH: 2.4, bossR: 7.2, tongue: 20, tongueW: 8, tongueT: 3.2, hubR: 5.5,
    frameT: 4.5, frameY: 12, frameW: 8, frameL: 54, ret: 3.4, returnH: 10,
    pw: 46, pd: 34, offset: 4.5 };
  const rect = (w, h, x = -w / 2, y = -h / 2) => A.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const arc = (r, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => {
    const t = a + (b - a) * i / n; return [r * Math.cos(t), r * Math.sin(t)];
  });
  const disc = r => A.poly(arc(r, 0, TAU));
  function ring(ro, h, z, bore) {
    const s = disc(ro); if (bore) s.holes.push(A.circ(bore)); return A.extrude(s, h, z);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), th = p.s * Math.PI / 2, half = p.tongueW / 2;
    const reach = p.tongue * Math.cos(th) + half * Math.sin(th);
    const remain = reach - p.frameY, radius = Math.hypot(p.tongue, half);
    const overlapAt = radius <= p.frameY ? null :
      (Math.atan2(half, p.tongue) + Math.acos(Math.min(1, p.frameY / radius))) / (Math.PI / 2);
    const throat = p.offset + c, behind = throat - p.frameT;
    const grip = remain > 1e-9 && behind >= -1e-9 ? p.frameT : 0;
    return { c, th, remain, overlapAt, clickAt: null, throat, behind, grip,
      zHead: p.tPanel + p.bossH, zTongue: -throat - p.tongueT, hole: p.shaftR + c,
      tight: behind < 0, loose: behind > c + 1e-9, returnY: Math.max(p.frameY + p.frameW, p.pd / 2 + c) };
  }
  function pieces(p, d) {
    const spin = g => g.rotateZ(-d.th);
    const panel = A.poly([[-p.pw / 2, -p.pd / 2], [p.pw / 2, -p.pd / 2], [p.pw / 2, p.pd / 2], [-p.pw / 2, p.pd / 2]]);
    panel.holes.push(A.circ(d.hole));
    const hub = disc(p.hubR); hub.holes.push(A.circ(d.hole));
    const bar = rect(p.tongueW, p.tongue - p.hubR, -p.tongueW / 2, p.hubR);
    const actuator = [
      ring(p.headR, p.headH, d.zHead),
      A.cube(p.wing, p.wingW, p.wingT, -p.wing / 2, -p.wingW / 2, d.zHead + p.headH),
      ring(p.shaftR, d.zHead - d.zTongue, d.zTongue)
    ].map(spin);
    const frame = [
      A.cube(p.frameL, d.returnY - p.frameY, p.frameT, -p.frameL / 2, p.frameY, -p.frameT),
      A.cube(p.frameL, p.ret, p.frameT + p.returnH, -p.frameL / 2, d.returnY, -p.frameT)
    ];
    return [
      { part: 1, tag: 'door panel / shaft bore', geos: [A.extrude(panel, p.tPanel), ring(p.bossR, p.bossH, p.tPanel, d.hole)],
        at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'wing handle / shaft', geos: actuator, at: [0, 0, 0], stage: 1, explode: [0, 0, 32] },
      { part: 3, tag: 'cam tongue', geos: [A.extrude(bar, p.tongueT, d.zTongue).rotateZ(-d.th),
        A.extrude(hub, p.tongueT, d.zTongue).rotateZ(-d.th)], at: [0, 0, 0], explode: [0, 0, -18] },
      { part: 4, tag: 'frame keeper', geos: frame, at: [0, 0, 0], stage: 2, explode: [0, 24, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 88 + x * k, Y = y => 108 - y * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const turn = ([x, y]) => [x * Math.cos(d.th) + y * Math.sin(d.th), y * Math.cos(d.th) - x * Math.sin(d.th)];
    const w = p.tongueW / 2;
    const tongue = [[-w, p.hubR], [w, p.hubR], [w, p.tongue], [-w, p.tongue]].map(turn);
    const sec = (y, z, w, h, tok) => `<rect x="${200 + y * 2.4}" y="${118 - (z + h) * 2.4}" width="${w * 2.4}" height="${h * 2.4}" fill="var(${tok})"/>`;
    svg.setAttribute('viewBox', '0 0 340 220');
    svg.innerHTML = `<g>
      ${poly([[-p.pw / 2, -p.pd / 2], [p.pw / 2, -p.pd / 2], [p.pw / 2, p.pd / 2], [-p.pw / 2, p.pd / 2]], '--p3')}
      <circle cx="88" cy="108" r="${d.hole * k}" fill="var(--stage)"/>
      ${poly([[-p.frameL / 2, p.frameY], [p.frameL / 2, p.frameY], [p.frameL / 2, d.returnY + p.ret], [-p.frameL / 2, d.returnY + p.ret]], '--p6')}
      ${poly(tongue, '--p5')}
      <circle cx="88" cy="108" r="${p.headR * k}" fill="none" stroke="var(--p4)" stroke-width="2"/>
      ${sec(-p.pd / 2, 0, p.pd, p.tPanel, '--p3')}${sec(-p.bossR, p.tPanel, p.bossR * 2, p.bossH, '--p3')}
      ${sec(-p.headR, d.zHead, p.headR * 2, p.headH, '--p4')}
      ${sec(-p.shaftR, d.zTongue, p.shaftR * 2, d.zHead - d.zTongue, '--p4')}
      ${sec(-w, d.zTongue, w + Math.max(p.hubR, d.remain + p.frameY), p.tongueT, '--p5')}
      ${sec(p.frameY, -p.frameT, d.returnY - p.frameY, p.frameT, '--p6')}
      <path d="M310 122 v-26 m-3,5 l3,-5 l3,5" fill="none" stroke="var(--ink)"/>
      <text x="12" y="16" font-size="9" fill="var(--muted)">BACK PLAN · SECTION · load +Z · no detent</text>
      <text x="12" y="192" font-size="9" fill="var(--ink)">GRIP ${d.grip.toFixed(2)} mm · ${d.tight ? 'FRAME INTERFERENCE' : d.grip > 0 ? 'HOLDING' : 'NO CAPTURE'}</text>
      <text x="12" y="208" font-size="9" fill="var(--ink)">no click unless a detent is added · L3-07 is that sibling</text>
    </g>`;
  }
  Atlas.run({
    title: 'Cam tongue latch', eyebrow: 'design-library / latches / cam-tongue-latch',
    blurb: 'A wing handle turns a separate tongue behind the frame. A quarter turn releases the door. There is no click unless a detent is added — that sibling is L3-07.',
    meta: [['Row', 'L3-18'], ['Exemplar', 'quarter-turn cabinet latch'], ['Force', 'unknown'], ['Sibling', 'L3-07 has the optional 0/90 detent']],
    how: [
      '<b>Load.</b> Door opening is +Z. The tongue top stops against the frame back; the shaft is in tension through the panel. Axial play is the throat minus frame thickness.',
      '<b>Two parts.</b> Separate shaft and tongue, as INDEX L3-18. They turn together by construction; a production tongue is keyed or screwed. No retaining screw is modelled.',
      '<b>Stroke.</b> A rigid 90° turn sweeps the tongue off the frame. GRIP is captured frame thickness, zero after release or with an impossible fit.',
      '<b>Click.</b> None unless a detent is added. L3-07 is the cabinet-latch sibling that can take an optional ball or ridge at 0/90. This coupon is the control: a plain tongue.',
      '<b>Print and mould.</b> Panel and tongue flat; shaft crown-up with the wing supported. M0, PL around the tongue perimeter, off the load face (L7-02). Force unknown.',
      '<b>Colour.</b> Panel --p3 Overture red PETG; shaft/wing --p4 Overture white PETG; tongue --p5 Overture green PETG; frame --p6 Anycubic grey PETG.'
    ],
    public: {
      title: 'Cam tongue latch', eyebrow: 'Moraine Works / latches / cam tongue',
      blurb: 'A shaft through a door and a tongue that sweeps behind the frame. A quarter turn lets go. No click unless you add a detent.',
      meta: [['Mechanism', 'plain cam tongue, 90°'], ['Parts', 'shaft + tongue'], ['Force', 'unmeasured']],
      how: [
        '<b>Holding.</b> The tongue top bears on the back of the frame. The shaft carries that load through the door.',
        '<b>Stroke.</b> Turn 90° to sweep the tongue clear. GRIP is the frame thickness actually trapped.',
        '<b>No click unless a detent is added.</b> This is the plain tongue. The related quarter-turn cam latch is the version that can take a 0/90 detent.',
        '<b>Making it.</b> Two mouldings, no side action. Print the tongue flat and keep flash off the load face. Force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Rotates the wing and tongue 90°, from held to clear. No detent at either end.', affects: 'all' },
      { key: 'tongue', label: 'Tongue length', min: 10, max: 28, step: .5, unit: ' mm', note: 'Short tongues cannot reach behind the frame.', affects: 'all' },
      { key: 'frameT', label: 'Frame thickness', min: 1, max: 10, step: .5, unit: ' mm', note: 'Thickness actually captured; exceeding the throat causes interference.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Bore, hub and nominal axial play; round fit floor .05 mm.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 220',
    readouts: (p, d) => [
      ['GRIP', d.grip.toFixed(2) + ' mm of frame trapped', d.grip <= 0 || d.tight ? 'warn' : 'ok'],
      ['Throat / axial gap', d.throat.toFixed(2) + ' / ' + d.behind.toFixed(2) + ' mm' + (d.tight ? ' — INTERFERENCE' : d.loose ? ' — loose fit' : ''), d.tight || d.loose ? 'warn' : 'ok'],
      ['Tongue overlap', d.remain.toFixed(2) + ' mm · ' + (d.remain > 1e-9 ? 'behind frame' : 'clear'), d.remain <= 0 && p.s === 0 ? 'warn' : 'ok'],
      ['Click vs overlap', 'no click unless a detent is added — L3-07 is the 0/90 detent sibling; ' + (d.overlapAt === null ? 'no overlap at any stroke' : 'overlap lost at ' + d.overlapAt.toFixed(3)), d.overlapAt === null ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['cam tongue', 'frame keeper'], ['wing handle', 'door panel']], moves: ['cam tongue'], stays: ['door panel', 'frame keeper'] },
    parts: [
      { n: 1, name: 'Door panel / shaft bore', tok: '--p3', opacity: .72 },
      { n: 2, name: 'Wing handle and shaft', tok: '--p4' },
      { n: 3, name: 'Cam tongue', tok: '--p5' },
      { n: 4, name: 'Frame keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 8, -1], span: 82, theta: .85, phi: 2.3 }
  });
})();
