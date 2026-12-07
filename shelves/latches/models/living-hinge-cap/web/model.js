// L6-12 — living hinge; shampoo / ketchup flip-cap, unmeasured coupon.
// Load +Z on the lid; bead upper face bears on the rim's lower face. The web holds nothing.
// Click: bead passing the rim crest (L5-15). clickAt = overlapAt at defaults.
// Two flexures, rotated as stand-ins: front skirt about its root; lid about the web's
// lid-side top corner. A real skirt bows and a real web curves; both angles are chords.
// The web is drawn unbent. Defaults: clr .20; capture rim−clr = 3.00 mm; overlapAt ≈ .35.
// ⭐ ONE MOULDING. The web wants PP gated THROUGH the hinge with the flow running along it
// (L7-13). PETG is not a substitute — moulded this is five cents; printed it is unreliable.
// Teaching pose: −Y cut away; the cut face is the section (orifice, bead under the rim, web).
// PL across the web so flow runs along it; lip strips or the tool splits (L7-05). Force unknown.
// Choice: enlarged flat-bottom lip seated on the bead, bevelled crest, frame for the full swing.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: 0.20, R: 16, H: 14, wall: 2.4, lidT: 2.4, web: 2.4, webL: 4,
    bead: 2.4, skirt: 2.4, rim: 3.2, tab: 8, oriR: 5, peelEnd: 0.40, relax: 0.20,
    phiMax: 30, openMax: 140 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(PI / 2).translate(0, y0 + w, 0);
  const about = (g, x, z, a) => g.translate(-x, 0, -z).rotateY(-a).translate(x, 0, z);
  const rot2 = ([x, z], cx, cz, a) => [cx + (x - cx) * Math.cos(a) - (z - cz) * Math.sin(a),
    cz + (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  const half = r => A.poly(Array.from({ length: 17 }, (_, i) => [r * Math.cos(i * PI / 16), r * Math.sin(i * PI / 16)]));
  function derive(p) {
    const c = Math.max(0.05, p.clr), capture = p.rim - c;
    const zLid = p.H + c, zTop = zLid + p.lidT;
    const hx = -p.R + p.wall + p.webL, hz = zTop;
    const x0 = p.R + c, x1 = p.R + p.rim + c, x2 = x1 + p.skirt;
    const zB = p.H - p.rim - c, zBot = zB - p.bead;
    const flex = p.s <= p.peelEnd ? clamp(p.s / p.peelEnd) : 1 - clamp((p.s - p.peelEnd) / p.relax);
    const phi = p.phiMax * rad * flex;
    const theta = p.openMax * rad * clamp((p.s - p.peelEnd) / (1 - p.peelEnd));
    const dz = zTop - zB, rho = Math.hypot(dz, p.rim), alpha = Math.atan2(p.rim, dz);
    const clearAngle = capture > 0 ? alpha - Math.asin(Math.min(1, c / rho)) : 0;
    const stuck = clearAngle > p.phiMax * rad;
    const overlapAt = stuck ? 1 : p.peelEnd * clearAngle / (p.phiMax * rad), clickAt = overlapAt;
    const cornerX = x1 - p.rim * Math.cos(phi) + dz * Math.sin(phi);
    return { c, capture, zLid, zTop, hx, hz, x0, x1, x2, zB, zBot, phi, theta, overlapAt, clickAt, stuck,
      remaining: p.R + p.rim - cornerX, clearDeg: clearAngle / rad, falseClick: capture <= 0,
      slot: p.lidT - p.web };
  }
  const lipPts = d => [[d.x2, d.zTop], [d.x2, d.zBot], [d.x0, d.zBot], [d.x0, d.zB], [d.x1, d.zB], [d.x1, d.zTop]];
  const rimPts = (p, d) => [[p.R, d.zB], [p.R, p.H], [p.R + p.rim * 0.65, p.H],
    [p.R + p.rim, p.H - p.rim * 0.3], [p.R + p.rim, d.zB]];
  function pieces(p, d) {
    const t = p.wall, y = 0, w = p.R;
    const a0 = Math.acos(Math.max(-0.99, Math.min(0.99, d.hx / p.R)));
    const lidPts = [[d.hx, 0.05]];
    for (let i = 16; i >= 0; i--) lidPts.push([p.R * Math.cos(a0 * i / 16), p.R * Math.sin(a0 * i / 16)]);
    const hinge = g => about(g, d.hx, d.hz, d.theta);
    // Root follows the mouth's same 64 half-circle facets; no detached tangent block.
    const rootSteps = Math.ceil(Math.asin(p.tab / p.R) * 64 / PI);
    const rimRoot = [[p.R, 0], [p.R, p.R * Math.sin(rootSteps * PI / 64)]];
    for (let i = rootSteps; i > 0; i--) rimRoot.push([p.R * Math.cos(i * PI / 64), p.R * Math.sin(i * PI / 64)]);
    const body = [
      A.extrude(A.arcSector(p.R, p.R - t, 0, PI), p.H - t, 0),
      A.extrude(A.arcSector(p.R, p.oriR, 0, PI), t, p.H - t),
      A.cube(t, w, d.zTop - p.H, -p.R, y, p.H)];
    const lid = [
      hinge(A.extrude(A.poly(lidPts), p.lidT, d.zLid)),
      hinge(A.cube(d.x1 - p.R, p.tab, p.lidT, p.R, y, d.zLid)),
      hinge(A.extrude(half(p.oriR - 1.5), t, d.zLid - t))];
    return [
      { part: 1, tag: 'sectioned cap body / neck bore', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'flip lid', geos: lid, at: [0, 0, 0], explode: [0, 0, p.H + 12] },
      { part: 3, tag: 'front skirt and bead / catch', geos: [hinge(about(xz(lipPts(d), p.tab, y), d.x1, d.zTop, d.phi))],
        at: [0, 0, 0], explode: [[0, 0, 8], [p.R / 2, 0, 0]], jump: true },
      { part: 4, tag: 'keeper rim at the mouth', geos: [xz(rimPts(p, d), p.tab, y),
        A.extrude(A.poly(rimRoot), p.H - d.zB, d.zB)], at: [0, 0, 0], explode: [p.rim + 8, 0, 0], stage: 1 },
      { part: 5, tag: 'living-hinge web', geos: [A.cube(p.webL, w, p.web, -p.R + t, y, d.zTop - p.web)],
        at: [0, 0, 0], explode: [0, -p.R, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 2.8, X = x => 123 + x * k, Z = z => 175 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const Hn = q => rot2(q, d.hx, d.hz, d.theta), S = q => Hn(rot2(q, d.x1, d.zTop, d.phi));
    const state = p.s === 0 ? 'HELD · bead under the rim' : Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — bead over the crest'
      : d.remaining > 0 ? 'skirt flexing out · ' + d.remaining.toFixed(2) + ' mm still under' : p.s === 1 ? 'RELEASED' : 'clear · lid swinging on the web';
    svg.setAttribute('viewBox', '0 0 300 200');
    svg.innerHTML = `${poly(rect(-p.R, 0, p.wall, d.zTop), '--p3')}${poly(rect(p.R - p.wall, 0, p.wall, p.H), '--p3')}
      ${poly(rect(-p.R + p.wall, p.H - p.wall, p.R - p.oriR - p.wall, p.wall), '--p3')}${poly(rect(p.oriR, p.H - p.wall, p.R - p.oriR - p.wall, p.wall), '--p3')}
      ${poly(rimPts(p, d), '--p6')}${poly(rect(-p.R + p.wall, d.zTop - p.web, p.webL, p.web), '--p1')}
      ${poly(rect(d.hx, d.zLid, d.x1 - d.hx, p.lidT).map(Hn), '--p4')}${poly(lipPts(d).map(S), '--p5')}
      <path d="M${X(p.R + 9)} ${Z(p.H + 7)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · +Y half · load +Z · orifice at centre · web at −X</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${state} · web ${p.web.toFixed(1)} mm · one moulding, PP through the hinge</text>`;
  }
  Atlas.run({
    title: 'Living-hinge flip-cap', eyebrow: 'design-library / latches / living-hinge-cap',
    blurb: 'A shampoo-cap: one moulding, a base, a lid, and a thin web that is the hinge. Stroke flexes the front bead off the rim, then swings the lid open about the web.',
    meta: [['Row', 'L6-12'], ['Exemplar', 'shampoo / ketchup flip-cap'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z. The bead\'s upper face bears on the rim\'s lower face; the mouth carries it. The living hinge holds nothing.',
      '<b>Stroke.</b> 0 to 0.4 the front skirt swings outward about its root until the bead is past the rim, then relaxes; 0.4 to 1 the lid swings about the web. Both are rigid stand-ins for a bending part; the web is drawn unbent.',
      '<b>Click.</b> The bead passing the rim crest. Overlap and click coincide in this rigid approximation. Force unknown.',
      '<b>Teaching pose.</b> The near half is cut away. The cut face is the section: orifice through the deck, bead under the rim at +X, web in its slot at −X.',
      '<b>Mould.</b> One shot. Gate through the hinge so flow runs along the web, in PP (L7-13). PETG is not a substitute — moulded this is five cents and the printed coupon is not a hinge. Lip is an undercut: side action N only if hot stripping is qualified.',
      '<b>Colour / print.</b> Body --p3 Overture red PETG; lid --p4 Overture white PETG; skirt --p5 Overture green PETG; rim --p6 Overture black PETG; web --p1 Anycubic grey PETG. Colours label regions of one moulding. Print the cut face so the web is a layer-parallel band; it will not live as a hinge in PETG.'
    ],
    public: {
      title: 'Living-hinge flip-cap', eyebrow: 'Moraine Works / latches / living hinge cap',
      blurb: 'A flip lid on a thin web, one moulding. A bead on the lid tucks under a rim on the mouth; stroke flexes it off, then swings the lid open.',
      meta: [['Mechanism', 'living hinge'], ['Parts', 'one moulding'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A bottle cap whose lid stays shut until you lift it past a shallow bead, then folds back on a thin web.',
        '<b>How it releases.</b> Stroke first flexes the front skirt outward until its bead is clear of the rim, then swings the lid about the web. Both motions are drawn as rigid swings standing in for a bending part.',
        '<b>The click.</b> The bead crossing the rim crest. This drawing does not assign a force.',
        '<b>What you are looking at.</b> The near half is cut away. The cut face is the section — the orifice in the deck, the bead under the rim at the front, the thin web in its slot at the back.',
        '<b>Making it.</b> One moulding. The hinge wants a hinge-capable resin gated through the web so flow runs along it. A printed coupon checks the shape; the printed web is not a working hinge. Moulded, this feature is cheap; printed, it is unreliable.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Flex the front bead off the rim, then swing the lid on the web.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Radial fit and lid clearance. The bead bears directly under the rim; capture is rim minus clearance.', affects: 'all' },
      { key: 'rim', label: 'Rim / bead bump', min: 0.6, max: 3.2, step: 0.1, unit: ' mm', note: 'Projection of the lip and matching bead. Below clearance there is no hold.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated capture', d.capture.toFixed(2) + ' mm on cut face · bearing gap 0.00 mm at s=0', d.capture <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — no seated capture' : d.stuck ? 'NEVER CLEARS at this flex' : 'release: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Bead vs rim', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — crest' : d.remaining > 0 ? 'under rim · ' + d.remaining.toFixed(2) + ' mm to clear' : p.s === 1 ? 'RELEASED' : 'clear · lid opening', d.falseClick ? 'warn' : 'ok'],
      ['Hinge web', p.web.toFixed(1) + ' mm coupon (production ~0.3–0.5 mm) · slot ' + d.slot.toFixed(1) + ' mm', d.slot < 0 ? 'warn' : 'ok'],
      ['Mould', 'one shot · PP gated through the web · PETG is not a substitute', 'ok']
    ],
    partsTitle: 'Integral regions — one moulding',
    works: { touch: [{ a: 'front skirt', b: 'keeper rim', s: 0 }, ['keeper rim', 'sectioned'],
      ['living-hinge', 'flip lid'], ['living-hinge', 'sectioned']],
      moves: ['flip lid', 'front skirt'], stays: ['sectioned', 'keeper rim', 'living-hinge'] },
    parts: [
      { n: 1, name: 'Cap body — sectioned neck and deck', tok: '--p3' },
      { n: 2, name: 'Flip lid', tok: '--p4' },
      { n: 3, name: 'Front skirt and bead — catch', tok: '--p5' },
      { n: 4, name: 'Rim on the mouth — keeper', tok: '--p6' },
      { n: 5, name: 'Living-hinge web', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'integral region · mm', ...x })),
    view: { center: [-5, 5, 22], span: 62, theta: -1.2, phi: 1.15 }
  });
})();
