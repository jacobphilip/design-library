// @lib ../bearing-seat-685.mesh.js
// M2-01: exported solids only; s reproduces the SCAD POSE assembly stroke.
// bearing_seat_685(): travel=lift*(1-abs(2*POSE-1)), lift=6 mm;
// bearing_685(shoulder_t+travel) translates the POSE=0 bearing by travel on +z.
// CHOICE: export has no frames. Retain the loaded boss rigidly; elastic recovery is NOT shown.
// Translucent printed boss exposes the race/shoulder; elevation is a diagram, not verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['24 poses, no overlap; the race seated on its shoulder', 'ok'];   // solid.sh 2026-09-23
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
  const lift = 6; // bearing-seat-685.scad: lift.
  function motion(P) { return lift * (1 - Math.abs(2 * P.s - 1)); }
  function pieces(P) {
    return [piece(1, 'boss', part(P, 'boss').clone(), [0, 0, 0]),
      piece(2, 'bearing', part(P, 'bearing').clone().translate(0, 0, motion(P)), [0, 0, 15])];
  }
  const how = [
    '<b>Assembly.</b> The NEMA 17 cycloidal gearbox uses this seat to support the hub on the motor side. The slider withdraws the bearing, then presses its outer race down to the shoulder.',
    '<b>Load path.</b> The outer race bears on the cylindrical seat and the narrow shoulder. The centre relief must clear the rotating inner race and seals; check their actual edges. The printed boss is translucent to reveal the shoulder.',
    '<b>Fit is UNVERIFIED.</b> Print the connected three-seat coupon in PETG with its openings up. One, two and three recessed dots identify the bore diameters below. Try the actual bearing in each, pressing only on its outer race. Choose the seat that holds it without cracking or making it turn stiffly, and record the dot count.',
    '<b>Making and display.</b> Print the unloaded boss with FREE=true, base down. The available mesh shows the loaded bore and is held rigid throughout the animation; elastic recovery and press force are not shown.',
  ];
  Atlas.run({
    title: '685 bearing seat', eyebrow: 'Motion / M2-01',
    blurb: 'A small bearing presses into a printed boss and lands on an outer-race shoulder.',
    how,
    public: {
      title: 'Small bearing seat', eyebrow: 'Motion / bearing support',
      blurb: 'A printed seat locates the outer race while leaving the inner race free to turn.',
      how,
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'race on its shoulder', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — withdraw, then press home', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Rigid assembly stroke; loaded seat shape retained.' },
    ],
    readouts: (P, D) => [
      ['Now', P.s === 0 || P.s === 1 ? 'Outer race on shoulder' : P.s < 0.5 ? 'Withdrawing bearing' : 'Pressing toward shoulder', 'ok'],
      ['Fit', 'UNVERIFIED — design values; a printed three-size coupon decides the fit', 'warn'],
      ['Free bore / diametral interference', D.seat_bore + ' / ' + D.interference + ' mm — design values', 'warn'],
      ['Shoulder thickness / radial width', D.shoulder_thickness + ' / ' + D.shoulder_radial_width + ' mm', 'ok'],
      ['Centre relief / inner-race radial clearance', D.relief_d + ' / ' + D.inner_race_radial_clearance + ' mm — race edges unverified', 'warn'],
      ['Displayed loaded bore / radial expansion', D.assembled_bore + ' / ' + D.radial_expansion + ' mm — seated source values; recovery not shown', 'warn'],
      ['Coupon: 1 / 2 / 3 dots', D.coupon_diameters.join(' / ') + ' mm bores; try the actual outer race', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'boss (translucent)', tok: '--p3', status: 'print', opacity: 0.45 },
      { n: 2, name: 'bearing', tok: '--p7', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [0, -D.assembled_bore / 2, D.shoulder_thickness + motion(P) / 2], span: 14, theta: -1.57, phi: 1.1 }
      : { center: [0, 0, 5], span: 28, theta: -0.8, phi: 0.85 },
    elevationBox: '-12 -18 24 30',
    elevation: (svg, P, D) => {
      const z = D.bearing_bottom + motion(P), r = D.assembled_bore / 2;
      svg.innerHTML = `<path d="M ${-r} -7 V ${-D.shoulder_thickness} H ${-D.relief_d / 2} M ${r} -7 V ${-D.shoulder_thickness} H ${D.relief_d / 2}"
          fill="none" stroke="var(--p3)"/>
        <path d="M ${-r} ${-z - 5} V ${-z} H ${r} V ${-z - 5}" fill="none" stroke="var(--p7)"/>
        <text x="-11" y="-15" font-size="1.4" fill="var(--ink)">Outer race presses to shoulder</text>
        <text x="-11" y="5" font-size="1.4" fill="var(--ink)">Assembly diagram, not a section.</text>
        <text x="-11" y="9" font-size="1.4" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
