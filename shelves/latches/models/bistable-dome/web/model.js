// L6-07 — bistable dome; oil-can base, unmeasured coupon.
// Thumb +Z on the dish; the attachment rim is the only support. No catch holds it.
// Click: SNAP-THROUGH BUCKLING — an instability, not a corner. clickAt .50; overlapAt null.
// Nothing deforms: the dish profile is driven by Stroke as changing geometry.
// Intermediate shapes are DRAWN, NOT SIMULATED. Convex at s=0, concave at s=1.
// Defaults: clr .20; rise 3.6 mm. Metal version is bought. A moulded analogue is open-shut,
// side action N; PL across the rim, off the dish. PETG will set; teaching-only.
// Choice: +Y half, 128 closed radial bands; cut-face steps stay below 0.12 mm at max rise.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: 0.20, r: 16, h: 3.6, th: 2.2, wall: 2.4, can: 14,
    zRim: 6, foot: 4, footW: 3.2, rimH: 2.4, spoutR: 3.2, spoutH: 8, n: 128 };
  const halfD = r => A.poly(Array.from({ length: 17 }, (_, i) => [r * Math.cos(i * PI / 16), r * Math.sin(i * PI / 16)]));
  function dishPts(p, rise) {
    const pts = [], R = p.r, t = p.th, z0 = p.zRim;
    for (let i = 0; i <= p.n; i++) { const u = i / p.n; pts.push([R * u, z0 - rise * (1 - u * u)]); }
    for (let i = p.n; i >= 0; i--) { const u = i / p.n; pts.push([R * u, z0 - rise * (1 - u * u) + t]); }
    return pts;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), rise = p.h * Math.cos(PI * p.s);
    const rIn = p.r + c, rOut = rIn + p.wall, top = p.zRim + p.can;
    return { c, rise, rIn, rOut, top, clickAt: 0.5, overlapAt: null,
      center: p.zRim - rise, inverted: rise < 0, falseClick: false,
      shallow: p.h < 1.2 };
  }
  function pieces(p, d) {
    const wall = A.extrude(A.arcSector(d.rOut, d.rIn, 0, PI), p.can - p.rimH, p.zRim + p.rimH);
    const top = A.extrude(halfD(d.rOut), p.wall, d.top - p.wall);
    const keeper = A.extrude(A.arcSector(d.rOut, d.rIn, 0, PI), p.rimH, p.zRim);
    const foot = A.extrude(A.arcSector(d.rOut + p.footW, d.rIn, 0, PI), p.foot, p.zRim - p.foot);
    const dish = [];
    for (let i = 0; i < p.n; i++) {
      const u0 = i / p.n, u1 = (i + 1) / p.n, r0 = p.r * u0, r1 = p.r * u1;
      const z = (i === p.n - 1) ? p.zRim : p.zRim - d.rise * (1 - ((u0 + u1) / 2) ** 2);
      // Triangulated extrusion caps preserve the annular void; loft fans require convex profiles.
      const band = i === 0 ? halfD(r1) : A.arcSector(r1, r0, 0, PI);
      dish.push(A.extrude(band, p.th, z, 8)); // Retain 16 segments around each half-ring.
    }
    const spout = A.cyl(p.spoutR, p.spoutR * 0.55, p.spoutH, 0, p.r * 0.45, d.top);
    return [
      { part: 1, tag: 'oil-can body / tub', geos: [wall, top], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'press foot / actuator ring', geos: [foot], at: [0, 0, 0], explode: [0, 0, -p.foot - 8] },
      { part: 3, tag: 'dish attachment rim', geos: [keeper], at: [0, 0, 0], explode: [d.rOut + 12, 0, 0], stage: 1 },
      { part: 4, tag: 'snap-through dish / dome', geos: dish, at: [0, 0, 0],
        explode: [[0, 0, -(p.zRim + p.foot + 12)], [d.rOut + 16, 0, 0]] },
      { part: 5, tag: 'spout', geos: [spout], at: [0, 0, 0], explode: [0, 0, p.spoutH + 12] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 4.2, X = x => 160 + x * k, Z = z => 210 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const dish = dishPts(p, d.rise);
    let bits = '';
    for (const sg of [-1, 1]) {
      bits += poly([[sg * d.rIn, p.zRim + p.rimH], [sg * d.rOut, p.zRim + p.rimH], [sg * d.rOut, d.top], [sg * d.rIn, d.top]], '--p3');
      bits += poly([[sg * d.rIn, p.zRim], [sg * d.rOut, p.zRim], [sg * d.rOut, p.zRim + p.rimH], [sg * d.rIn, p.zRim + p.rimH]], '--p6');
      bits += poly([[sg * d.rIn, p.zRim - p.foot], [sg * (d.rOut + p.footW), p.zRim - p.foot], [sg * (d.rOut + p.footW), p.zRim], [sg * d.rIn, p.zRim]], '--p4');
      bits += poly(dish.map(([r, z]) => [sg * r, z]), '--p1');
    }
    bits += poly([[-p.spoutR, d.top], [p.spoutR, d.top], [p.spoutR * 0.55, d.top + p.spoutH], [-p.spoutR * 0.55, d.top + p.spoutH]], '--p7');
    svg.setAttribute('viewBox', '0 0 340 230');
    svg.innerHTML = bits + `<path d="M${X(0)} ${Z(d.center) + 18} v-14 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · +Y half · thumb +Z · rise ${d.rise.toFixed(2)} mm · DRAWN, not simulated</text>
      <text x="8" y="220" font-size="9" fill="var(--ink)">${Math.abs(p.s - 0.5) < 0.02 ? 'CLICK · FLAT / UNSTABLE' : (d.inverted ? 'CONCAVE · inverted well' : 'CONVEX · rest well')} · nothing holds the mid-state</text>`;
  }
  Atlas.run({
    title: 'Bistable dome', eyebrow: 'design-library / latches / bistable-dome',
    blurb: 'A shallow dish with two stable shapes. Stroke drives the profile from convex through flat to concave; the click is snap-through buckling, and nothing holds the middle.',
    meta: [['Row', 'L6-07'], ['Exemplar', 'oil-can base'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> A detent, not a latch. Both wells are stable; the flat in-between is drawn, not held. There is no catch and no keeper overlap.',
      '<b>Teaching pose.</b> The near half of the can, the rings and the dish is cut away. Every solid is a capped loft or a closed extrusion on +Y — never an open lathe. The cut face is the dish profile.',
      '<b>Stroke.</b> Rise = h·cos(πs). Convex at 0, flat at 0.5, concave at 1. Intermediate shapes are DRAWN, NOT SIMULATED. Nothing deforms and no part slides.',
      '<b>Click.</b> Snap-through buckling — an instability, not a corner. It fails by fatigue, not by going quiet first. Force and life are unmeasured.',
      '<b>Mould.</b> Metal version is bought. A plastic analogue can be open-shut with the parting line across the rim, off the dish; side action N. PETG will take a set and is teaching-only.',
      '<b>Colour / print.</b> Body --p3 Overture red PETG; foot --p4 Overture white PETG; rim --p6 Overture black PETG; dish --p1 Anycubic grey PETG; spout --p7 Anycubic purple PETG. Print the body on its cut face; the dish on its rim. Buy the metal dish for a working click.'
    ],
    public: {
      title: 'Bistable dome', eyebrow: 'Moraine Works / latches / bistable dome',
      blurb: 'A dish that snaps between convex and concave. The click is the shape changing well, not a corner wearing down.',
      meta: [['Detent', 'snap-through buckling'], ['Force', 'unmeasured']],
      how: [
        '<b>Two wells, nothing in between.</b> Convex at rest, concave when pressed. The drawn mid-shape is the unstable peak; no catch holds it there.',
        '<b>Stroke.</b> The dish profile itself changes sign. Intermediate frames are drawn from that profile, not from a bent mesh or a sliding part.',
        '<b>What you are looking at.</b> The near half is cut away, so the cut face shows the dish\'s section under the can: convex at rest, flat at the click, concave when pressed.',
        '<b>The click.</b> Snap-through buckling. It is an instability, so it does not polish quiet the way a bump does. Fatigue still ends it; this page does not predict life.',
        '<b>Making it.</b> Production oil-can dishes are bought metal. A printed coupon shows the two shapes; it is not a substitute spring.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 convex; 1 concave', min: 0, max: 1, step: 0.01, note: 'Drives dish rise through flat at 0.5. Drawn states, not an elastic solution.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Radial gap between dish rim and the attachment ring.', affects: 'all' },
      { key: 'h', label: 'Well rise', min: 0.8, max: 5.0, step: 0.1, unit: ' mm', note: 'Height of each stable well. Too small and the two states no longer read.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 230',
    readouts: (p, d) => [
      ['Click source', 'SNAP-THROUGH BUCKLING — an instability, not a corner', 'ok'],
      ['Click vs overlap', 'clickAt ' + d.clickAt.toFixed(2) + '; overlapAt n/a — no catch', 'ok'],
      ['Dish state', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — flat / unstable' : (d.inverted ? 'concave well · inverted' : 'convex well · rest'), 'ok'],
      ['Rise (signed)', d.rise.toFixed(2) + ' mm · + convex / − concave', d.shallow ? 'warn' : 'ok'],
      ['Two wells', d.shallow ? 'RISE TOO SMALL — states will not read' : p.h.toFixed(1) + ' mm each side of flat', d.shallow ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm at the attachment rim', 'ok'],
      ['Retention', 'none — both shapes are stable; the click is not a hold', 'ok']
    ],
    works: { touch: [['snap-through dish', 'dish attachment']], moves: ['snap-through dish'], stays: ['oil-can body', 'press foot', 'dish attachment', 'spout'] },
    parts: [
      { n: 1, name: 'Oil-can body / half-tub', tok: '--p3' },
      { n: 2, name: 'Standing foot — actuator ring', tok: '--p4' },
      { n: 3, name: 'Dish attachment rim', tok: '--p6' },
      { n: 4, name: 'Bistable dish — spring', tok: '--p1' },
      { n: 5, name: 'Spout', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 5, 10], span: 52, theta: -1.25, phi: 1.35 }
  });
})();
