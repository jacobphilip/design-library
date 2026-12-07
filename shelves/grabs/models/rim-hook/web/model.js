// @lib ../rim-hook.mesh.js
// G2-01 G2-02 G2-03 G2-05 G2-07 rim-hook — exported solids only (rim-hook.scad owns every dimension; SOLID-SPEC).
// Five prebuilt solids, one per rim preset; the Rim choice swaps the mesh, never a dimension. Page s is the SCAD POSE:
// 0 = seated (the gate measures bearing there), 0..0.5 = rocked, 0.5..1 = lifted clear. The hook is RIGID, so the page
// moves the seated mesh by the SCAD's own lines, quoted here:
//   phi  = POSE <= 0.5 ? rock_deg * POSE / 0.5 : rock_deg          (ccw about the pocket centre (bead_t/2, -pocket_depth))
//   lift = k * sin(phi) + (POSE <= 0.5 ? 0 : lift_free * (POSE - 0.5) / 0.5),   k = lift_rock / sin(rock_deg)
//   posed = translate(0,0,lift) . about(centre) rotate([0,-phi,0])
// The rim (a sector of bead + wall) is a bought envelope drawn nominal; the hook rests DRAW_CLR above its top corners.
// Presets: the pail's rim ID is the grabs INDEX; every other number is ASSUMED (research/libraries-2026-09-24.md).
// Explode is inert on purpose: a translation of the seated hook clashes within 0.3 mm in every direction (that is the
// form-closure the rock exists for); the slider is the separation. Elevation is an XZ section drawn from DERIVED at the
// current pose (outline corners drawn square), not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['12 poses on all five rims, no overlap; the hook rests 0.05 mm over the rim\'s two top corners; hook and coupon pass the print screen', 'ok'];   // solid.sh + prints.py 2026-09-25
  const RIMS = [['default', 'Pail, 5 gal — rim ID 297'], ['paint-cup-32oz', 'Paint-mixing cup, 32 oz'], ['paint-can-1gal', 'Paint can, 1 gal — chime'],
    ['gamma-seal', 'Gamma Seal collar on the pail'], ['tote', 'Storage tote — straight rim']];
  const nameOf = Object.fromEntries(RIMS);
  function variant(P) { return MESH.data.variants[P.variant] || MESH.data.variants.default; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g))
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    return D;
  }
  function part(P, name) {
    const key = (P.variant || 'default') + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  const params = { s: 0, variant: 'default', clr: 0.3 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function motion(pose, D) {   // rim-hook.scad: phi, lift
    const k = D.lift_rock / Math.sin(D.rock_deg * rad);
    const phi = pose <= 0.5 ? D.rock_deg * pose / 0.5 : D.rock_deg;
    const lift = k * Math.sin(phi * rad) + (pose <= 0.5 ? 0 : D.lift_free * (pose - 0.5) / 0.5);
    return { phi, lift };
  }
  function pieces(P, D) {
    const m = motion(P.s, D), cx = D.bead_t / 2, cz = -D.pocket_depth;
    const hook = part(P, 'hook').clone().translate(-cx, 0, -cz).rotateY(-m.phi * rad).translate(cx, 0, cz + m.lift);
    return [
      { part: 1, tag: 'hook', geos: [hook], at: [0, 0, 0], explode: [0, 0, 0] },   // Explode is inert on purpose: the seated hook cannot translate in ANY direction (form-closed); the slider is the separation
      { part: 2, tag: 'rim', geos: [part(P, 'rim').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
    ];
  }
  const how = [
    '<b>Four numbers on the rim, not on the container.</b> The inside diameter at the rim (or none, for a straight tote rim), the wall under the bead, how thick the bead is at the top, and how far it drops. Those four size the hook: its pocket, its toe, its width, and how far it has to rock to go on. The pail preset takes its rim diameter from a recorded pail; every other preset is an assumption and says so. Any of them gives way to a tape.',
    '<b>Why the pocket is a circle.</b> A square pocket with a toe under the bead cannot be put on: five faces touch the rim at once and block every rigid motion, so the hook would have to bend. This pocket is a circle round the bead\'s section instead, and the hook goes on by rocking about the bead\'s centre — the toe swings clear of the bead, the hook lifts straight off — then rocks back to seat. Nothing flexes, so the hook can be as stiff as the load wants.',
    '<b>The load path.</b> The strap hangs outboard. A load on it rocks the hook the locking way: the toe tip presses on the wall under the bead and the top of the pocket\'s inner arc presses on the rim\'s top-inner corner, a couple across the bead\'s diagonal. Unloaded, the hook rests on the two top corners of the rim with 0.05 mm drawn between them. Rocking a curved hook on a curved rim binds at the hook\'s ends, so the width is capped from the rim radius and the rock is drawn with the small lift that clears it.',
    '<b>Printed on an end, unverified.</b> The hook stands on its flat end so the layers run round the pocket and the eye is a horizontal teardrop. No fit here has been printed. The coupon is three 6 mm sections of the pail hook on one spine — pocket and toe gap at nominal, 0.2 mm tighter and 0.2 mm looser, marked with one, two and three dots — and decides the clearance before a full hook is made.',
  ];
  const publicHow = [
    '<b>Four numbers on the rim, not on the container.</b> The inside diameter at the rim (or none, for a straight tote rim), the wall under the bead, how thick the bead is at the top, and how far it drops. Those four size the hook: its pocket, its toe, its width and its rock. The pail preset uses a recorded rim diameter; the others are assumptions and say so. Any of them gives way to a tape.',
    '<b>Why the pocket is a circle.</b> A square pocket with a toe under the bead cannot be put on rigidly — five faces touch at once and block every motion. A circle round the bead\'s section lets the hook rock about the bead\'s centre, lift straight off, and rock back to seat. Nothing flexes.',
    '<b>The load path.</b> A load on the outboard strap rocks the hook the locking way: the toe tip presses on the wall under the bead and the pocket\'s inner arc presses on the rim\'s top-inner corner. A curved hook binds at its ends when rocked on a curved rim, so the width is capped from the rim radius.',
    '<b>Printed on an end, unverified.</b> The layers run round the pocket; the eye is a horizontal teardrop. No fit has been printed; a three-section coupon at nominal, 0.2 tighter and 0.2 looser decides it.',
  ];
  function hookPoly(D) {   // the 2D profile, seated frame, corners square (the SCAD rounds the outer ones 1.2 mm)
    const cx = D.bead_t / 2, cz = -D.pocket_depth, R = D.pocket_r, tx = D.throat, xl = D.x_left, xr = D.x_right;
    const zToe = cz - Math.sqrt(R * R - (tx - cx) * (tx - cx)), a0 = Math.atan2(zToe - cz, tx - cx), a1 = (180 - D.mouth_up_deg) * rad;
    const pts = [[xl, D.mouth_z], [xl, D.z_top], [xr, D.z_top], [xr, -(D.hang + 5)], [xr - D.leg_t, -(D.hang + 5)], [xr - D.leg_t, D.z_bot], [tx, D.z_bot], [tx, zToe]];
    const n = 40;
    for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); }
    return pts;
  }
  function elevation(svg, P, D) {
    const m = motion(P.s, D), cx = D.bead_t / 2, cz = -D.pocket_depth, c = Math.cos(m.phi * rad), s = Math.sin(m.phi * rad);
    const posed = ([x, z]) => [cx + (x - cx) * c - (z - cz) * s, cz + (x - cx) * s + (z - cz) * c + m.lift];   // rotate([0,-phi,0]) about the centre, then lift
    const zmin = -D.rim_depth, zmax = D.z_top + D.lift_free + D.lift_rock + 2, xmin = D.x_left - 4, xmax = D.x_right + D.lift_free * 0.7 + 4;
    const k = Math.min(280 / (xmax - xmin), 150 / (zmax - zmin)), X = x => 10 + (x - xmin) * k, Z = z => 160 - (z - zmin) * k;
    const poly = (pts, tok, op = 1) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4" opacity="${op}"/>`;
    const rect = (x0, z0, w, h, tok) => poly([[x0, z0], [x0 + w, z0], [x0 + w, z0 + h], [x0, z0 + h]], tok);
    let out = rect(0, -D.bead_h, D.bead_t, D.bead_h, '--p4') + rect(0, -D.rim_depth, D.wall_t, D.rim_depth - D.bead_h, '--p4');
    out += poly(hookPoly(D).map(posed), '--p3', 0.9);
    const now = P.s <= 0.02 ? 'seated' : P.s <= 0.5 ? 'rocked ' + f(m.phi, 0) + '°, lifted ' + f(m.lift) + ' mm' : 'lifted ' + f(m.lift, 1) + ' mm at ' + f(D.rock_deg, 0) + '°';
    out += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section · pocket R ${f(D.pocket_r)} round a ${f(D.bead_t)} × ${f(D.bead_h)} bead · toe ${f(D.toe_reach)} mm under it · ${now}</text>`;
    out += `<text x="8" y="168" font-size="8" fill="var(--ink)">Drawn from DERIVED at the current pose (outer corners square here), not a cut from the mesh</text>`;
    svg.innerHTML = out;
  }
  Atlas.run({
    title: 'Rim hook', eyebrow: 'Grabs / G2-01 G2-02 G2-03 G2-05 G2-07',
    blurb: 'A printed hook over the beaded rim of a pail, cup, can or tote as bought — rocked on, resting on the rim, its toe on the wall under the bead.',
    how,
    public: { title: 'Rim hook', eyebrow: 'Grabs / pail, cup, can and tote rims',
      blurb: 'A printed hook over the beaded rim of a pail, cup, can or tote as bought — rocked on, resting on the rim, its toe on the wall under the bead.', how: publicHow },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Rim', affects: 'all',
        options: RIMS.map(([k, n]) => ({ label: n, set: { variant: k } })), note: 'Each is a separately exported solid; the presets are in the SCAD.' },
      { key: 's', label: 'Lift off — rock about the bead, then lift clear', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Seated at 0. Drag right to rock the toe out from under the bead and lift; drag back to seat.' },
    ],
    readouts: (P, D) => {
      const m = motion(P.s, D), assumed = /ASSUMED/.test(D.source);
      return [
        ['Rim', nameOf[P.variant || 'default'] + (D.rim_r > 0 ? ' · rim ID ' + f(D.rim_id, 0) + ' mm' : ' · straight'), 'ok'],
        ['Rim profile', 'wall ' + f(D.wall_t) + ' · bead ' + f(D.bead_t) + ' thick × ' + f(D.bead_h) + ' deep — ' + (D.source === 'rimID297_INDEX;rest_ASSUMED' ? 'rim ID recorded, the rest assumed' : assumed ? 'ASSUMED, every number' : D.source), assumed ? 'warn' : 'ok'],
        ['Pocket', 'R ' + f(D.pocket_r) + ' mm round the bead\'s section, ' + f(D.clr) + ' mm over its corners; ' + f(D.top_gap) + ' mm drawn at the top corners, ' + f(D.bottom_gap) + ' below', 'ok'],
        ['Toe', 'reaches ' + f(D.toe_reach) + ' mm under the bead, ' + f(D.clr) + ' mm off the wall; ' + f(D.toe_face) + ' mm load face', 'ok'],
        ['Rock', f(D.rock_deg, 0) + '° about the bead centre' + (D.mouth_up_deg > 0 ? ', inner arc ended ' + f(D.mouth_up_deg, 0) + '° above centre to clear' : '') + '; end bind ' + f(D.rock_bind) + ' mm, so width ' + f(D.width, 1) + ' mm', 'ok'],
        ['Now', P.s <= 0.02 ? 'seated on the rim\'s top corners' : P.s <= 0.5 ? 'rocking — ' + f(m.phi, 0) + '°, toe swinging out from under the bead' : 'lifting clear — ' + f(m.lift, 1) + ' mm up', 'ok'],
        ['Eye', f(D.eye_d) + ' mm teardrop, ' + f(D.hang, 0) + ' mm below the rim on the outboard strap' + (D.lid_rise > 0 ? ' · a screw lid stands ' + f(D.lid_rise, 0) + ' mm above this rim (assumed)' : ''), 'ok'],
        ['Print', 'standing on an end (+y): layers run round the pocket, eye pointing up', 'ok'],
        ['Fit', 'UNVERIFIED — the three-section coupon decides it', 'warn'],
        ['Mesh verification', GATE[0], GATE[1]],
      ];
    },
    parts: [
      { n: 1, name: 'rim hook', tok: '--p3', status: 'print' },
      { n: 2, name: 'the rim — bead and wall (bought)', tok: '--p4', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [D.bead_t / 2 + 4, 0, -D.hang / 2 + 6], span: Math.max(85, D.rim_depth + D.lift_free + 18), theta: -0.9, phi: 0.95 }),
    elevationBox: '0 0 300 172',
    elevation,
  });
})();
