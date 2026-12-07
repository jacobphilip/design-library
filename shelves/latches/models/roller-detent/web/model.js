// L5-13 — cupboard roller catch; two bought rollers, bought springs. Coupon, not a teardown.
// Strike plate spreads the rollers as it passes, then they close behind the head onto the neck.
// Stroke pulls the door +X; rollers ride the reverse ramp, spread, then drop off the back.
// Load +X (door pull): head back-taper → rollers → well walls. Springs resist cam-out.
// Click: rollers returning onto the neck on close; clickAt 0. overlapAt = last s still on the head.
// Roller centre is solved from the strike offset every frame, so contact cannot become a gap.
// Defaults: clr .20; Ø7 rollers; neck/head half-widths 2/4.5 mm; contact display gap .05 mm.
// Choice: Ø5.6 bought-spring envelopes, forward in the wells; lengths track stroke, no flexure.
// Rest: rear bridge at Y -10…-8 stops both rollers at centre ±4.75 mm; strike at Y -3.5…0.
// Teaching: +Y wall omitted; strike in front of the stop. Default clickAt 0, overlapAt ~.58.
// Mould: 2-plate, PL through open +Y face, no side action; BUY rollers/springs, none in shop.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, r: 3.5, headW: 4.5, neckW: 2, headL: 10, back: 4, flat: 2,
    neckL: 4, lead: 6, travel: 18, rx: 15, W: 38, D: 12, H: 42, wall: 2.4, rollL: 10,
    springR: 2.8, stopDepth: 2, rest: 1.2, doorT: 3, doorH: 14, stY: 3.5, zM: 21, gap: 0.05 };
  function profile(p) {
    return [[-p.headL, 0], [-p.headL + p.back, p.headW], [-p.headL + p.back + p.flat, p.headW],
      [0, p.neckW], [p.neckL, p.neckW], [p.neckL + p.lead, 0]];
  }
  function rollerZ(p, shift) {
    const pts = profile(p), r = p.r, q = -shift;
    let z = p.r + p.rest;
    for (let i = 1; i < pts.length; i++) {
      const [xa, za] = pts[i - 1], [xb, zb] = pts[i];
      const lo = Math.max(Math.min(xa, xb), q - r), hi = Math.min(Math.max(xa, xb), q + r);
      if (lo > hi) continue;
      const m = (zb - za) / (xb - xa || 1e-9);
      // ⭐⭐ SIGN — 2026-09-19. This read `q - m * r / ...` and that is the wrong side.
      // For a circle of radius r resting on a line of slope m, the inward normal from the
      // centre to the line is (m, -1)/sqrt(1+m^2), so the contact sits at q + m*r/sqrt(1+m^2).
      // With the minus sign the solver looked for contact on the far side of the centre,
      // fell off the end of the ramp segment, clamped to the vertex, and seated the roller
      // 0.63 mm too low — 0.53 mm INSIDE the ramp behind it. That is the whole of this
      // model's 4 interpenetrations, and the header's claim that "contact cannot become a
      // gap" was true only because it had become an overlap instead.
      const t = Math.max(lo, Math.min(hi, q + m * r / Math.sqrt(1 + m * m)));
      z = Math.max(z, za + m * (t - xa) + Math.sqrt(Math.max(0, r * r - (t - q) ** 2)));
    }
    return z + p.gap;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), shift = p.s * p.travel, zC = rollerZ(p, shift);
    const zRest = p.r + p.rest + p.gap;
    let lo = 0, hi = 1;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (rollerZ(p, mid * p.travel) > zRest + 0.08) lo = mid; else hi = mid; }
    const overlapAt = hi, clickAt = 0;
    return { c, shift, zC, zRest, overlapAt, clickAt, falseClick: false,
      ang: -shift / p.r, riding: zC > zRest + 0.08, stuck: overlapAt > 0.97,
      noDetent: p.neckW >= p.headW - 0.2, winLo: p.zM - 8, winHi: p.zM + 8,
      stopLo: p.zM - zRest + p.r, stopHi: p.zM + zRest - p.r,
      cheekLo: p.zM - p.headW - 0.5, cheekHi: p.zM + p.headW + 0.5,
      stopGap: zC - zRest, headClear: shift - p.headL - p.r,
      wellL: p.rx - p.r - c - p.wall, wellR: p.rx + p.r + c,
      wellX0: p.rx - p.r - c, wellX1: p.rx + p.r + c,
      sTop: p.H - p.wall - (p.zM + zC + p.r), sBot: p.zM - zC - p.r - p.wall };
  }
  function pieces(p, d) {
    const t = p.wall, y0 = -p.D, body = [];
    const C = (w, h, z, x, y, zz) => { if (w > 0.05 && h > 0.05 && z > 0.05) body.push(A.cube(w, h, z, x, y, zz)); };
    C(p.W, p.D, t, 0, y0, 0);
    C(p.W, p.D, t, 0, y0, p.H - t);
    C(d.wellX0, t, p.H - 2 * t, 0, y0, t);
    C(p.W - d.wellX1, t, p.H - 2 * t, d.wellX1, y0, t);
    C(t, p.D, p.H - 2 * t, 0, y0, t);
    C(t, p.D, d.winLo - t, p.W - t, y0, t);
    C(t, p.D, p.H - t - d.winHi, p.W - t, y0, d.winHi);
    const cLo = d.cheekLo, cHi = d.cheekHi;
    C(t, p.D, cLo - t, d.wellL, y0, t);
    C(t, p.D, p.H - t - cHi, d.wellL, y0, cHi);
    C(t, p.D, cLo - t, d.wellR, y0, t);
    C(t, p.D, p.H - t - cHi, d.wellR, y0, cHi);
    // Rear bridge and its roots close the inward ends of the wells at the roller backs.
    // The strike occupies y = -stY…0, in front of this solid rest stop.
    C(t, p.stopDepth, cHi - cLo, d.wellL, -p.rollL, cLo);
    C(t, p.stopDepth, cHi - cLo, d.wellR, -p.rollL, cLo);
    C(d.wellX1 - d.wellX0, p.stopDepth, d.stopHi - d.stopLo, d.wellX0, -p.rollL, d.stopLo);
    const u = profile(p), full = u.concat(u.slice(1, -1).reverse().map(([x, z]) => [x, -z]));
    const strike = [
      A.extrude(A.poly(full), p.stY).rotateX(Math.PI / 2).translate(0, 0, p.zM),
      A.cube(p.doorT, 8, p.doorH, p.neckL + p.lead, -8, p.zM - p.doorH / 2)];
    const roll = sign => A.cyl(p.r, p.r, p.rollL).rotateX(-Math.PI / 2).rotateY(d.ang).translate(0, -p.rollL, 0);
    const zU = p.zM + d.zC, zL = p.zM - d.zC, yS = -p.springR;
    return [
      { part: 1, tag: 'sectioned housing / roller wells', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'strike plate / door', geos: strike, at: [p.rx + d.shift, 0, 0], stage: 1, explode: [p.travel + 16, 0, 0] },
      { part: 3, tag: 'upper bought roller', geos: [roll(1)], at: [p.rx, 0, zU], stage: 2, explode: [0, 18, 0] },
      { part: 3, tag: 'lower bought roller', geos: [roll(-1)], at: [p.rx, 0, zL], stage: 2, explode: [0, 18, 0] },
      { part: 5, tag: 'upper bought spring', geos: [A.cyl(p.springR, p.springR, Math.max(0.5, d.sTop), p.rx, yS, zU + p.r)],
        at: [0, 0, 0], explode: [0, 20, 0] },
      { part: 5, tag: 'lower bought spring', geos: [A.cyl(p.springR, p.springR, Math.max(0.5, d.sBot), p.rx, yS, p.wall)],
        at: [0, 0, 0], explode: [0, 20, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 3.1, X = x => 22 + x * k, Z = z => 200 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const sh = profile(p).map(([x, z]) => [p.rx + d.shift + x, p.zM + z]);
    const sl = profile(p).map(([x, z]) => [p.rx + d.shift + x, p.zM - z]).reverse();
    const state = p.s === 0 ? 'HELD · CLICK on close' : d.riding ? 'rollers spreading on the head' : 'RELEASED · rollers returned';
    svg.setAttribute('viewBox', '0 0 360 220');
    svg.innerHTML = `${poly(rect(0, 0, p.W, p.wall), '--p3')}${poly(rect(0, p.H - p.wall, p.W, p.wall), '--p3')}
      ${poly(rect(0, p.wall, p.wall, p.H - 2 * p.wall), '--p3')}${poly(rect(p.W - p.wall, p.wall, p.wall, d.winLo - p.wall), '--p3')}
      ${poly(rect(p.W - p.wall, d.winHi, p.wall, p.H - p.wall - d.winHi), '--p3')}
      ${[d.wellL, d.wellR].map(x => poly(rect(x, p.wall, p.wall, p.H - 2 * p.wall), '--p3')).join('')}
      ${poly(rect(d.wellX0, d.stopLo, d.wellX1 - d.wellX0, d.stopHi - d.stopLo), '--p3')}
      ${poly(sh.concat(sl), '--p4')}
      <circle cx="${X(p.rx)}" cy="${Z(p.zM + d.zC)}" r="${p.r * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".4"/>
      <circle cx="${X(p.rx)}" cy="${Z(p.zM - d.zC)}" r="${p.r * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".4"/>
      ${poly(rect(p.rx - p.springR, p.zM + d.zC + p.r, 2 * p.springR, Math.max(0.5, d.sTop)), '--p1')}
      ${poly(rect(p.rx - p.springR, p.wall, 2 * p.springR, Math.max(0.5, d.sBot)), '--p1')}
      <path d="M${X(p.W + 4)} ${Z(p.zM)} h10 m-4,-3 l4,3 l-4,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · pull door +X · head back-taper → rollers → well walls</text>
      <text x="8" y="212" font-size="9" fill="var(--ink)">${state} · zC ${d.zC.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Roller detent', eyebrow: 'design-library / latches / roller-detent',
    blurb: 'Two sprung rollers pinch a strike plate. The plate spreads them, they close behind its head, and pulling the door spreads them again to release.',
    meta: [['Row', 'L5-13'], ['Exemplar', 'cupboard roller catch'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Door pull +X. The head\'s back taper bears on the rollers; the rollers dump that into the well walls. Springs resist cam-out. Holding force is unknown.',
      '<b>Stroke.</b> s=0 the rollers sit on the neck, behind the head. Stroke pulls the strike +X: they climb the reverse ramp, spread, then drop off the back and return to the rest stops.',
      '<b>Click.</b> Rollers returning onto the neck as the door closes (s=0). overlapAt is the last opening fraction still riding the head. Roller centres are solved from the strike offset, so the contact is not a guessed gap.',
      '<b>Teaching pose.</b> The near wall is cut away; a bridge at the back of the wells stops the returned rollers on its top and bottom faces. The strike passes in front of it. The wells and strike window are real openings. Bought springs use Ø5.6 mm cylindrical display envelopes; length follows compression, rate unknown.',
      '<b>Mould / print.</b> Housing 2-plate around the wells, PL through the section, side action N. Print the housing on its section face. Buy the rollers and springs — none recorded in the shop. Housing --p3 Overture red PETG; strike --p4 Overture white PETG; rollers --p5 Overture green PETG display stand-ins; springs --p1 Anycubic grey PETG display envelopes.'
    ],
    public: {
      title: 'Roller catch', eyebrow: 'Moraine Works / latches / roller detent',
      blurb: 'Two spring-loaded rollers close behind a strike plate. Pull the door and they spread to let it go.',
      meta: [['Mechanism', 'twin roller detent'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A cupboard door catch. The strike on the door spreads two rollers, which then close behind the head and hold.',
        '<b>How it releases.</b> Stroke pulls the door. The head\'s back taper spreads the rollers until the plate is free; the springs then return them.',
        '<b>The click.</b> The rollers dropping back onto the neck as the door closes. Opening is the same geometry in reverse.',
        '<b>What you are looking at.</b> The near wall is cut away; a bridge at the back of the wells stops the returned rollers. The strike passes in front of it. Both bought springs are shown as cylindrical envelopes whose lengths follow compression; both rollers are bought parts.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Pulls the door and strike +X. Rollers spread on the head, then return.', affects: 'all' },
      { key: 'clr', label: 'Well clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Running fit of each roller in its well.', affects: 'all' },
      { key: 'headW', label: 'Head half-width', min: 2.5, max: 7, step: 0.25, unit: ' mm', note: 'Peak the rollers must climb. If this falls to the neck, there is no detent.', affects: 'all' },
      { key: 'neckW', label: 'Neck half-width', min: 0.8, max: 4, step: 0.2, unit: ' mm', note: 'Where the rollers sit at rest, behind the head.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 220',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Roller spread', 'centre ±' + d.zC.toFixed(2) + ' mm from midline', 'ok'],
      ['Rest stop', d.stopGap.toFixed(2) + ' mm to well face' + (d.stopGap < 0.001 ? ' — bearing on bridge' : ''), 'ok'],
      ['Head clearance', d.headClear > 0 ? d.headClear.toFixed(2) + ' mm past roller envelope' : 'head still within roller envelope', p.s === 1 && d.headClear <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.stuck ? 'NEVER CLEARS the head' : 'return 1→0: overlap at ' + d.overlapAt.toFixed(2) + ', click at 0', d.stuck || d.noDetent ? 'warn' : 'ok'],
      ['Rollers', p.s === 0 ? 'CLICK — seated on the neck' : d.riding ? 'spreading on the head' : 'RELEASED — returned to rest', d.noDetent ? 'warn' : 'ok'],
      ['Detent', d.noDetent ? 'NO DETENT — neck ≥ head' : 'head ' + p.headW.toFixed(2) + ' mm over neck ' + p.neckW.toFixed(2) + ' mm', d.noDetent ? 'warn' : 'ok'],
      ['Springs', 'Ø' + (2 * p.springR).toFixed(1) + ' mm envelope; upper ' + d.sTop.toFixed(1) + ' / lower ' + d.sBot.toFixed(1) + ' mm; rate unknown', d.sTop < 0.5 || d.sBot < 0.5 ? 'warn' : 'ok'],
      ['Load / land', '+X door pull · head taper → rollers → well walls', d.noDetent ? 'warn' : 'ok']
    ],
    works: { touch: [['upper bought roller', 'strike plate'], ['lower bought roller', 'strike plate'],
      { a: 'upper bought roller', b: 'sectioned housing', s: 1 },
      { a: 'lower bought roller', b: 'sectioned housing', s: 1 },
      ['upper bought spring', 'upper bought roller'], ['lower bought spring', 'lower bought roller'],
      ['upper bought spring', 'sectioned housing'], ['lower bought spring', 'sectioned housing']],
      moves: ['upper bought roller', 'lower bought roller', 'strike plate', 'upper bought spring', 'lower bought spring'],
      stays: ['sectioned housing'] },
    parts: [
      { n: 1, name: 'Sectioned housing / roller wells', tok: '--p3', qty: 1 },
      { n: 2, name: 'Strike plate / door', tok: '--p4', qty: 1 },
      { n: 3, name: 'Bought rollers', tok: '--p5', qty: 2 },
      { n: 5, name: 'Bought springs', tok: '--p1', qty: 2 }
    ].map(x => ({ status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [18, -4, 21], span: 64, theta: 0.9, phi: 1.15 }
  });
})();
