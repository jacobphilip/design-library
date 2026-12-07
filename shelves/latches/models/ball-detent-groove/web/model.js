// L5-03 — ball in a groove / seat; socket-wrench detent / ball-plunger exemplar.
// Choice: enlarged Ø8 shaft / Ø3.5 bought ball; schematic, not a product teardown.
// Front housing/barrel/plug halves omitted at y=0 to expose the radial bore at rest.
// Load +Z: lower groove ramp -> ball -> radial-port wall; spring resists cam-out.
// This is pull-through retention, not a positive lock; force is unknown.
// Click source: ball drop (L5 rank 2); return seating is the geometric click marker.
// No flexure; bought spring shown as a cylinder whose length follows the ball.
// Defaults: bore/port clr .20 (floor .05), contact display gap .05 mm.
// Return s=1->0: overlapAt ~.292, clickAt ~.114; smaller s happens later.
// Shaft and groove are ONE piece; Explode removes plug, spring, ball, then shaft.
// Mould: closed housing needs radial side action; PL y=0 through bore axes (L7-04).
// Cutaway is a view, not a tooling claim; shaft PL through axis, flash off ball track.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, rS: 4, rB: 1.75, gD: 1.2, floor: 4,
    ramp: 2.5, travel: 14, zPort: 16, h: 30, shaft: 44, rOut: 8.5,
    springR: 0.7, barrel: 9, wall: 1.2, contactGap: 0.05 };
  function profile(p) {
    const h = p.floor / 2, a = h + p.ramp, n = p.rS - p.gD;
    return [[p.rS, 0], [p.rS, p.zPort - a], [n, p.zPort - h],
      [n, p.zPort + h], [p.rS, p.zPort + a], [p.rS, p.shaft]];
  }
  // Sphere tangent envelope of each straight generator, including ramp endpoints.
  function ballX(p, shift) {
    const pts = profile(p), q = p.zPort - shift, r = p.rB;
    let x = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ra, za] = pts[i - 1], [rb, zb] = pts[i];
      const lo = Math.max(za, q - r), hi = Math.min(zb, q + r);
      if (lo > hi) continue;
      const m = (rb - ra) / (zb - za);
      const t = Math.max(lo, Math.min(hi, q + m * r / Math.sqrt(1 + m * m)));
      x = Math.max(x, ra + m * (t - za) + Math.sqrt(Math.max(0, r * r - (t - q) ** 2)));
    }
    return x + p.contactGap;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), m = p.gD / p.ramp;
    const clickAt = Math.max(0, (p.floor / 2 - p.rB * (Math.sqrt(1 + m * m) - 1) / m) / p.travel);
    const overlapAt = (p.floor / 2 + p.ramp - Math.sqrt(2 * p.rB * p.contactGap - p.contactGap ** 2)) / p.travel;
    const xBall = ballX(p, p.s * p.travel), xSpring = xBall + p.rB;
    const dep = p.rS + p.rB + p.contactGap - xBall;
    return { c, clickAt, overlapAt, xBall, xSpring, dep, engagement: dep - p.contactGap,
      falseClick: clickAt > overlapAt, ri: p.rS + c, pr: p.rB + c,
      end: p.rOut + p.barrel, slen: p.rOut + p.barrel - xSpring,
      margin: p.s * p.travel - p.floor / 2 - p.ramp - p.rB };
  }
  function sphere(r) {
    const pts = Array.from({ length: 25 }, (_, i) =>
      [r * Math.sin(Math.PI * i / 24), -r * Math.cos(Math.PI * i / 24)]);
    return A.lathe(pts, 48);
  }
  function house(p, d) {
    const z = p.zPort, pr = d.pr, ri = d.ri, ro = p.rOut;
    const half = (z0, h, a = 0) => A.extrude(A.arcSector(ro, ri, a, Math.PI), h, z0);
    return [half(0, z - pr), half(z + pr, p.h - z - pr),
      half(z - pr, 2 * pr, Math.asin(pr / ri)),
      A.extrude(A.arcSector(pr + p.wall, pr, 0, Math.PI), d.end - ri)
        .rotateY(Math.PI / 2).translate(ri, 0, z)];
  }
  function shaft(p) {
    const pts = profile(p);
    return pts.slice(1).map(([r, z], i) => A.cyl(pts[i][0], r, z - pts[i][1], 0, 0, pts[i][1]));
  }
  function pieces(p, d) {
    return [
      { part: 1, tag: 'housing / sectioned radial barrel', geos: house(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'shaft with integral groove', geos: shaft(p), at: [0, 0, p.s * p.travel], stage: 3, explode: [[0, 0, p.h - p.s * p.travel + p.rS], [-2 * p.rOut, 0, 0]] },
      { part: 3, tag: 'bought ball', geos: [sphere(p.rB)], at: [d.xBall, 0, p.zPort], stage: 2, jump: true, explode: [[d.end + p.wall + p.rB - d.xBall, 0, 0], [0, d.end, 0]] },
      { part: 4, tag: 'compression spring envelope', geos: [A.cyl(p.springR, p.springR, d.slen).rotateY(Math.PI / 2)],
        at: [d.xSpring, 0, p.zPort], stage: 1, explode: [[d.slen + p.wall + p.springR, 0, 0], [0, -d.end, 0]] },
      { part: 5, tag: 'sectioned threaded end plug', geos: [A.extrude(A.arcSector(d.pr + p.wall, 0, 0, Math.PI), p.wall).rotateY(Math.PI / 2)],
        at: [d.end, 0, p.zPort], jump: true, explode: [3 * d.end, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.25, X = x => 70 + x * k, Z = z => 156 - z * k, bits = [];
    svg.setAttribute('viewBox', '0 0 320 180');
    const rect = (x, z, w, h, tok) => bits.push(`<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    const poly = (pts, tok) => bits.push(`<polygon points="${pts.map(([x,z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`);
    rect(-p.rOut, 0, p.rOut - d.ri, p.h, '--p3');
    rect(d.ri, 0, p.rOut - d.ri, p.zPort - d.pr, '--p3');
    rect(d.ri, p.zPort + d.pr, p.rOut - d.ri, p.h - p.zPort - d.pr, '--p3');
    for (const side of [-1, 1]) rect(d.ri, p.zPort + side * d.pr - (side < 0 ? p.wall : 0), d.end - d.ri, p.wall, '--p3');
    const pts = profile(p).map(([r,z]) => [r, z + p.s * p.travel]);
    poly([...pts, ...pts.slice().reverse().map(([r,z]) => [-r,z])], '--p4');
    bits.push(`<circle cx="${X(d.xBall)}" cy="${Z(p.zPort)}" r="${p.rB * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>`);
    rect(d.xSpring, p.zPort - p.springR, d.slen, 2 * p.springR, '--p1');
    rect(d.end, p.zPort - d.pr - p.wall, p.wall, 2 * (d.pr + p.wall), '--p7');
    bits.push(`<path d="M${X(0)},${Z(p.shaft + p.s * p.travel)}v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>`);
    bits.push('<text x="8" y="12" font-size="9" fill="var(--ink)">SECTION y=0 · shaft load +Z · spring pushes ball inward</text>');
    bits.push('<text x="8" y="173" font-size="9" fill="var(--ink)">Front shell omitted · radial bore and spring seat exposed</text>');
    svg.innerHTML = bits.join('');
  }
  Atlas.run({
    title: 'Ball detent groove', eyebrow: 'design-library / latches / ball-detent-groove',
    blurb: 'A bought ball and spring retain a grooved shaft. The housing and radial spring barrel are cut away so the ball, port and groove are visible at rest. Stroke pulls the shaft through the detent.',
    meta: [['Row', 'L5-03'], ['Exemplar', 'Socket-wrench detent / ball plunger'], ['Force', 'unknown']],
    how: [
      '<b>What holds.</b> The lower groove ramp resists shaft pull (+Z) through the ball into the radial-port wall. Spring preload resists cam-out; this is a pull-through detent with unknown holding force.',
      '<b>Assembly.</b> Insert the grooved shaft axially, then ball and spring radially, then the threaded end plug. Explode reverses that order. The groove belongs to the shaft; the plug threads are omitted.',
      '<b>Section.</b> The front shell and plug halves are omitted at y=0. The hollow barrel guides the ball and houses the spring; its end plug takes spring reaction. The spring cylinder is a length envelope, not a rate model.',
      '<b>Click.</b> Return runs from s=1 to 0. Groove overlap comes first, full ball seating later; the seating marker indicates the click zone. Sound and dynamic impact are not simulated.',
      '<b>Make.</b> Print the housing coupon on its section face and the shaft upright; watch bore elephant foot and weak shaft layers. Buy the ball and spring. A closed moulded housing needs a radial side core; its parting plane contains both bore axes.',
      '<b>Colour.</b> Housing --p3: Overture red PETG; shaft --p4: Overture white PETG; ball --p5: Overture green PETG display stand-in; spring --p1: Anycubic grey PETG display stand-in; plug --p7: Anycubic purple PETG. Use steel for the working ball.'
    ],
    public: {
      title: 'Ball detent groove', eyebrow: 'Moraine Works / latches / ball detent groove',
      blurb: 'Pull the shaft and its groove pushes a spring-loaded ball outward. Return it and the ball seats again. The sectioned housing exposes the whole mechanism.',
      meta: [['Detent', 'Ball in a groove'], ['Click', 'Ball drop'], ['Force', 'unmeasured']],
      how: [
        '<b>Retention.</b> The groove ramp transfers axial load through the ball into the radial-port wall. Enough pull compresses the spring and releases the shaft.',
        '<b>Assembly.</b> The groove is integral to the shaft. Insert the shaft, then the bought ball, spring and end plug. Explode shows their assembly axes; plug threads are simplified.',
        '<b>See inside.</b> The front housing, barrel and plug halves are omitted. The barrel has a real cavity with a spring seat at its end. The spring is drawn as a cylinder whose length tracks motion.',
        '<b>Click timing.</b> Return travels from one to zero: overlap precedes full seating. The click marker means the ball has seated; audible impact and holding force need measurement.',
        '<b>Making it.</b> Print the sectioned housing on its section face and the shaft upright; watch bore distortion and shaft layer strength. A closed housing needs a radial side action, with the parting plane through both bore axes. Keep flash away from the ball track.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Pull shaft +Z; the ball moves radially. Return 1 to 0 to seat and click.', affects: 'all' },
      { key: 'clr', label: 'Bore / port clearance', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Per-face running clearance; ball contact has a separate 0.05 mm display gap.', affects: 'all' },
      { key: 'gD', label: 'Groove depth', min: 0.5, max: 1.8, step: 0.1, unit: ' mm', note: 'Changes ball drop, ramp angle, seating timing and shaft neck. Sound is unmodelled.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 180',
    readouts: (p, d) => [
      ['Bore / port fit', d.c.toFixed(2) + ' mm per face', 'ok'],
      ['Radial engagement', Math.max(0, d.engagement).toFixed(2) + ' mm; retention force unknown', d.engagement > 0 || p.s > d.overlapAt ? 'ok' : 'warn'],
      ['Return 1 → 0', 'overlap at ' + d.overlapAt.toFixed(3) + '; click at ' + d.clickAt.toFixed(3), d.falseClick ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK' : (Math.abs(p.s - d.clickAt) <= 0.005 ? 'CLICK zone on return — fully seated' : (p.s < d.clickAt ? 'seated' : 'releasing / returning')), d.falseClick ? 'warn' : 'ok'],
      ['Groove clear of ball', d.margin > 0 ? d.margin.toFixed(2) + ' mm axial margin' : 'groove still beside ball', 'ok'],
      ['Spring length', d.slen.toFixed(2) + ' mm — preload/rate unmodelled', d.slen <= 0 ? 'warn' : 'ok'],
      ['Shaft neck', (2 * (p.rS - p.gD)).toFixed(2) + ' mm diameter', 'ok']
    ],
    works: { touch: [['bought ball', 'shaft'], ['bought ball', 'housing']], moves: ['shaft', 'bought ball'], stays: ['housing', 'sectioned threaded'] },
    parts: [
      { n: 1, name: 'housing / hollow radial barrel', dims: 'front half omitted', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'grooved shaft / keeper', dims: 'one integral piece', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'ball — bought', dims: 'Ø3.5 mm', qty: 1, status: 'design', tok: '--p5' },
      { n: 4, name: 'compression spring — bought', dims: 'cylinder = length envelope', qty: 1, status: 'design', tok: '--p1' },
      { n: 5, name: 'threaded spring end plug', dims: 'sectioned; threads omitted', qty: 1, status: 'design', tok: '--p7' }
    ],
    view: { center: [5, 0, 25], span: 70, theta: -1.15, phi: 1.15 }
  });
})();
