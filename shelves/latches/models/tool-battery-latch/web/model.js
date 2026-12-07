// L1-12 — Makita 18 V / DeWalt 20 V slide pack; coupon, not a teardown.
// Two side buttons squeezed together retract two HOOKS off a rail rib; then the pack slides +X off.
// Load −Z (pack weight): female lips on dovetail flange bottoms. Hooks only stop +X slide-off.
// Load +X: hook +X face on rib −X face. Dovetails carry the weight; the hooks are the slide stop.
// clickAt 0 on return (hook over the rib); overlapAt ≈ .32 at defaults. Rigid hooks; bought spring.
// +Y pack wall omitted so both dovetails, both hooks and the rib land are visible at s=0.
// Both springs sit in open, floor-supported pockets; rear rail ports remain open during slide-off.
// Defaults: clr .20; squeeze 5; rib 3.2; pressEnd .50; travel 46. Force unknown.
// Explode withdraws rails/ribs along X, then buttons/hooks and springs through their side ports.
// Mould: button+hook one open-shut, hook land facing the PL, side action N; pack button-windows through.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, packL: 50, packW: 36, floor: 2.4, wall: 2.4, lip: 2.4, sideH: 9.4,
    railY: 10, neck: 4, flange: 8, railH: 6, railL: 40, railX: 5, plate: 2.4, zFl: 12,
    ribT: 3.2, ribW: 3.2, ribH: 4, ribX: 14, hookL: 7, btnW: 10, btnT: 4,
    squeeze: 5, pressEnd: 0.50, travel: 46, springL: 7, springW: 2.8, springH: 2.8, springZ: 5.2,
    exRail: 50, exLift: 22, exSide: 28, exSpring: 24 };
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const alongX = (pts, x0, len) => A.extrude(A.poly(pts.map(([y, z]) => [-z, y])), len).rotateY(Math.PI / 2).translate(x0, 0, 0);
  function railPts(sign, p) {
    const y0 = sign * p.railY, n2 = p.neck / 2, f2 = p.flange / 2, oh = f2 - n2;
    const zB = p.zFl, zN = p.zFl + oh, zT = p.zFl + p.railH;
    const yIn = y0 - sign * n2, yOut = y0 + sign * n2, yFi = y0 - sign * f2, yFo = y0 + sign * f2;
    return [[yIn, zT], [yIn, zN], [yFi, zB], [yFo, zB], [yOut, zN], [yOut, zT]];
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), press = p.squeeze * Math.min(1, p.s / p.pressEnd);
    const need = p.ribW + c, overlapAt = p.pressEnd * Math.min(1, need / p.squeeze);
    const slide = p.s <= p.pressEnd ? 0 : p.travel * (p.s - p.pressEnd) / (1 - p.pressEnd);
    const zLip = p.zFl - c, sx = p.ribX + p.ribT + 1;
    const yb = p.railY + p.flange / 2 + c + p.ribW;
    return { c, press, need, overlapAt, clickAt: 0, slide, zLip, lip0: zLip - p.lip,
      falseClick: overlapAt <= 0 || overlapAt >= p.pressEnd,
      clearY: press - need, spring: Math.max(0.4, p.springL - press),
      sx0: sx, sx1: sx + p.springW, px0: sx - c, px1: sx + p.springW + c,
      pz0: p.springZ - c, pz1: p.springZ + p.springH + c, ySeat: -yb + p.springL };
  }
  function packGeos(p, d) {
    const W = p.packW / 2, t = p.wall, L = p.packL, f = p.floor, y0 = -W, y1 = -W + t;
    const portOuter = p.railY + p.flange / 2 + d.c, portInner = p.railY - p.flange / 2 - d.c;
    // The rear bulkhead ends below the rails, with posts between/outside the two through ports.
    const g = [box(0, L, -W, W, 0, f), box(0, t, -W, W, f, d.zLip),
      ...[[-W, -portOuter], [-portInner, portInner], [portOuter, W]].map(([a, b]) =>
        box(0, t, a, b, d.zLip, p.zFl + p.ribH)),
      box(t, d.px0, y0, y1, f, p.sideH), box(d.px1, L, y0, y1, f, p.sideH)];
    if (d.pz0 > f + 0.2) g.push(box(d.px0, d.px1, y0, y1, f, d.pz0));
    for (const s of [-1, 1]) {
      // Three walls surround each spring's full working envelope; the outward end and roof are open.
      const seat = -s * d.ySeat, end = s * (W - t), stop = seat - s * t;
      g.push(box(d.px0 - t, d.px0, Math.min(seat, end), Math.max(seat, end), f, d.pz1),
        box(d.px1, d.px1 + t, Math.min(seat, end), Math.max(seat, end), f, d.pz1),
        box(d.px0, d.px1, Math.min(seat, stop), Math.max(seat, stop), f, d.pz1));
      const a = s * p.railY - p.flange / 2 + d.c, b = s * p.railY + p.flange / 2 - d.c;
      // Interrupt the lip at the button window, including its inward squeeze travel.
      for (const [x0, x1] of [[t, p.ribX - 2 - d.c], [p.ribX - 2 + p.btnW + d.c, L]])
        g.push(box(x0, x1, Math.min(a, b), Math.max(a, b), d.lip0, d.zLip));
    }
    return g;
  }
  function pieces(p, d) {
    const rails = [alongX(railPts(1, p), p.railX, p.railL), alongX(railPts(-1, p), p.railX, p.railL),
      box(p.railX, p.railX + p.railL, -p.railY - p.neck / 2, p.railY + p.neck / 2,
        p.zFl + p.railH, p.zFl + p.railH + p.plate)];
    const out = [
      { part: 1, tag: 'pack housing / sectioned female dovetails', geos: packGeos(p, d),
        at: [d.slide, 0, 0], explode: [0, 0, 0] },
      { part: 6, tag: 'tool dovetail rails / weight path', geos: rails, at: [0, 0, 0],
        explode: [[p.exRail, 0, 0], [0, 0, p.exLift]] }
    ];
    for (const sg of [-1, 1]) {
      const y0 = sg * (p.railY + p.flange / 2 + d.c), y1 = y0 + sg * p.ribW, yb0 = y1, yb1 = y1 + sg * p.btnT;
      const h0 = Math.min(y0, y1), h1 = Math.max(y0, y1), b0 = Math.min(yb0, yb1), b1 = Math.max(yb0, yb1);
      const seat = yb0 - sg * p.springL, inner = yb0 - sg * d.press;
      out.push(
        { part: 4, tag: 'rail rib / keeper', geos: [box(p.ribX, p.ribX + p.ribT, h0, h1, p.zFl, p.zFl + p.ribH)],
          at: [0, 0, 0], explode: [[p.exRail, 0, 0], [0, 0, p.exLift]] },
        { part: 2, tag: 'side button / actuator', geos: [box(p.ribX - 2, p.ribX - 2 + p.btnW, b0, b1, p.zFl - 2, p.zFl + p.ribH),
          box(d.sx0, d.sx1, b0, b1, p.springZ, p.zFl - 2)],
          at: [d.slide, -sg * d.press, 0], stage: 1, explode: [[0, sg * p.exSide, 0], [0, 0, p.exLift]] },
        { part: 3, tag: 'hook / catch', geos: [box(p.ribX - d.c - p.hookL, p.ribX - d.c, h0, h1, p.zFl, p.zFl + p.ribH)],
          at: [d.slide, -sg * d.press, 0], stage: 1, explode: [[0, sg * p.exSide, 0], [0, 0, p.exLift]] },
        { part: 5, tag: 'return spring envelope', geos: [box(d.sx0, d.sx1,
          Math.min(seat, inner), Math.max(seat, inner), p.springZ, p.springZ + p.springH)],
          at: [d.slide, 0, 0], stage: 2, explode: [[0, sg * p.exSpring, 0], [0, 0, p.exLift]] }
      );
    }
    return out;
  }
  function elevation(svg, p, d) {
    const k = 3.5, Y = y => 168 + y * k, Z = z => 205 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([y, z]) => Y(y).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (y, z, w, h, tok) => poly([[y, z], [y + w, z], [y + w, z + h], [y, z + h]], tok);
    const W = p.packW / 2, py = sg => -sg * d.press;
    const hk = sg => { const y0 = sg * (p.railY + p.flange / 2 + d.c) + py(sg); return rect(y0, p.zFl, sg * p.ribW, p.ribH, '--p5'); };
    const rb = sg => { const y0 = sg * (p.railY + p.flange / 2 + d.c); return rect(y0, p.zFl, sg * p.ribW, p.ribH, '--p6'); };
    const spr = sg => {
      const yb0 = sg * (p.railY + p.flange / 2 + d.c + p.ribW);
      const seat = yb0 - sg * p.springL, inner = yb0 - sg * d.press;
      return rect(Math.min(seat, inner), p.springZ, Math.abs(seat - inner), p.springH, '--p1');
    };
    const state = d.clearY < 0 ? 'HOLDING · hooks on ribs' : (p.s >= p.pressEnd ? 'RELEASED · pack +X' : 'hooks clear · not yet sliding');
    svg.setAttribute('viewBox', '0 0 340 230');
    svg.innerHTML = `${rect(-W, 0, p.packW, p.floor, '--p3')}${rect(-W, p.floor, p.wall, p.sideH - p.floor, '--p3')}
      ${rect(-W + p.packW - p.wall, p.floor, p.wall, p.sideH - p.floor, '--p3')}
      ${[-1, 1].map(sg => { const a = sg * p.railY - p.flange / 2 + d.c; return rect(a, d.lip0, p.flange - 2 * d.c, p.lip, '--p3'); }).join('')}
      ${[-1, 1].map(sg => poly(railPts(sg, p), '--p7')).join('')}
      ${rb(1)}${rb(-1)}${hk(1)}${hk(-1)}${spr(1)}${spr(-1)}
      <path d="M${Y(0)} ${Z(-3)} v10 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">YZ at the rib · load ↓ −Z on dovetails · hooks only stop +X</text>
      <text x="8" y="222" font-size="9" fill="var(--ink)">${state} · Y-clear ${d.clearY.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Tool battery-pack latch', eyebrow: 'design-library / latches / tool-battery-latch',
    blurb: 'Squeeze both side buttons and two hooks leave a rail rib; the pack then slides off. Dovetail rails carry the weight.',
    meta: [['Row', 'L1-12'], ['Exemplar', 'Makita 18 V / DeWalt 20 V slide pack'], ['Force', 'unknown']],
    how: [
      '<b>Two load paths.</b> Pack weight −Z sits on the dovetail flanges (female lips under the male rails). The hooks only stop +X slide-off: hook +X face on rib −X face. Force unknown.',
      '<b>Stroke.</b> 0–0.5 squeezes both buttons inward and retracts the hooks off the ribs. After they clear, 0.5–1 slides the pack +X off the rails.',
      '<b>Click.</b> Hook snapping over the rib on return (1→0). overlapAt is when the last Y-overlap is lost on the way out; clickAt is 0 after overlap returns.',
      '<b>Teaching pose.</b> The +Y pack wall is omitted so both dovetails, both hooks and the rib land are visible at s=0. Each spring sits between floor-supported cheeks and a stop. Rear bulkhead ports let the rails pass through during release. Explode withdraws rails and ribs together before opening the button and spring pockets.',
      '<b>Print / mould.</b> Pack cavity-up; buttons on the outer face. Button+hook is one open-shut moulding, hook land facing the PL, side action N. Buy the springs; the cubes are length envelopes.',
      '<b>Colour.</b> Pack --p3 Overture red PETG; buttons --p4 Overture white PETG; hooks --p5 Overture green PETG; ribs --p6 Anycubic clear PETG; springs --p1 Anycubic grey PETG; rails --p7 Overture black PETG.'
    ],
    public: {
      title: 'Tool battery latch', eyebrow: 'Moraine Works / latches / tool battery latch',
      blurb: 'Squeeze two side buttons; two hooks leave a rib; the pack slides off its dovetail rails. The rails carry the weight.',
      meta: [['Mechanism', 'paired hooks off a rail rib'], ['Force', 'unmeasured']],
      how: [
        '<b>What carries the weight.</b> The dovetail rails. Female lips under the flanges take the pack’s weight. The hooks only stop the pack sliding off.',
        '<b>Release.</b> Squeeze both buttons toward each other. The hooks retract off the rail ribs; then the pack slides off the rails.',
        '<b>The click.</b> Each hook snapping over its rib on the way on. If the two sides do not clear together, one hook is still holding.',
        '<b>What you are looking at.</b> The near pack wall is cut away so the dovetails, the ribs and both hooks are visible. Both springs sit in open pockets, and the rear bulkhead has through openings for the rails. Explode withdraws the rails and ribs together before removing the buttons and springs.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — squeeze, then slide off', min: 0, max: 1, step: 0.01, note: 'First half retracts both hooks off the ribs; second half slides the pack off the rails.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.40, step: 0.05, unit: ' mm', note: 'Dovetail running fit, hook-to-rib gap and lip-to-flange gap.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 340 230',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Hook vs rib Y', d.clearY >= 0 ? ('clear ' + d.clearY.toFixed(2) + ' mm') : ('overlap ' + (-d.clearY).toFixed(2) + ' mm'),
        p.s >= p.pressEnd && d.clearY < 0 ? 'warn' : 'ok'],
      ['Pack slide', d.slide.toFixed(1) + ' mm +X', p.s === 1 && d.slide <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — still on the rib when the pack moves'
        : 'return 1→0: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Seat impact', d.falseClick ? 'FALSE CLICK' : (p.s === 0 ? 'CLICK — hooks over the ribs' : 'quiet while squeezing / sliding'), d.falseClick ? 'warn' : 'ok'],
      ['Load / land', '−Z on dovetail flanges · +X stop is hook on rib · force unknown', '']
    ],
    works: { touch: [['hook / catch', 'rail rib'], ['pack housing', 'tool dovetail']], moves: ['pack housing', 'side button', 'hook / catch'], stays: ['tool dovetail', 'rail rib'] },
    parts: [
      { n: 1, name: 'Pack housing — female dovetails', tok: '--p3', qty: 1 },
      { n: 2, name: 'Side buttons', tok: '--p4', qty: 2 },
      { n: 3, name: 'Hooks — integral with buttons', tok: '--p5', qty: 2 },
      { n: 4, name: 'Rail ribs / keepers', tok: '--p6', qty: 2 },
      { n: 5, name: 'Return springs', tok: '--p1', qty: 2 },
      { n: 6, name: 'Dovetail rails — weight path', tok: '--p7', qty: 2 }
    ].map(x => ({ status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [28, 2, 10], span: 78, theta: 0.70, phi: 1.05 }
  });
})();
