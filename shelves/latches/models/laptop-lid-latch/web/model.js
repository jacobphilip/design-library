// L4-10 — 2000s ThinkPad / Inspiron sliding-hook lid latch; coupon, not a teardown.
// User slides the hook sideways in its track. NOT a plunger wedge — that is L1-21.
// Load +Z: keeper-lip top → hook underside; uplift capture is omitted in this section.
// Click: hook snapping into the keeper on return; clickAt 0; overlapAt = engage/travel.
// Rigid slider, no flexure. Spring envelope shortens along the slide; coils not animated.
// Defaults: clr .20; engage 5 mm; travel 9 mm; overlapAt ≈ .556; clickAt 0.
// Teaching: +Y wall omitted, roof slotted, hook stands through the slot into the keeper.
// Choice: span 44 on the housing centre; Ø4 mm bought-spring envelope; 4 mm released margin.
// Hook is OVER the keeper lip: its underside catches the keeper's upward load.
// Mould: hook as a 2-plate slider in a track, PL through the channel; lid keeper separate.
// Force unknown.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, W: 50, D: 12, H: 11, wall: 2.4,
    hookL: 18, hookW: 7, hookH: 4.2, hookT: 3, reach: 8, engage: 5, travel: 9,
    zLip: 16, thumb: 8, thumbH: 3.6, spring0: 10, springR: 2, keeperT: 3, keeperH: 7 };
  function derive(p) {
    const c = Math.max(0.05, p.clr), slide = p.s * p.travel, dx = -slide;
    const xH = p.wall + p.spring0, nose = xH + p.hookL, zBar = p.wall + c;
    const overlap = p.engage - slide, overlapAt = p.travel <= 0 ? 1 : p.engage / p.travel;
    return { c, slide, dx, xH, nose, zBar, overlap, overlapAt, clickAt: 0, falseClick: false,
      spring: p.spring0 - slide, stuck: p.engage >= p.travel, pops: p.engage < 2,
      kL: nose + p.reach - p.engage, slotY: Math.max(p.thumb, p.hookW) + c,
      slot0: xH + 3 - p.travel - c, slot1: xH + p.hookL + c };
  }
  function pieces(p, d) {
    const t = p.wall, y0 = -p.D, C = (w, h, z, x, y, zz) => { if (w > 0.05 && h > 0.05 && z > 0.05) body.push(A.cube(w, h, z, x, y, zz)); };
    const body = [];
    C(p.W, p.D, t, 0, y0, 0);
    C(p.W - 2 * t, t, p.H - t, t, y0, t);
    C(t, p.D, p.H - t, 0, y0, t);
    C(t, p.D, p.H - t, p.W - t, y0, t);
    C(p.W - 2 * t, p.D - d.slotY, t, t, y0, p.H - t);
    C(Math.max(0.05, d.slot0 - t), d.slotY, t, t, -d.slotY, p.H - t);
    C(Math.max(0.05, p.W - t - d.slot1), d.slotY, t, d.slot1, -d.slotY, p.H - t);
    const at = [d.dx, 0, 0], kW = p.hookW;
    return [
      { part: 1, tag: 'sectioned housing / slider track', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'thumb slider / actuator', geos: [A.cube(p.thumb, p.thumb, p.thumbH, d.xH + 3, -p.thumb, d.zBar + p.hookH)],
        at: at, stage: 1, jump: true, explode: [0, 0, p.H + 16] },
      { part: 3, tag: 'sliding hook / catch', geos: [
        A.cube(p.hookL, p.hookW, p.hookH, d.xH, -p.hookW, d.zBar),
        A.cube(p.hookT, p.hookW, p.zLip + p.hookT - d.zBar, d.nose - p.hookT, -p.hookW, d.zBar),
        A.cube(p.reach, p.hookW, p.hookT, d.nose, -p.hookW, p.zLip)],
        at: at, stage: 1, jump: true, explode: [[0, -p.D - 8, 0], [0, 0, p.H + 16]] },
      { part: 4, tag: 'lid keeper / under-hook lip', geos: [
        A.cube(p.engage, kW, p.keeperT, d.kL, -kW, p.zLip - p.keeperT),
        A.cube(p.keeperT, kW, p.keeperH, d.nose + p.reach, -kW, p.zLip - p.keeperT),
        A.cube(12, kW, 2.4, d.nose + p.reach, -kW, p.zLip - p.keeperT + p.keeperH)],
        at: [0, 0, 0], explode: [0, 0, 22] },
      { part: 5, tag: 'return spring envelope', geos: [
        A.cyl(p.springR, p.springR, Math.max(0.4, d.spring)).rotateY(Math.PI / 2)
          .translate(p.wall, -p.hookW / 2, d.zBar + p.hookH / 2)],
        at: [0, 0, 0], stage: 2, explode: [[16, 0, 0], [0, 0, 16]] }];
  }
  function elevation(svg, p, d) {
    const k = 6, X = x => 18 + (x + d.dx) * k, X0 = x => 18 + x * k, Z = z => 190 - z * k;
    const poly = (pts, tok, xf) => `<polygon points="${pts.map(([x, z]) => (xf || X)(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const state = p.s === 0 ? 'HELD · CLICK on close' : d.overlap > 0 ? 'sliding · ' + d.overlap.toFixed(2) + ' mm still over' : 'RELEASED';
    const tip = d.nose + p.reach + d.dx, dimY = 40;
    const engagement = d.overlap >= 0 ? d.overlap.toFixed(2) + ' mm overlap' : (-d.overlap).toFixed(2) + ' mm clear';
    svg.setAttribute('viewBox', '0 0 360 220');
    svg.innerHTML = `${poly(rect(0, 0, p.W, p.wall), '--p3', X0)}${poly(rect(0, p.wall, p.wall, p.H - p.wall), '--p3', X0)}
      ${poly(rect(p.W - p.wall, p.wall, p.wall, p.H - p.wall), '--p3', X0)}${poly(rect(0, p.H - p.wall, p.W, p.wall), '--p3', X0)}
      ${poly(rect(d.xH, d.zBar, p.hookL, p.hookH), '--p5')}${poly(rect(d.nose - p.hookT, d.zBar, p.hookT, p.zLip + p.hookT - d.zBar), '--p5')}
      ${poly(rect(d.nose, p.zLip, p.reach, p.hookT), '--p5')}${poly(rect(d.xH + 3, d.zBar + p.hookH, p.thumb, p.thumbH), '--p4')}
      ${poly(rect(d.kL, p.zLip - p.keeperT, p.engage, p.keeperT), '--p6', X0)}${poly(rect(d.nose + p.reach, p.zLip - p.keeperT, p.keeperT, p.keeperH), '--p6', X0)}
      ${poly(rect(p.wall, d.zBar + p.hookH / 2 - p.springR, Math.max(0.4, d.spring), 2 * p.springR), '--p1', X0)}
      <path d="M${X0(d.kL)} ${Z(p.zLip)} V${dimY - 4} M${X0(tip)} ${Z(p.zLip)} V${dimY - 4} M${X0(d.kL)} ${dimY} H${X0(tip)}" fill="none" stroke="var(--ink)" stroke-width=".7"/>
      <text x="${X0((d.kL + tip) / 2)}" y="${dimY - 8}" text-anchor="middle" font-size="10" fill="var(--ink)">${engagement}</text>
      <path d="M${X0(d.nose + p.reach + p.keeperT + 5)} ${Z(p.zLip)} v-24 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load +Z lid up · keeper lip top → hook underside · slide −X to release</text>
      <text x="8" y="212" font-size="9" fill="var(--ink)">${state} · ${engagement} · spring Ø${2 * p.springR} × ${d.spring.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Laptop lid latch', eyebrow: 'design-library / latches / laptop-lid-latch',
    blurb: 'A sliding hook in a track, pulled sideways out of a keeper in the lid. The thumb moves the hook itself — there is no plunger wedge.',
    meta: [['Row', 'L4-10'], ['Exemplar', '2000s ThinkPad / Inspiron'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z. The keeper lip\'s top bears on the hook underside. A real track must capture the slider against uplift; that restraint is omitted in this open section. The floor guides the slider but cannot oppose uplift.',
      '<b>Stroke.</b> s=0 the hook lip sits over the keeper. Stroke slides the hook −X until the lip is clear. The return spring is a length envelope behind the slider.',
      '<b>Click.</b> The hook snapping into the keeper on return (s=0). Release is quiet. overlapAt is engage/travel; clickAt is 0 so seating follows recapture.',
      '<b>Teaching pose.</b> The near wall is cut away and the roof is a slot the thumb and hook stand through, so the track, lip and keeper read at rest.',
      '<b>Mould / print.</b> Hook as a 2-plate slider in a track, PL through the channel profile, side action N. Print the housing cavity-up and the hook on its broad face. Housing --p3 Overture red PETG; thumb --p4 Overture white PETG; hook --p5 Overture green PETG; keeper --p6 Overture black PETG; spring --p1 Anycubic grey PETG display envelope.'
    ],
    public: {
      title: 'Laptop lid latch', eyebrow: 'Moraine Works / latches / laptop lid latch',
      blurb: 'Slide the hook sideways in its track and the lid keeper is free. Close the lid and the hook snaps back over the lip.',
      meta: [['Mechanism', 'sliding hook in a track'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a laptop lid shut. A hook in the base reaches over a lip in the lid; lifting the lid loads the hook underside.',
        '<b>How it releases.</b> Stroke slides the hook sideways off the lip. There is no push-button wedge — the thumb moves the hook itself.',
        '<b>The click.</b> The hook snapping over the keeper as the lid closes. Opening is quiet.',
        '<b>What you are looking at.</b> The near wall of the track is cut away and the roof is a slot, so the hook, spring and keeper lip are visible at rest. Explode slides the spring along the track, then lifts it through the slot.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Slides the hook sideways out of the lid keeper.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Track, roof slot and spring fit.', affects: 'all' },
      { key: 'engage', label: 'Seated overlap', min: 1, max: 10, step: 0.5, unit: ' mm', note: 'How much hook sits over the keeper at rest. Must stay below travel or it never releases.', affects: 'all' },
      { key: 'travel', label: 'Slide travel', min: 6, max: 14, step: 0.5, unit: ' mm', note: 'Must exceed seated overlap or the hook never leaves the keeper.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 220',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Hook-over', d.overlap.toFixed(2) + ' mm', (p.s === 0 && d.overlap < 2) || d.stuck ? 'warn' : 'ok'],
      ['Engagement / release', p.engage.toFixed(2) + ' mm seated; ' + (p.travel - p.engage).toFixed(2) + ' mm full-stroke margin', d.stuck ? 'warn' : 'ok'],
      ['Click vs overlap', d.stuck ? 'NEVER CLEARS' : 'return 1→0: overlap at ' + d.overlapAt.toFixed(2) + ', click at 0', d.stuck ? 'warn' : 'ok'],
      ['Hook vs keeper', p.s === 0 ? 'CLICK — hook reseated' : d.overlap > 0 ? 'releasing · ' + d.overlap.toFixed(2) + ' mm still over' : 'RELEASED · ' + (-d.overlap).toFixed(2) + ' mm clear', d.stuck ? 'warn' : 'ok'],
      ['Spring', 'Ø' + (2 * p.springR).toFixed(1) + ' × ' + d.spring.toFixed(2) + ' mm; bought, rate unknown', d.spring < 0.5 ? 'warn' : 'ok'],
      ['Load / land', '+Z lid lift · keeper lip top → hook underside', d.pops ? 'warn' : 'ok']
    ],
    works: { touch: [['sliding hook', 'lid keeper'], ['sliding hook', 'return spring']],
      moves: ['thumb slider', 'sliding hook', 'return spring'], stays: ['sectioned housing', 'lid keeper'] },
    parts: [
      { n: 1, name: 'Sectioned housing / slider track', tok: '--p3' },
      { n: 2, name: 'Thumb slider', tok: '--p4' },
      { n: 3, name: 'Sliding hook', tok: '--p5' },
      { n: 4, name: 'Lid keeper', tok: '--p6' },
      { n: 5, name: 'Return spring', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [25, -6, 11], span: 44, theta: 0.95, phi: 1.12 }
  });
})();
