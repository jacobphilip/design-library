// @lib ../four-bar.mesh.js
// T1-30: a linkage is a ratio too; four exported solids, open assembly branch.
// Page sweeps crank 270 degrees (SCAD POSE=3*s/4), versus the source's 360 degrees.
// fb_a(), fb_b() and fb_angle() define both moving pin centres and link angles.
// Coupler translates AND rotates relative to its exported POSE=0 orientation.
// The shortened sweep makes s=0, 0.5 and 1 distinct; full-cycle metrics quote DERIVED.
// Print links flat, pins up. Elevation is a linkage diagram, not mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['48 poses, no overlap; all four joints bearing 0.100 mm', 'ok'];   // solid.sh 2026-09-23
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
  function motion(P, D) {
    const [a, b, c, d] = D.lengths_crank_coupler_rocker_ground;
    const theta = P.s * 3 / 4 * D.crank_sweep * rad;
    const A = [a * Math.cos(theta), a * Math.sin(theta)];
    // fb_b(): positive circle-intersection branch; evaluate motion, never remake a link.
    const v = [d - A[0], -A[1]], L = Math.hypot(...v), u = v.map(x => x / L);
    const x = (b * b - c * c + L * L) / (2 * L), h = Math.sqrt(b * b - x * x);
    const B = [A[0] + x * u[0] - h * u[1], A[1] + x * u[1] + h * u[0]];
    return { theta, A, B, coupler: Math.atan2(B[1] - A[1], B[0] - A[0]),
      rocker: Math.atan2(B[1], B[0] - d) };
  }
  function pieces(P, D) {
    const q = motion(P, D), zero = motion({ s: 0 }, D), d = D.lengths_crank_coupler_rocker_ground[3];
    return [piece(1, 'crank', part(P, 'crank').clone().rotateZ(q.theta), [0, 0, 16]),
      piece(2, 'coupler', part(P, 'coupler').clone().translate(-zero.A[0], -zero.A[1], 0)
        .rotateZ(q.coupler - zero.coupler).translate(q.A[0], q.A[1], 0), [0, 0, 30]),
      piece(3, 'rocker', part(P, 'rocker').clone().translate(-d, 0, 0)
        .rotateZ(q.rocker - zero.rocker).translate(d, 0, 0), [0, 0, 16]),
      piece(4, 'ground', part(P, 'ground').clone(), [0, 0, -16])];
  }
  Atlas.run({
    title: 'Four-bar', eyebrow: 'Transmission / T1-30',
    blurb: 'A linkage is a ratio too: a rotating crank drives a rocker through unequal forward and return times.',
    how: [
      '<b>A linkage is a ratio too.</b> Uniform crank rotation produces a changing rocker speed. The full-cycle swing and forward/return time ratio come from the source echo.',
      '<b>Follow both eyes.</b> The coupler translates with the crank pin and rotates to meet the rocker pin. The open circle-intersection branch keeps both eyes seated.',
      '<b>Transmission angle.</b> The minimum acute angle between coupler and rocker describes their least favourable force-transfer geometry; it is not a load rating.',
      '<b>Making.</b> Print all four parts flat with pins up. Add axial retainers and check the journals. Ground stays fixed throughout.',
    ],
    public: {
      title: 'Four-bar', eyebrow: 'Transmission / rotation to rocking',
      blurb: 'A linkage is a ratio too: steady input rotation produces rocking motion with unequal stroke times.',
      how: [
        '<b>Watch the coupler.</b> It moves and turns at once, keeping one eye on each moving pin while the two ground pivots stay fixed.',
        '<b>Compare the times.</b> At steady crank speed the increasing-angle rocker stroke takes longer than the return. Read the full-cycle time ratio below.',
        '<b>Making.</b> Print the links flat with pins up, fit axial retainers and check the journal clearances.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'coupler and both pins', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — three-quarter crank turn', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Readouts describe the full cycle; the page stops before the starting pose repeats.' },
    ],
    readouts: (P, D) => [
      ['Rocker swing', D.rocker_swing_deg.toFixed(1) + '° between ' + D.rocker_min_deg.toFixed(1) +
        '° and ' + D.rocker_max_deg.toFixed(1) + '° over a full crank turn', 'ok'],
      ['Forward / return time ratio', D.time_ratio_forward_return.toFixed(3) +
        ':1 — increasing rocker angle takes longer, at uniform crank speed', 'ok'],
      ['Crank travel per stroke', D.forward_crank_deg + '° forward / ' + D.return_crank_deg + '° return', 'ok'],
      ['Minimum transmission angle', D.minimum_transmission_angle_deg.toFixed(1) +
        '° — smallest acute angle between coupler and rocker over the full cycle', 'ok'],
      ['Link lengths', D.lengths_crank_coupler_rocker_ground.join(' / ') + ' mm — crank / coupler / rocker / ground', 'ok'],
      ['Ground', 'Both ground pivots stay fixed; the coupler both translates and rotates', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['crank', 'coupler', 'rocker', 'ground'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P, D), lengths = D.lengths_crank_coupler_rocker_ground;
      return P.focus === 'detail'
        ? { center: [(q.A[0] + q.B[0]) / 2, (q.A[1] + q.B[1]) / 2, 4],
            span: lengths[1] * 1.35, theta: -0.6, phi: 0.3 }
        : { center: [lengths[3] / 2, lengths[2] / 3, 0], span: lengths[3] * 1.9, theta: -0.65, phi: 0.4 };
    },
    elevationBox: '-22 -50 96 84',
    elevation: (svg, P, D) => {
      const q = motion(P, D), d = D.lengths_crank_coupler_rocker_ground[3];
      svg.innerHTML = `<path d="M 0 0 H ${d}" stroke="var(--p6)" stroke-width="2"/>
        <path d="M 0 0 L ${q.A[0]} ${-q.A[1]}" stroke="var(--p3)" stroke-width="2"/>
        <path d="M ${q.A[0]} ${-q.A[1]} L ${q.B[0]} ${-q.B[1]}" stroke="var(--p4)" stroke-width="2"/>
        <path d="M ${d} 0 L ${q.B[0]} ${-q.B[1]}" stroke="var(--p5)" stroke-width="2"/>
        <text x="-20" y="23" font-size="3" fill="var(--ink)">Linkage diagram, not a section.</text>
        <text x="-20" y="30" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
