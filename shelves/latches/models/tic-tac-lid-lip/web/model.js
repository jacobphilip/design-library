// L2-16 — lid lip on a living hinge; Ferrero Tic Tac flip lid, unmeasured coupon.
// Load +Z on the lid; the bead's upper face bears on the rim's lower face. The web holds nothing.
// Click: a flexure crossing a bump (L5-15) — the bead passing the rim crest.
// Two flexures, both rotated as stand-ins (shelf rule 2): the skirt swings outward about its
// root at the lid's top-front edge, then relaxes; the lid swings about the web's lid-side top
// corner. A real skirt bows and a real web curves; both angles here are chords, the web is drawn unbent.
// Defaults: clr .20; capture rim − clr = 2.20 mm; skirt clears at 22.8° → overlapAt ≈ .30; clickAt = overlapAt.
// Lip is an annular undercut: side action N only if hot stripping is qualified (L7-05), else split.
// PL around the box profile, off the bead land. Gate through the web in PP (L7-13). Force unknown.
// Teaching pose: the +Y half of everything is cut away, so the cut face is the section — hinge
// slot under the web, bead under the rim. The back wall rises to the lid top to carry the web.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: 0.20, L: 40, W: 22, H: 20, wall: 2.4, floor: 2.4, lidT: 2.4,
    web: 0.8, webL: 3.2, bead: 2.4, skirt: 2.4, rim: 2.4, tab: 6, tabH: 1.6,
    peelEnd: 0.40, relax: 0.20, phiMax: 30, openMax: 95 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  const about = (g, x, z, a) => g.translate(-x, 0, -z).rotateY(-a).translate(x, 0, z);   // CCW in XZ: below the pivot swings +X
  const rot2 = ([x, z], cx, cz, a) => [cx + (x - cx) * Math.cos(a) - (z - cz) * Math.sin(a), cz + (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  function derive(p) {
    const c = Math.max(0.05, p.clr), capture = p.rim - c;
    const zLid = p.H + c, zTop = zLid + p.lidT;                       // lid underside; lid top = web top = back-wall top
    const hx = p.wall + p.webL, hz = zTop;                            // hinge: the web's lid-side top corner
    const x0 = p.L + c, x1 = p.L + p.rim + c, x2 = x1 + p.skirt;      // bead inner face · skirt inner face · skirt outer face
    const zB = p.H - p.rim - c, zBot = zB - p.bead;                   // bead top (under the rim) · bead bottom
    const flex = p.s <= p.peelEnd ? clamp(p.s / p.peelEnd) : 1 - clamp((p.s - p.peelEnd) / p.relax);
    const phi = p.phiMax * rad * flex;
    const theta = p.openMax * rad * clamp((p.s - p.peelEnd) / (1 - p.peelEnd));
    // The bead's inner-top corner swings about the skirt root (x1, zTop): out and down. Free once past the rim's outer face.
    const dz = zTop - zB, R = Math.hypot(dz, p.rim), alpha = Math.atan2(p.rim, dz);
    const clearAngle = capture > 0 ? alpha - Math.asin(Math.min(1, c / R)) : 0;
    const stuck = clearAngle > p.phiMax * rad;
    const overlapAt = stuck ? 1 : p.peelEnd * clearAngle / (p.phiMax * rad), clickAt = overlapAt;
    const cornerX = x1 - p.rim * Math.cos(phi) + dz * Math.sin(phi);
    return { c, capture, zLid, zTop, hx, hz, x0, x1, x2, zB, zBot, phi, theta, overlapAt, clickAt, stuck,
      remaining: p.L + p.rim - cornerX, clearDeg: clearAngle / rad, falseClick: capture <= 0,
      slot: p.lidT - p.web, wall: Math.min(p.wall, p.lidT) };
  }
  const lipPts = d => [[d.x2, d.zTop], [d.x2, d.zBot], [d.x0, d.zBot], [d.x0, d.zB], [d.x1, d.zB], [d.x1, d.zTop]];
  const rimPts = p => [[p.L, p.H - p.rim], [p.L, p.H], [p.L + p.rim, p.H - p.rim * 0.3], [p.L + p.rim * 0.45, p.H - p.rim]];
  function pieces(p, d) {
    const t = p.wall, y = -p.W / 2, w = p.W / 2;
    const body = [
      A.cube(p.L, w, p.floor, 0, y, 0),
      A.cube(t, w, d.zTop - p.floor, 0, y, p.floor),                // back wall up to the lid top — the web springs from it
      A.cube(p.L - 2 * t, t, p.H - p.floor, t, y, p.floor),         // far side wall (the near one is cut away)
      A.cube(t, w, p.H - p.floor, p.L - t, y, p.floor)];            // front wall; the rim sits on its outer face
    const hinge = g => about(g, d.hx, d.hz, d.theta);
    const lid = [A.cube(d.x1 - d.hx, w, p.lidT, d.hx, y, d.zLid),
      A.cube(p.tab, 6, p.tabH, d.x1 - p.tab, -6, d.zTop)].map(hinge);
    const catchG = [hinge(about(xz(lipPts(d), w, y), d.x1, d.zTop, d.phi))];
    const rim = [xz(rimPts(p), w, y)];
    const web = [A.cube(p.webL, w, p.web, t, y, d.zTop - p.web)];
    return [
      { part: 1, tag: 'sectioned box body / cavity', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'flip lid', geos: lid, at: [0, 0, 0], explode: [0, 0, p.H + 12] },
      { part: 3, tag: 'lid skirt and bead / catch', geos: catchG, at: [0, 0, 0],
        explode: [[0, 0, 8], [p.L / 2, 0, 0]], jump: true },
      { part: 4, tag: 'keeper rim on the mouth', geos: rim, at: [0, 0, 0], explode: [p.rim + 8, 0, 0], stage: 1 },
      { part: 5, tag: 'living-hinge web', geos: web, at: [0, 0, 0], explode: [0, -p.W, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 2.7, X = x => 22 + x * k, Z = z => 180 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const H = q => rot2(q, d.hx, d.hz, d.theta), S = q => H(rot2(q, d.x1, d.zTop, d.phi));
    const state = p.s === 0 ? 'HELD · bead under the rim' : Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — bead over the crest'
      : d.remaining > 0 ? 'skirt flexing out · ' + d.remaining.toFixed(2) + ' mm still under' : p.s === 1 ? 'RELEASED' : 'clear · lid swinging on the web';
    svg.setAttribute('viewBox', '0 0 300 200');
    svg.innerHTML = `${poly(rect(0, 0, p.L, p.floor), '--p3')}${poly(rect(0, p.floor, p.wall, d.zTop - p.floor), '--p3')}
      ${poly(rect(p.L - p.wall, p.floor, p.wall, p.H - p.floor), '--p3')}${poly(rimPts(p), '--p6')}
      ${poly(rect(p.wall, d.zTop - p.web, p.webL, p.web), '--p1')}
      ${poly(rect(d.hx, d.zLid, d.x1 - d.hx, p.lidT).map(H), '--p4')}${poly(rect(d.x1 - p.tab, d.zTop, p.tab, p.tabH).map(H), '--p4')}
      ${poly(lipPts(d).map(S), '--p5')}
      <path d="M${X(p.L + 9)} ${Z(p.H + 7)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section at the mid-plane · load +Z · skirt flexes out, bead clears the rim, lid swings on the web</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${state} · web ${p.web.toFixed(1)} mm · skirt ${(d.phi / rad).toFixed(0)}°</text>`;
  }
  Atlas.run({
    title: 'Tic Tac lid lip', eyebrow: 'design-library / latches / tic-tac-lid-lip',
    blurb: 'A box with a flip lid on a living hinge. A skirt on the lid\'s front edge carries a bead that tucks under a rim on the mouth; stroke flexes the skirt out until the bead clears the rim, then swings the lid open on the web.',
    meta: [['Row', 'L2-16'], ['Exemplar', 'Ferrero Tic Tac flip lid'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z. The bead\'s upper face bears on the rim\'s lower face; the front wall carries it. The living hinge holds nothing.',
      '<b>Stroke.</b> 0 to 0.4 the skirt swings outward about its root at the lid\'s top-front edge until the bead is past the rim\'s outer face, then relaxes; 0.4 to 1 the lid swings about the web\'s lid-side top corner. Both are rigid stand-ins for a bending part; the web is drawn unbent.',
      '<b>Click.</b> The bead passing the rim crest. In this rigid approximation overlap and click coincide at the same stroke. Force and sound are unmeasured.',
      '<b>Teaching pose.</b> The near half of everything is cut away, so the cut face is the section drawing: the hinge slot under the web, the bead under the rim, the cavity. The back wall stands to the lid top so the web has something to spring from.',
      '<b>Mould.</b> The lip is an annular undercut — side action N only if hot stripping is qualified; otherwise split. Part around the box profile, off the land. Gate through the web in PP; a printed PETG coupon is geometry only.',
      '<b>Colour / print.</b> Body --p3 Overture red PETG; lid --p4 Overture white PETG; skirt and bead --p5 Overture green PETG; rim --p6 Overture black PETG; web --p1 Anycubic grey PETG. Print the cut face on the bed so the web is a layer-parallel band; watch the thin neck.'
    ],
    public: {
      title: 'Tic Tac lid lip', eyebrow: 'Moraine Works / latches / tic tac lid',
      blurb: 'A flip lid on a thin web, held shut by a bead on its skirt that has to climb over a rim.',
      meta: [['Catch', 'lid lip on a living hinge'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A small box whose lid stays shut until you lift it past a shallow bead.',
        '<b>How it releases.</b> Stroke first flexes the skirt outward until its bead is clear of the rim, then swings the lid about the web. Both motions are drawn as rigid swings standing in for a bending part.',
        '<b>The click.</b> The bead crossing the rim crest. This drawing does not assign a force.',
        '<b>What you are looking at.</b> The near half is cut away; the cut face is the section — the hinge slot under the thin web at the back, the bead tucked under the rim at the front.',
        '<b>Making it.</b> The lip is an annular undercut. Side action is not required only if hot stripping is qualified; otherwise the tool splits. A living hinge wants flow through the web in a suitable resin. A printed coupon checks shape, not hinge life.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Flex the skirt out over the rim, then swing the lid on the web.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Seat under the rim and the skirt-to-rim gap. Capture is rim minus this.', affects: 'all' },
      { key: 'rim', label: 'Rim / bead bump', min: 0.6, max: 3.2, step: 0.1, unit: ' mm', note: 'Height of the keeper bump and of the matching bead. Below clearance there is no hold.', affects: 'all' },
      { key: 'phiMax', label: 'Skirt flex at full stroke', min: 10, max: 45, step: 1, unit: '°', note: 'How far the skirt is swung. If the bead needs more than this to clear, the lid never opens.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated capture', d.capture.toFixed(2) + ' mm (rim − clr)', d.capture <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK — no seated capture' : d.stuck ? 'NEVER CLEARS at this flex' : 'release: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Bead vs rim', Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — crest' : d.remaining > 0 ? 'under rim · ' + d.remaining.toFixed(2) + ' mm to clear' : p.s === 1 ? 'RELEASED' : 'clear · lid opening', d.falseClick ? 'warn' : 'ok'],
      ['Skirt swing', (d.phi / rad).toFixed(0) + '° now · clears at ' + d.clearDeg.toFixed(1) + '° of ' + p.phiMax + '°', d.stuck ? 'warn' : 'ok'],
      ['Hinge web', p.web.toFixed(1) + ' mm thick × ' + p.webL.toFixed(1) + ' mm · slot ' + d.slot.toFixed(1) + ' mm under it', 'ok'],
      ['Load / land', '+Z on the lid · bead upper face → rim lower face', 'ok']
    ],
    works: { touch: [['lid skirt', 'keeper rim']], moves: ['flip lid', 'lid skirt'], stays: ['sectioned box', 'keeper rim', 'living-hinge'] },
    parts: [
      { n: 1, name: 'Box body — sectioned cavity', tok: '--p3' },
      { n: 2, name: 'Flip lid', tok: '--p4' },
      { n: 3, name: 'Skirt and bead on the lid — catch', tok: '--p5' },
      { n: 4, name: 'Rim on the mouth — keeper', tok: '--p6' },
      { n: 5, name: 'Living-hinge web', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [22, -2, 12], span: 50, theta: 1.3, phi: 1.2 }
  });
})();
