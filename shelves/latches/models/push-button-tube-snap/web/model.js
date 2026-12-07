// L1-13 / L5-04 — sprung button through a tube window; tent / trekking pole exemplar.
// Choice: coupon, squared through-windows, separate flanged plunger and bought spring.
// Review 1: an inner-tube button springs through the outer-tube hole to lock axial travel.
// Review 2: both tubes need empty bores/windows; one button includes its catch and flange.
// Review 3: press -X, then withdraw +Z; enlarged bore accommodates flange and spring travel.
// Review 4: +Z inner load passes through its lower window edge, shank, outer upper rim.
// Review 5: return 1→0 gains radial overlap at ~0.46; clickAt=0 is flange seating afterward.
// Review 6: one-piece closed tubes need radial tooling with axial cores; not open-shut.
// Alternative split shells: side action N, PL in YZ through axis, off +X window lands (L7-02/03).
// Review 7: replaced ambiguous annuli, reversed cylinders, split button and false grip copy.
// Kept press-then-slide operation, 2.2 mm proud default, unknown force; no flexure claimed.
// Spring is a length envelope, not a force model; tubes 0.20 mm/face, round floor 0.05.
// Report kept here and in response: the requested report path conflicts with one-file-only.
(function () {
  const A = Atlas, TAU = Math.PI * 2;
  const P = { s: 0, clr: 0.20, proud: 2.2, ro: 11, wall: 1.8, inWall: 1.2,
    outL: 36, inL: 58, zOut: 10, btnR: 2.3, flangeT: 1.4, flangeR: 3.2,
    springR: 1.15, seatR: 1.4, travel: 26, pressEnd: 0.5, facets: 96 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(0.05, p.clr), f = Math.cos(Math.PI / p.facets);
    const riO = p.ro - p.wall, roI = riO - c, riI = roI - p.inWall;
    const port = p.btnR + c, zW = p.zOut + p.outL / 2;
    const guide = Math.sqrt((riI * f) ** 2 - p.flangeR ** 2) - c;
    const xFl = guide - p.flangeT, xSeat = -Math.sqrt((riI * f) ** 2 - p.seatR ** 2) + c;
    const limit = Math.sqrt((riO * f) ** 2 - p.btnR ** 2);
    const target = Math.sqrt((roI * f - c) ** 2 - p.btnR ** 2);
    const pressMax = p.ro + p.proud - target, press = pressMax * clamp(p.s / p.pressEnd);
    const slide = p.travel * clamp((p.s - p.pressEnd) / (1 - p.pressEnd));
    const tip = p.ro + p.proud - press, spring = xFl - press - xSeat;
    const overlapAt = p.pressEnd * (p.ro + p.proud - limit) / pressMax, clickAt = 0;
    return { c, f, riO, roI, riI, port, zW, guide, xFl, xSeat, press, slide, tip, spring,
      overlapAt, clickAt, falseClick: clickAt >= overlapAt, proudNow: tip - p.ro,
      boreGap: riO * f - Math.hypot(tip, p.btnR),
      endGap: zW + slide - p.btnR - (p.zOut + p.outL),
      engagement: Math.max(0, Math.min(p.wall, tip - riO)),
      flangeGap: riI * f - Math.hypot(xFl - press, p.flangeR) };
  }
  // Explicit wall polygons: no hole contours, filled cylinders, or concealed bore solids.
  function wallArc(ro, ri, a0, a1, z, h, n) {
    const count = Math.ceil((a1 - a0) / (TAU / n)), pts = [];
    for (let i = 0; i <= count; i++) {
      const a = a0 + (a1 - a0) * i / count; pts.push([ro * Math.cos(a), ro * Math.sin(a)]);
    }
    for (let i = count; i >= 0; i--) {
      const a = a0 + (a1 - a0) * i / count; pts.push([ri * Math.cos(a), ri * Math.sin(a)]);
    }
    return A.extrude(A.poly(pts), h, z);
  }
  function tubeWin(ro, ri, z0, h, zW, port, n) {
    const a = Math.asin(port / ri), lo = zW - port, hi = zW + port, g = [];
    for (let i = 0; i < 4; i++) {
      const b = i * TAU / 4, e = (i + 1) * TAU / 4;
      g.push(wallArc(ro, ri, b, e, z0, lo - z0, n));
      g.push(wallArc(ro, ri, b, e, hi, z0 + h - hi, n));
      g.push(wallArc(ro, ri, Math.max(b, a), Math.min(e, TAU - a), lo, hi - lo, n));
    }
    return g;
  }
  function alongX(r, h, x, n) {
    const pts = Array.from({ length: n }, (_, i) => [r * Math.cos(TAU * i / n), r * Math.sin(TAU * i / n)]);
    return A.extrude(A.poly(pts), h).rotateY(Math.PI / 2).translate(x, 0, 0);
  }
  function pieces(p, d) {
    const z = d.zW + d.slide, ez = p.inL + p.outL, f = p.flangeR, q = d.port;
    const inner = tubeWin(d.roI, d.riI, 0, p.inL, d.zW, q, p.facets);
    const depth = Math.sqrt(d.roI ** 2 - f ** 2) - d.guide;
    // Flat guide lands retain the flange and carry the shank load into the inner tube.
    inner.push(A.cube(depth, 2 * f, f - q, d.guide, -f, d.zW - f),
      A.cube(depth, 2 * f, f - q, d.guide, -f, d.zW + q),
      A.cube(depth, f - q, 2 * q, d.guide, -f, d.zW - q),
      A.cube(depth, f - q, 2 * q, d.guide, q, d.zW - q));
    const seatBack = -Math.sqrt(d.roI ** 2 - p.seatR ** 2) + d.c;
    inner.push(A.cube(d.xSeat - seatBack, 2 * p.seatR, 2 * p.seatR,
      seatBack, -p.seatR, d.zW - p.seatR));
    return [
      { part: 1, tag: 'outer tube / open bore and window',
        geos: tubeWin(p.ro, d.riO, p.zOut, p.outL, d.zW, q, p.facets), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'one button / flange, shank and thumb face',
        geos: [alongX(f, p.flangeT, d.xFl, p.facets), alongX(p.btnR, p.ro + p.proud - d.guide, d.guide, p.facets)],
        at: [-d.press, 0, z], jump: true, explode: [[-p.ro, 0, 0], [0, 0, ez], [p.ro * 3, 0, 0]] },
      { part: 3, tag: 'inner tube / guide and spring seat', geos: inner,
        at: [0, 0, d.slide], stage: 1, explode: [0, 0, ez] },
      { part: 4, tag: 'spring length envelope', geos: [alongX(p.springR, d.spring, d.xSeat, p.facets)],
        at: [0, 0, z], jump: true, explode: [[0, 0, ez], [-p.ro * 3, 0, 0]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.25, X = x => 155 + x * k, Z = z => 208 - z * k;
    const box = (x, z, w, h, tok) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const tube = (ro, ri, z0, h, zw, tok) => box(-ro, z0, ro - ri, h, tok) +
      box(ri, z0, ro - ri, zw - d.port - z0, tok) + box(ri, zw + d.port, ro - ri, z0 + h - zw - d.port, tok);
    const z = d.zW + d.slide, q = d.port, f = p.flangeR;
    svg.setAttribute('viewBox', '0 0 320 230');
    svg.innerHTML = `<g>
      ${tube(p.ro, d.riO, p.zOut, p.outL, d.zW, '--p3')}
      ${tube(d.roI, d.riI, d.slide, p.inL, z, '--p6')}
      ${box(d.guide, z - f, d.riI - d.guide, f - q, '--p6')}
      ${box(d.guide, z + q, d.riI - d.guide, f - q, '--p6')}
      ${box(-d.roI, z - p.seatR, d.xSeat + d.roI, 2 * p.seatR, '--p6')}
      ${box(d.guide - d.press, z - p.btnR, p.ro + p.proud - d.guide, 2 * p.btnR, '--p4')}
      ${box(d.xFl - d.press, z - f, p.flangeT, 2 * f, '--p4')}
      ${box(d.xSeat, z - p.springR, d.spring, 2 * p.springR, '--p1')}
      <path d="M${X(0)} ${Z(p.inL + d.slide - 8)} v-14 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load +Z · shank against upper window rim</text>
      <text x="8" y="222" font-size="9" fill="var(--ink)">proud ${d.proudNow.toFixed(2)} mm · ${p.s < d.overlapAt ? 'ENGAGED' : 'RELEASED'}</text>
    </g>`;
  }
  Atlas.run({
    title: 'Push-button tube snap', eyebrow: 'design-library / latches / push-button-tube-snap',
    blurb: 'A sprung button on an inner tube pops through an outer window. Press below the bore, then slide the tube out. The shank bears on the window rim.',
    meta: [['Row', 'L1-13'], ['Exemplar', 'tent pole / trekking pole'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Axial pull +Z passes from the inner guide’s lower edge through the button shank to the outer window’s upper rim. Proud height gives thumb access; wall overlap provides engagement.',
      '<b>Stroke.</b> 0–0.5 presses inward along −X with room for the flange and spring; 0.5–1 withdraws along +Z. Keep pressing while withdrawing. The tubes still telescope at full stroke, but the catch is past the outer end.',
      '<b>Click.</b> Return 1→0 aligns the windows, then releases the button. Overlap precedes the flange seating at 0 (L5-04 pin snap). Spring length tracks travel; rate and force are unknown.',
      '<b>Assembly and tooling.</b> Feed the spring and flanged button through the inner tube end. Closed moulded tubes need radial window tooling and axial cores. Split shells can use an axial YZ parting plane with drafted shutoffs, away from the +X bearing lands.',
      '<b>Print.</b> Prototype tubes as axial half-shells, split faces on the bed; button flange on the bed. Watch window elephant foot and shank layer adhesion. Buy the spring; its cylinder is a display envelope.',
      '<b>Colour.</b> Outer --p3 Overture red PETG; whole button --p4 Overture white PETG; inner --p6 Overture black PETG; spring envelope --p1 Anycubic grey PETG.'
    ],
    public: {
      title: 'Push-button tube snap', eyebrow: 'Moraine Works / latches / push-button tube snap',
      blurb: 'A sprung button locks two telescoping tubes through a window. Press inward to clear the bore, then withdraw the inner tube.',
      meta: [['Mechanism', 'sprung button through a tube window'], ['Exemplar', 'tent pole'], ['Force', 'unmeasured']],
      how: [
        '<b>What it holds.</b> The button shank transfers axial load between the two window edges. Protrusion beyond the outer wall gives your thumb access.',
        '<b>Release.</b> Stroke first presses the button beneath the bore, then slides the inner tube until the catch passes the outer end. The flange stays inside its guide.',
        '<b>Click.</b> On return, engagement starts before the spring seats the button flange. This model shows geometry; it does not predict sound or force.',
        '<b>Making it.</b> Print prototype tubes as axial half-shells with split faces on the bed and the button on its flange. Check the bearing edges and use a bought spring. Closed moulded tubes need radial window tooling; split shells permit drafted shutoffs.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Press inward, then withdraw the inner tube.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.4, step: 0.05, unit: ' mm', note: 'Tube fit and window clearance; round minimum 0.05 mm.', affects: 'all' },
      { key: 'proud', label: 'Button proud at rest', min: 0.2, max: 3.2, step: 0.1, unit: ' mm', note: 'Thumb access beyond the outer wall; independent of wall engagement.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 320 230',
    readouts: (p, d) => [
      ['Button proud at rest', p.proud.toFixed(2) + ' mm past outer wall', p.proud <= d.c ? 'warn' : 'ok'],
      ['Proud now', d.proudNow.toFixed(2) + ' mm', 'ok'],
      ['Wall engagement at centre', (d.endGap > 0 ? 0 : d.engagement).toFixed(2) + ' mm', 'ok'],
      ['Click vs overlap', 'return 1→0: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Hole snap', d.falseClick ? 'FALSE CLICK' : (p.s === d.clickAt ? 'CLICK — flange seated on return' : 'pressing / withdrawing; no release click'), d.falseClick ? 'warn' : 'ok'],
      ['Release margin', d.endGap > 0 ? d.endGap.toFixed(2) + ' mm past outer end' : d.boreGap.toFixed(2) + ' mm below bore (negative = engaged)', p.s >= p.pressEnd && d.boreGap <= 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm nominal; windows Øbutton + 2×fit in Z', 'ok'],
      ['Spring / flange room', d.spring.toFixed(2) + ' mm spring; ' + d.flangeGap.toFixed(2) + ' mm rear rim clearance', d.spring <= 0 || d.flangeGap < 0 ? 'warn' : 'ok']
    ],
    works: { touch: [['one button', 'inner tube'], ['one button', 'outer tube']], moves: ['one button', 'inner tube'], stays: ['outer tube'] },
    parts: [
      { n: 1, name: 'Outer tube / keeper window', tok: '--p3', opacity: 0.5 },
      { n: 2, name: 'Button / actuator and catch', tok: '--p4' },
      { n: 3, name: 'Inner tube / guide and spring seat', tok: '--p6' },
      { n: 4, name: 'Compression spring / envelope', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 38], span: 100, theta: -0.85, phi: 1.05 }
  });
})();
