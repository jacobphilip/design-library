// L1-05 — Stanley PowerLock / FatMax; coupon, not a teardown.
// Thumb slider wedges a FRICTION PAD onto the blade. clickAt null — a brake, not a detent.
// Load −X (mainspring retract, unknown N): pad face on blade top. Friction holds; there is no tooth.
// overlapAt 0: any lift relaxes the brake. s=0 pad on blade; s=1 slider −X, pad lifts travel·tan(α).
// Near (+Y) wall omitted so pad-on-blade is the default view. Rigid pad; no flexure.
// Defaults: clr .20; travel 8; α 20°; lift ≈ 2.91 mm; dummy blade 2.4 mm. Force unknown.
// Mould: slider 2-plate, side action N; production pad is stamped steel; case splits on Y=0, PL off the pad face.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, W: 54, D: 20, H: 26, wall: 2.4, floor: 2.4,
    bladeW: 12, bladeT: 2.4, padL: 12, padW: 10, padH: 4, padX: 18,
    travel: 8, ang: 20, thumbH: 4, thumbL: 12, body: 3.2, hook: 6 };
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const xz = (pts, y0, y1) => A.extrude(A.poly(pts), y1 - y0).rotateX(Math.PI / 2).translate(0, y1, 0);
  function derive(p) {
    const c = Math.max(0.05, p.clr), t = Math.tan(p.ang * Math.PI / 180);
    const lift = p.travel * t, rise = p.padL * t, slide = p.s * p.travel;
    const zb = p.floor + c + p.bladeT, Ls = p.padL + p.travel, zLeft = zb + p.padH;
    return { c, t, lift, rise, slide, zb, Ls, zLeft, roof: p.H - p.wall,
      overlapAt: 0, clickAt: null, gap: lift * p.s, padZ: lift * p.s,
      padTop: zb + lift * p.s + p.padH + rise,
      yB: -p.bladeW, yP: -p.padW, yF: -p.D + p.wall };
  }
  function caseGeos(p, d) {
    const t = p.wall, W = p.W, H = p.H, f = p.floor, y0 = -p.D, y1 = 0, mz1 = d.zb + d.c, my0 = d.yB - d.c;
    const g = [box(0, W, y0, y1, 0, f), box(0, W, y0, d.yF, f, H)];
    for (const x0 of [0, W - t]) {
      g.push(box(x0, x0 + t, d.yF, my0, f, mz1), box(x0, x0 + t, d.yF, y1, mz1, H));
    }
    const wx0 = p.padX - p.travel - d.c, wx1 = p.padX + d.Ls + d.c, wy = d.yP - d.c;
    g.push(box(t, wx0, d.yF, y1, d.roof, H), box(wx1, W - t, d.yF, y1, d.roof, H),
      box(wx0, wx1, d.yF, wy, d.roof, H));
    g.push(box(p.padX - t, p.padX - d.c, d.yF, d.yP - d.c, d.zb, d.roof),
      box(p.padX + p.padL + d.c, p.padX + p.padL + t, d.yF, d.yP - d.c, d.zb, d.roof));
    return g;
  }
  function pieces(p, d) {
    const x = p.padX, pad = [[x, d.zb], [x + p.padL, d.zb], [x + p.padL, d.zb + p.padH + d.rise], [x, d.zb + p.padH]];
    const sl = [[x, d.zLeft], [x + d.Ls, d.zLeft + d.Ls * d.t],
      [x + d.Ls, d.zLeft + d.Ls * d.t + p.body], [x, d.zLeft + p.body]];
    return [
      { part: 1, tag: 'sectioned case / pad well and slider window', geos: caseGeos(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'thumb slider / wedge actuator', geos: [
        xz(sl, d.yP, 0), xz([[x, d.zLeft + p.body],
          [x + p.thumbL, d.zLeft + p.thumbL * d.t + p.body],
          [x + p.thumbL, p.H + p.thumbH], [x, p.H + p.thumbH]], d.yP, 0)
      ], at: [-d.slide, 0, 0], jump: true, explode: [[0, 0, p.H + 12], [0, p.D + 8, 0]] },
      { part: 3, tag: 'friction pad / catch', geos: [xz(pad, d.yP, 0)], at: [0, 0, d.padZ], explode: [0, p.D + 10, 0] },
      { part: 4, tag: 'blade / keeper strip', geos: [
        box(-8, p.W + 12, d.yB, 0, d.zb - p.bladeT, d.zb),
        box(p.W + 12, p.W + 12 + p.hook, d.yB, 0, d.zb - p.bladeT - p.hook, d.zb)
      ], at: [0, 0, 0], explode: [p.W + 20, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 28 + x * k, Z = z => 188 - z * k;
    const poly = (pts, tok, xf, zf) => `<polygon points="${pts.map(([x, z]) => (xf || X)(x).toFixed(1) + ',' + (zf || Z)(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h, tok, xf, zf) => poly([[x, z], [x + w, z], [x + w, z + h], [x, z + h]], tok, xf, zf);
    const x = p.padX, Xs = u => X(u - d.slide), Zp = z => Z(z + d.padZ);
    const pad = [[x, d.zb], [x + p.padL, d.zb], [x + p.padL, d.zb + p.padH + d.rise], [x, d.zb + p.padH]];
    const sl = [[x, d.zLeft], [x + d.Ls, d.zLeft + d.Ls * d.t],
      [x + d.Ls, d.zLeft + d.Ls * d.t + p.body], [x, d.zLeft + p.body]];
    const state = p.s === 0 ? 'HELD · pad on blade · no click'
      : 'BRAKE LIFTING · gap ' + d.gap.toFixed(2) + ' mm';
    svg.setAttribute('viewBox', '0 0 360 210');
    svg.innerHTML = `${rect(0, 0, p.W, p.floor, '--p3')}${rect(0, d.roof, p.W, p.wall, '--p3')}
      ${rect(0, p.floor, p.wall, d.roof - p.floor, '--p3')}${rect(p.W - p.wall, d.zb + d.c, p.wall, d.roof - d.zb - d.c, '--p3')}
      ${poly(pad, '--p5', X, Zp)}${poly(sl, '--p4', Xs)}
      ${rect(-8, d.zb - p.bladeT, p.W + 20, p.bladeT, '--p6')}
      ${rect(p.W + 12, d.zb - p.bladeT - p.hook, p.hook, p.hook + p.bladeT, '--p6')}
      <path d="M${X(p.W / 2)} ${Z(d.zb - p.bladeT - 4)} h-14 m4,-3 l-4,3 l4,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load −X retract · pad on blade · no click</text>
      <text x="8" y="202" font-size="9" fill="var(--ink)">${state} · lift ${d.lift.toFixed(2)} mm at s=1</text>`;
  }
  Atlas.run({
    title: 'Tape-measure brake', eyebrow: 'design-library / latches / tape-measure-brake',
    blurb: 'A thumb slider wedges a friction pad onto the blade. There is no click: it is a brake, not a detent.',
    meta: [['Row', 'L1-05'], ['Exemplar', 'Stanley PowerLock / FatMax'], ['Force', 'unknown']],
    how: [
      '<b>Load −X.</b> Mainspring retract (unknown N) tries to pull the blade in. The pad face on the blade top is the brake. There is no tooth and no click.',
      '<b>Stroke.</b> s=0 the wedge holds the pad on the blade. Stroke slides the thumb −X; the matching ramps lift the pad by travel·tan(α). Any lift relaxes the hold.',
      '<b>Click.</b> None, by design. overlapAt is 0: opening immediately opens a gap. A plastic ridge detent on some sliders is omitted so this coupon stays the no-click control.',
      '<b>Teaching pose.</b> The near wall is cut away so the pad sits on the blade in the default view. Explode draws the slider up through the roof window.',
      '<b>Print / mould.</b> Case cavity-up; slider and pad on broad faces. A printed pad will polish; production uses stamped steel. Slider 2-plate, side action N; case splits on Y=0, parting off the pad face.',
      '<b>Colour.</b> Case --p3 Overture red PETG; slider --p4 Overture white PETG; pad --p5 Overture green PETG; blade --p6 Anycubic clear PETG dummy strip. Do not print a mainspring.'
    ],
    public: {
      title: 'Tape-measure brake', eyebrow: 'Moraine Works / latches / tape-measure brake',
      blurb: 'A thumb slider wedges a pad onto the blade. That contact is a friction brake, not a catch with a click.',
      meta: [['Mechanism', 'slider + friction pad'], ['Force', 'unmeasured']],
      how: [
        '<b>What it holds.</b> The blade against retract. The pad face on the blade is the brake; there is no tooth.',
        '<b>Release.</b> Stroke slides the thumb back. Matching ramps lift the pad until the blade is free. Any lift relaxes the hold.',
        '<b>The click.</b> None, by design. This is a friction brake. The case is sectioned so the pad-on-blade contact is visible.',
        '<b>Making it.</b> Print the case cavity-up and the slider on its broad face. A printed pad will polish smooth and will not hold a real tape. Production pads are stamped steel.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 locked; 1 pad lifted', min: 0, max: 1, step: 0.01, note: 'Slides the thumb back; the wedge lifts the pad off the blade.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.40, step: 0.05, unit: ' mm', note: 'Mouth, roof window and pad guides. Pad-on-blade at s=0 is contact, not this running fit.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 360 210',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm running; pad-on-blade is contact at s=0', 'ok'],
      ['Brake gap now', d.gap.toFixed(2) + ' mm', p.s === 0 && d.gap > 0.01 ? 'warn' : 'ok'],
      ['Lift at full stroke', d.lift.toFixed(2) + ' mm', d.lift < 2 ? 'warn' : 'ok'],
      ['Click vs overlap', 'no click — by design; overlapAt 0, clickAt null', 'ok'],
      ['Pad vs roof', (d.roof - d.padTop).toFixed(2) + ' mm above pad', d.padTop > d.roof - d.c ? 'warn' : 'ok'],
      ['Load / land', '−X retract · pad face on blade top · force unknown', '']
    ],
    works: { touch: [['friction pad', 'blade'], ['thumb slider', 'friction pad']], moves: ['thumb slider', 'friction pad'], stays: ['sectioned case', 'blade'] },
    parts: [
      { n: 1, name: 'Sectioned case — pad well and slider window', tok: '--p3' },
      { n: 2, name: 'Thumb slider / wedge', tok: '--p4' },
      { n: 3, name: 'Friction pad', tok: '--p5' },
      { n: 4, name: 'Blade / dummy strip', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [28, -6, 12], span: 72, theta: 0.95, phi: 1.12 }
  });
})();
