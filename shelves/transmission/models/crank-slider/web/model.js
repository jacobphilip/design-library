// @lib ../crank-slider.mesh.js
// T1-31: four exported solids; page and SCAD sweep one crank revolution.
// cs_crank(), cs_x() and cs_rod_angle() supply the rigid linkage pose.
// Rod is unseated from its POSE=0 crank pin, rotated, then placed on the moving pin.
// Slider translates only; way stays fixed. Pin centres remain rod_length apart.
// Print crank/slider pin-up, rod flat and way base-down; provide axial retainers.
// Elevation is a linkage diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['145 poses, no overlap; crank, rod and slider bearing 0.100 mm', 'ok'];   // solid.sh 2026-09-22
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
  function spin(P, name, x, y, angle) {
    return part(P, name).clone().translate(-x, -y, 0).rotateZ(angle * rad).translate(x, y, 0);
  }
  const params = { s: 0, focus: 'all', clr: 0.1 };
  function motion(P, D) {
    const a = P.s * D.crank_sweep * rad;
    const x = D.crank_radius * Math.cos(a), y = D.crank_radius * Math.sin(a);
    // Direct translations of cs_x() and cs_rod_angle(), in radians here.
    const slider = x + Math.sqrt(D.rod_length * D.rod_length - y * y);
    return { a, x, y, slider, rod: Math.atan2(-y, slider - x) };
  }
  function pieces(P, D) {
    const q = motion(P, D);
    return [piece(1, 'crank', part(P, 'crank').clone().rotateZ(q.a), [0, 0, -22]),
      piece(2, 'rod', part(P, 'rod').clone().translate(-D.crank_radius, 0, 0)
        .rotateZ(q.rod - D.rod_angle * rad).translate(q.x, q.y, 0), [0, 0, 22]),
      piece(3, 'slider', part(P, 'slider').clone().translate(q.slider - D.slider_x, 0, 0), [0, 0, 0]),
      piece(4, 'way', part(P, 'way').clone(), [0, 0, -22])];
  }
  Atlas.run({
    title: 'Crank slider', eyebrow: 'Transmission / T1-31',
    blurb: 'Rotation becomes reciprocation, but the slider motion is not sinusoidal.',
    how: [
      '<b>The surprising position.</b> At a quarter turn the connecting rod is tilted, so the slider has already passed mid-stroke. The measured quadrature position and offset appear below.',
      '<b>Two constrained eyes.</b> The rod translates and rotates together; both pin centres remain one rod length apart. The slider stays on the straight way.',
      '<b>Load path.</b> The crank pin pushes a rod eye, then the slider pin and the way faces. Dead centres are singular positions, not a constant gear ratio.',
      '<b>Making.</b> Print crank and slider pin-up, rod flat and way base-down. Supply axial retainers and check journal and way fits.',
    ],
    public: {
      title: 'Crank slider', eyebrow: 'Transmission / rotation to reciprocation',
      blurb: 'A crank drives a block along a straight guide through a connecting rod.',
      how: [
        '<b>Not a sine wave.</b> Rod tilt shifts the slider away from mid-stroke when the crank reaches a quarter turn. Read the actual position below.',
        '<b>Watch both pins.</b> The rod follows the crank pin while its other eye stays on the slider pin. Its eye spacing never changes.',
        '<b>Making.</b> Print crank and slider pin-up, rod flat and way base-down. Fit axial retainers and check the sliding clearance.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'rod and both pins', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — one crank turn', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Not sinusoidal', 'At ' + D.quadrant_angles[1] + '° the slider is at ' + D.slider_positions[1].toFixed(2) +
        ' mm, not mid-stroke ' + D.midstroke_x + ' mm', 'ok'],
      ['Quadrature offset', D.quadrature_offset + ' mm from mid-stroke, from the source echo', 'ok'],
      ['Stroke', D.stroke + ' mm', 'ok'],
      ['Rod eye spacing', D.rod_length + ' mm throughout the turn', 'ok'],
      ['Rod / crank', D.rod_to_crank + ':1', 'ok'],
      ['Pin / way clearance', D.pin_radial_clearance + ' / ' + D.way_clearance + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['crank', 'rod', 'slider', 'way'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: [['crank', 'rod'], ['slider', 'rod'], ['way', 'slider']],
      moves: ['crank', 'rod', 'slider'], stays: ['way'] },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P, D);
      return P.focus === 'detail'
        ? { center: [(q.x + q.slider) / 2, q.y / 2, 0], span: D.rod_length * 1.4, theta: -0.65, phi: 0.25 }
        : { center: [D.midstroke_x / 2, 0, -3], span: D.rod_length * 2.3, theta: -0.7, phi: 0.5 };
    },
    elevationBox: '-18 -20 92 48',
    elevation: (svg, P, D) => {
      const q = motion(P, D);
      svg.innerHTML = `<circle r="${D.crank_radius}" fill="none" stroke="var(--p3)"/>
        <path d="M 0 0 L ${q.x} ${-q.y} L ${q.slider} 0" fill="none" stroke="var(--p4)"/>
        <path d="M ${D.slider_positions[2]} 0 H ${D.slider_positions[0]}" stroke="var(--p6)"/>
        <circle cx="${q.x}" cy="${-q.y}" r="1" fill="var(--p3)"/>
        <circle cx="${q.slider}" cy="0" r="1" fill="var(--p5)"/>
        <text x="-16" y="20" font-size="3" fill="var(--ink)">Linkage diagram, not a section.</text>
        <text x="-16" y="26" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
