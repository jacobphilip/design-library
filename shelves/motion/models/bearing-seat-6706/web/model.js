// @lib ../bearing-seat-6706.mesh.js
// M2-02: exported solids only; s follows bearing_seat_6706() POSE exactly.
// dz=lift*max(0,1-abs(4*POSE-2)); rz=clamp_lift*min(1,4*POSE,4*(1-POSE)).
// lift=6, clamp_lift=8 mm. Bearing +dz; clamp-ring and screws +rz; nuts/housing stay.
// SCAD prescribes translation, not screw rotation. Preserve manifest motion windows.
// CHOICE: no exported frames; retain the loaded housing rigidly, without elastic recovery.
// Translucent printed parts expose the contact; elevation is a diagram, not verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['24 poses, no overlap; race seated, clamp ring and all three screws bearing', 'ok'];   // solid.sh 2026-09-23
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
  function piece(n, tag, geo, explode) {
    return { part: n, tag, geos: [geo], at: [0, 0, 0], explode };
  }
  const params = { s: 0, focus: 'all', clr: 0.1 };
  const lift = 6, clamp_lift = 8; // bearing-seat-6706.scad motion constants.
  function motion(P) {
    return { dz: lift * Math.max(0, 1 - Math.abs(4 * P.s - 2)),
      rz: clamp_lift * Math.min(1, 4 * P.s, 4 * (1 - P.s)) };
  }
  function pieces(P) {
    const q = motion(P);
    const out = [piece(1, 'housing', part(P, 'housing').clone(), [0, 0, 0]),
      piece(3, 'bearing', part(P, 'bearing').clone().translate(0, 0, q.dz), [0, 0, 18]),
      piece(2, 'clamp-ring', part(P, 'clamp-ring').clone().translate(0, 0, q.rz), [0, 0, 30])];
    for (let i = 1; i <= 3; i++) {
      out.push(piece(3, 'screw' + i, part(P, 'screw' + i).clone().translate(0, 0, q.rz), [0, 0, 44]));
      out.push(piece(3, 'nut' + i, part(P, 'nut' + i).clone(), [0, 0, -12]));
    }
    return out;
  }
  function stage(P) {
    return P.s === 0 || P.s === 1 ? 'Clamped on outer race' : P.s < 0.25 ? 'Releasing clamp ring'
      : P.s < 0.5 ? 'Withdrawing bearing' : P.s < 0.75 ? 'Pressing bearing home' : 'Lowering clamp ring onto race';
  }
  const how = [
    '<b>Assembly.</b> The NEMA 17 cycloidal gearbox uses this seat at its output flange. The slider releases the clamp, withdraws the bearing, presses it home, then lowers the ring and screws onto the outer race.',
    '<b>Load path.</b> The outer race sits on the housing shoulder and projects above the housing. The ring lands on that race, transferring clamp load through the screws and captured nuts. Its centre relief clears the inner race and seals. Printed parts are translucent to show this contact.',
    '<b>Fit is UNVERIFIED.</b> Print the three connected ring-shaped seats in PETG, openings up. One, two and three recessed dots identify the bore diameters below. Press the actual bearing into each using only the outer race. Choose a seat that holds without cracking or distorting the thin race; check that the bearing still turns freely and record the dot count. Verify the actual race edges and nut pockets separately.',
    '<b>Making and display.</b> Print the unloaded housing with FREE=true, base down, and the clamp ring flat. The available mesh retains the loaded bore throughout this rigid assembly stroke; elastic recovery and screw rotation are not shown.',
  ];
  Atlas.run({
    title: '6706 bearing seat and clamp', eyebrow: 'Motion / M2-02',
    blurb: 'A thin bearing lands on a shoulder; a separate ring clamps its outer race.',
    how,
    public: {
      title: 'Thin-section bearing seat', eyebrow: 'Motion / bearing support',
      blurb: 'A shoulder supports the outer race while a ring holds it axially.',
      how,
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'clamp ring on the race', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — release, withdraw, press, clamp', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Rigid assembly stroke; loaded housing shape retained.' },
    ],
    readouts: (P, D) => [
      ['Now', stage(P), 'ok'],
      ['Fit', 'UNVERIFIED — design values; a printed three-size coupon decides the fit', 'warn'],
      ['Free bore / diametral interference', D.seat_bore + ' / ' + D.interference + ' mm — design values', 'warn'],
      ['Shoulder thickness / radial width', D.shoulder_thickness + ' / ' + D.shoulder_radial_width + ' mm', 'ok'],
      ['Ring clearance above housing when clamped', D.clamp_gap_to_housing + ' mm — ring bears on race', 'ok'],
      ['Centre relief', D.relief_d + ' mm — race and seal edges unverified', 'warn'],
      ['Clamp screws / length', D.clamp_bolts + ' screws / ' + D.bolt_length + ' mm', 'ok'],
      ['Displayed loaded bore', D.assembled_bore + ' mm — seated source value; elastic recovery not shown', 'warn'],
      ['Coupon: 1 / 2 / 3 dots', D.coupon_diameters.join(' / ') + ' mm bores; check retention and free turning', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'housing (translucent)', tok: '--p3', status: 'print', opacity: 0.45 },
      { n: 2, name: 'clamp ring (translucent)', tok: '--p4', status: 'print', opacity: 0.45 },
      { n: 3, name: 'bearing, three screws and three nuts', tok: '--p7', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays,
      motion_windows: MESH.data.variants.default.manifest.motion_windows },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P);
      return P.focus === 'detail'
        ? { center: [0, -D.assembled_bore / 2, D.clamp_bottom + (q.dz + q.rz) / 2], span: 26, theta: -1.57, phi: 1.2 }
        : { center: [0, 0, 8], span: 72, theta: -0.8, phi: 0.8 };
    },
    elevationBox: '-30 -25 60 42',
    elevation: (svg, P, D) => {
      const q = motion(P), b = D.bearing_bottom + q.dz, c = D.clamp_bottom + q.rz;
      svg.innerHTML = `<path d="M -23 ${-D.clamp_bottom + D.clamp_gap_to_housing} V ${-D.shoulder_thickness} H ${-D.relief_d / 2}
          M 23 ${-D.clamp_bottom + D.clamp_gap_to_housing} V ${-D.shoulder_thickness} H ${D.relief_d / 2}" fill="none" stroke="var(--p3)"/>
        <path d="M ${-D.assembled_bore / 2} ${-b - 4} V ${-b} H ${D.assembled_bore / 2} V ${-b - 4}" fill="none" stroke="var(--p7)"/>
        <path d="M -27 ${-c} H ${-D.relief_d / 2} M ${D.relief_d / 2} ${-c} H 27" stroke="var(--p4)"/>
        <text x="-28" y="-21" font-size="2.8" fill="var(--ink)">Ring lands on the outer race</text>
        <text x="-28" y="7" font-size="2.8" fill="var(--ink)">Assembly diagram, not a section.</text>
        <text x="-28" y="13" font-size="2.8" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
