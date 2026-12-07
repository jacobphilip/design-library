// @lib ../nema17-face-mount.mesh.js
// G1-01: exported solids only; page s is the SCAD POSE, seated -> lift -> lower.
// nema17_face_mount(): travel=lift*(1-abs(2*POSE-1)), lift=5 mm.
// nema17_face_plate(travel) and nema17_screw(i,travel) translate +z; motor stays.
// CHOICE: translucent plate exposes the pilot; bought meshes share one grey material group.
// Elevation is an assembly diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['24 poses, no overlap; plate seated on the pilot, all four screws bearing', 'ok'];   // solid.sh 2026-09-23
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
  const lift = 5; // nema17-face-mount.scad: lift, not a dimension control.
  function motion(P) { return lift * (1 - Math.abs(2 * P.s - 1)); }
  function pieces(P) {
    const z = motion(P);
    const out = [piece(1, 'plate', part(P, 'plate').clone().translate(0, 0, z), [0, 0, 22]),
      piece(2, 'motor', part(P, 'motor').clone(), [0, 0, 0])];
    for (let i = 1; i <= 4; i++) out.push(piece(2, 'screw' + i,
      part(P, 'screw' + i).clone().translate(0, 0, z), [0, 0, 36]));
    return out;
  }
  const how = [
    '<b>Assembly.</b> The NEMA 17 cycloidal gearbox uses this plate to locate its housing on the motor pilot. The slider lifts the plate and screws, then lowers them onto the motor face.',
    '<b>Load path.</b> The screw heads press the plate against the motor face; the pilot locates it sideways. The translucent plate lets you see the pilot entering its recess. Screw threads are envelopes, and this motion does not model tightening.',
    '<b>Fit is UNVERIFIED.</b> Print the three-size pilot-and-bolt coupon in PETG, pilot pockets up. Count the recessed dots: one is the design size, two is smaller, three is larger, by the diameter changes below. Try the actual motor pilot and screw in each. Choose a pilot recess that seats flat without rocking or forcing, and a bolt hole that clears the screw.',
    '<b>Making.</b> Print the plate with the pilot pocket up. Measure the actual shaft projection and tapped depth before assembly; the displayed shaft length is an unverified envelope.',
  ];
  Atlas.run({
    title: 'NEMA 17 face mount', eyebrow: 'Grabs / G1-01',
    blurb: 'The pilot locates the plate; the motor face and screw heads carry the clamp load.',
    how,
    public: {
      title: 'Stepper motor face mount', eyebrow: 'Grabs / motor mounting',
      blurb: 'A recessed pilot locates a printed plate on a motor face.',
      how,
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'pilot in its recess', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — lift, then lower onto motor', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Now', P.s === 0 || P.s === 1 ? 'Seated on motor face' : P.s < 0.5 ? 'Lifting plate and screws' : 'Lowering onto pilot', 'ok'],
      ['Fit', 'UNVERIFIED — design values; a printed three-size coupon decides the fit', 'warn'],
      ['Pilot recess / depth', D.pilot_bore + ' / ' + D.pilot_recess_depth + ' mm — design values', 'warn'],
      ['Pilot roof clearance', D.pilot_roof_gap + ' mm — design value', 'ok'],
      ['Bolt square / clearance hole', D.bolt_square + ' / ' + D.bolt_d + ' mm — design values', 'warn'],
      ['Screw engagement / minimum tapped depth', D.screw_engagement + ' / ' + D.thread_depth_min + ' mm', 'ok'],
      ['Shaft projection', D.shaft_length + ' mm — unverified; measure the motor in hand', 'warn'],
      ['Coupon: 1 / 2 / 3 dots', D.coupon_delta.join(' / ') + ' mm diameter change to both pilot recess and bolt hole', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'plate (translucent)', tok: '--p3', status: 'print', opacity: 0.45 },
      { n: 2, name: 'motor and four screws', tok: '--p7', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [0, 0, D.pilot_recess_depth / 2 + motion(P) / 2], span: 30, theta: -0.8, phi: 1.15 }
      : { center: [0, 0, -8], span: 76, theta: -0.8, phi: 1.05 },
    elevationBox: '-27 -18 54 41',
    elevation: (svg, P, D) => {
      const z = motion(P);
      svg.innerHTML = `<path d="M -23 0 H 23 M ${-D.pilot_bore / 2} 0 V -2 H ${D.pilot_bore / 2} V 0"
          fill="none" stroke="var(--p7)"/>
        <path d="M -23 ${-z} H ${-D.pilot_bore / 2} V ${-z - D.pilot_recess_depth} H ${D.pilot_bore / 2} V ${-z} H 23"
          fill="none" stroke="var(--p3)"/>
        <text x="-25" y="-13" font-size="2.5" fill="var(--ink)">Plate lowers onto the pilot</text>
        <text x="-25" y="10" font-size="2.5" fill="var(--ink)">Assembly diagram, not a section.</text>
        <text x="-25" y="16" font-size="2.5" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
