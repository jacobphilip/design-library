// @lib ../d-flat-clamp-hub.mesh.js
// M3-01: exported solids only; page s is d_flat_hub() POSE.
// tip_y=flat_y+backout*(1-abs(2*POSE-1)), backout=2 mm; screw translates +y.
// d_flat_set_screw(tip_y) is already oriented along +y at the echoed screw_z.
// Shaft stays offset against opposite bore wall; hub and nut stay. No invented screw spin.
// CHOICE: translucent hub reveals the screw tip/flat; hardware shares one grey material group.
// Elevation is a contact diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['24 poses, no overlap; the set screw solved onto the flat', 'ok'];   // solid.sh 2026-09-23
  function variant(P) { return MESH.data.variants[P.variant || 'default']; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g)) {
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    }
    return D;
  }
  function part(P, name) {
    const key = (P.variant || 'default') + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  function piece(n, tag, geo, explode, stage = 0) {
    return { part: n, tag, geos: [geo], at: [0, 0, 0], explode, stage };
  }
  const params = { s: 0, focus: 'all', clr: 0.1 };
  const backout = 2; // d-flat-clamp-hub.scad: backout.
  function motion(P) { return backout * (1 - Math.abs(2 * P.s - 1)); }
  function pieces(P) {
    return [piece(1, 'hub', part(P, 'hub').clone(), [0, 0, 0]),
      // Explode removes the screw before lifting its nut, then withdraws the shaft.
      piece(2, 'shaft', part(P, 'shaft').clone(), [0, 0, -24], 2),
      piece(2, 'set-screw', part(P, 'set-screw').clone().translate(0, motion(P), 0), [0, 18, 0]),
      piece(2, 'nut', part(P, 'nut').clone(), [0, 0, 20], 1)];
  }
  const how = [
    '<b>Assembly.</b> The NEMA 17 cycloidal gearbox uses this clamp connection for its eccentric hub on the motor shaft. This row shows the plain hub; the gearbox supplies the eccentric body.',
    '<b>Load path.</b> The captured nut supports a screw whose tip presses onto the shaft flat. The shaft rests against the opposite bore wall. The slider backs the screw out, then drives it to that flat and stops. It reproduces axial travel only; the thread envelopes do not rotate.',
    '<b>Fit is UNVERIFIED.</b> Print the three-size D-bore and nut-slot coupon in PETG with the shaft holes vertical. One, two and three recessed dots identify the bore diameters below. Try the actual shaft and nut: choose a bore that slides onto the shaft with little play and a slot that accepts the nut while preventing it from turning. The two-dot nut slot is smaller and the three-dot slot larger than the one-dot slot; the flat depth stays the same.',
    '<b>Making.</b> Measure the actual shaft diameter and flat before choosing the coupon. Print the hub with its shaft axis vertical; the nut enters the open top pocket. The hub is translucent so you can inspect the screw tip meeting the flat. No holding torque is established.',
  ];
  Atlas.run({
    title: 'D-flat clamp hub', eyebrow: 'Motion / M3-01',
    blurb: 'A captured nut guides a screw onto the shaft flat and holds the shaft against the opposite wall.',
    how,
    public: {
      title: 'D-flat shaft clamp', eyebrow: 'Motion / shaft connection',
      blurb: 'A screw presses onto a flat to hold a printed hub on a shaft.',
      how,
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'screw tip on the flat', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — back out, then drive onto flat', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Now', P.s === 0 || P.s === 1 ? 'Screw tip at flat stop' : P.s < 0.5 ? 'Backing screw away from flat' : 'Driving screw toward flat', 'ok'],
      ['Fit', 'UNVERIFIED — design values; a printed three-size coupon decides the fit', 'warn'],
      ['Shaft diameter / flat depth / across flat', D.shaft_d + ' / ' + D.flat_depth + ' / ' + D.across_flat + ' mm — measure the shaft', 'warn'],
      ['D-bore diameter / across flat', D.bore_d + ' / ' + D.bore_across_flat + ' mm — design values', 'warn'],
      ['Nut pocket across flats', D.nut_pocket_af + ' mm — design value; try the actual nut', 'warn'],
      ['Flat contact / screw axis height', D.contact_y + ' / ' + D.screw_z + ' mm — source coordinates', 'ok'],
      ['Screw gap at the seated stop', D.screw_gap + ' mm — source echo at rest', 'ok'],
      ['Coupon: 1 / 2 / 3 dots', D.coupon_diameters.join(' / ') + ' mm D-bores; flat depth unchanged', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'hub (translucent)', tok: '--p3', status: 'print', opacity: 0.45 },
      { n: 2, name: 'shaft, set screw and nut', tok: '--p7', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [0, D.contact_y + motion(P) / 2, D.screw_z], span: 12, theta: 0.4, phi: 0.85 }
      : { center: [0, 1, 6], span: 31, theta: 0.65, phi: 0.85 },
    elevationBox: '-7 -6 28 20',
    elevation: (svg, P, D) => {
      const tip = D.screw_tip_y + motion(P);
      svg.innerHTML = `<path d="M ${D.contact_y} -4 V 4" stroke="var(--p7)"/>
        <path d="M ${tip + 8} -1.5 H ${tip} V 1.5 H ${tip + 8}" fill="none" stroke="var(--p7)"/>
        <path d="M ${-D.shaft_d / 2 - D.shaft_offset} -4 V 4" stroke="var(--p3)"/>
        <text x="-6" y="7" font-size="1.4" fill="var(--ink)">Screw-to-flat contact diagram.</text>
        <text x="-6" y="11" font-size="1.4" fill="var(--ink)">Not a section or mesh verification.</text>`;
    },
  });
})();
