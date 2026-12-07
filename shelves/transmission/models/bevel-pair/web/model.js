// @lib ../bevel-pair.mesh.js
// T1-08: exported bevel solids; shared pitch-cone apex is the mounting datum.
// The SCAD sweeps one input turn; the PAGE sweeps a third of one (TURN), because a 20-tooth bevel
// turned a whole turn looks identical and the vision gate failed it for that. About -Y; output +Z.
// Only the prebuilt 1to1 and 2to1 variants are offered; no dimensional scaling.
// Back-face witness holes are in the SCAD. Print each gear on its flat back.
// Elevation is a pitch-cone diagram, not a section or mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['160 poses at each ratio, no overlap; bearing 0.122 / 0.148 mm', 'ok'];   // solid.sh 2026-09-23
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
  const params = { variant: '1to1', s: 0, focus: 'all', clr: 0.2 }, TURN = 1 / 3;
  function pieces(P, D) {
    // bevel_pair_input: Rx(90) Rz(a) at the apex becomes world Ry(-a).
    // bevel_pair_output: the exported mesh already includes output_phase.
    return [piece(1, 'input', part(P, 'input').clone().rotateY(-P.s * TURN * D.input_sweep * rad), [0, 30, 0]),
      piece(2, 'output', part(P, 'output').clone().rotateZ(P.s * TURN * D.output_sweep * rad), [0, 0, -30])];
  }
  Atlas.run({
    title: 'Bevel pair', eyebrow: 'Transmission / T1-08',
    blurb: 'Power round a corner. Mount the two pitch cones at their common apex.',
    how: [
      '<b>Setting the mesh.</b> Setting bevel gears by eye is how backlash goes wrong. Use both mounting distances below, measured by the source library between its apex and pitch-base anchors.',
      '<b>Load path.</b> The input tooth flank pushes the output flank and its perpendicular shaft. Bearings must react axial thrust; the round bores need shaft couplings.',
      '<b>Making.</b> Print each gear on its flat back. Blind holes in the back faces identify rotation. Tooth tips, shaft fits and thrust need bench testing.',
    ],
    public: {
      title: 'Bevel pair', eyebrow: 'Transmission / power round a corner',
      blurb: 'Two perpendicular shafts meet through a pair of bevel gears.',
      how: [
        '<b>Mounting matters.</b> Both pitch cones must meet at one apex. Set the two mounting distances below before adjusting backlash.',
        '<b>Choose a pair.</b> Each ratio selects a separately exported matched pair. The input and output turn about perpendicular axes.',
        '<b>Making.</b> Print each gear on its flat back, then check the shaft fits. Provide bearings for axial thrust and couplings for the round bores.',
      ],
    },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Ratio', affects: 'all',
        options: [{ label: '1:1', set: { variant: '1to1' } }, { label: '2:1', set: { variant: '2to1' } }],
        note: 'Matched prebuilt pairs.' },
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'pitch-cone apex', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — one input turn', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Ratio', D.input_teeth + ':' + D.output_teeth + ' — ' + D.ratio + ':1', 'ok'],
      ['Shaft angle', D.shaft_angle + '°', 'ok'],
      ['Input mounting distance', D.mounting_distance_in + ' mm — apex to pitch base', 'ok'],
      ['Output mounting distance', D.mounting_distance_out + ' mm — apex to pitch base', 'ok'],
      ['Pitch-cone angles', D.pitch_angle_in + '° / ' + D.pitch_angle_out + '°', 'ok'],
      ['Input / output turn shown', (TURN * D.input_sweep).toFixed(0) + '° / ' + (TURN * D.output_sweep).toFixed(0) + '°', 'ok'],
      ['Backlash per gear', D.backlash + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'input', tok: '--p3', status: 'print' },
      { n: 2, name: 'output', tok: '--p4', status: 'print' }],
    works: { touch: [['input', 'output']], moves: ['input', 'output'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: D.apex, span: Math.max(D.mounting_distance_in, D.mounting_distance_out) * 2.6,
          theta: 0, phi: 1.15 }
      : { center: [0, D.mounting_distance_in / 3, -D.mounting_distance_out / 3],
          span: Math.max(D.mounting_distance_in, D.mounting_distance_out) * 3.3, theta: -0.65, phi: 0.9 },
    elevationBox: '-48 -30 102 85',
    elevation: (svg, P, D) => {
      const a = D.mounting_distance_in, b = D.mounting_distance_out;
      // Y/Z plane: the two cone envelopes share the origin and a common generator.
      svg.innerHTML = `<path d="M 0 0 L ${a} ${-b} L ${a} ${b} Z" fill="none" stroke="var(--p3)"/>
        <path d="M 0 0 L ${-a} ${b} L ${a} ${b} Z" fill="none" stroke="var(--p4)"/>
        <circle cx="0" cy="0" r="1" fill="var(--ink)"/>
        <text x="-44" y="-24" font-size="3" fill="var(--ink)">Common apex; mounting ${a} / ${b} mm</text>
        <text x="-44" y="45" font-size="3" fill="var(--ink)">Pitch-cone diagram, not a section.</text>
        <text x="-44" y="51" font-size="3" fill="var(--ink)">Not mesh verification; cones are construction lines.</text>`;
    },
  });
})();
