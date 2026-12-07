// @lib ../compound-train.mesh.js
// T1-05 compound-train: four exported gears on three shaft axes; no page geometry.
// Separate middle gears are keyed to the same rigid D-shaft and move identically.
// Page and SCAD: input 360 degrees, middle -144, output +72. Both external meshes reverse.
// MEASURED: local BOSL2 echo ratios 2.5 * 2 = 5; centres 42.5685 / 36.5645 mm.
// MEASURED 2026-09-22: solid.sh 48 poses, 0.000 mm³; bearing 0.186 / 0.189 mm (clr 0.2).
// UNVERIFIED: physical shaft fits — no bench check yet.
// Printing: gears flat. Elevation is a shaft/pitch diagram, not a solid section.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, V = MESH.data.variants.default, cache = {};
  function num(k) {
    const m = new RegExp('(?:^|\\s)' + k + '=([-+\\d.eE]+)').exec(V.derived);
    if (!m || !Number.isFinite(+m[1])) throw new Error('Missing SCAD DERIVED: ' + k);
    return +m[1];
  }
  function part(name) { return cache[name] || (cache[name] = MESH.geo(V.parts[name])); }
  const params = { s: 0 };
  function derive() {
    return Object.fromEntries(['d1', 'd2', 'out_x', 'stage_z', 'ratio1', 'ratio2', 'ratio',
      'direction', 'backdrives', 'n1', 'n2', 'n3', 'n4', 'r1', 'r2', 'r3', 'r4', 'module',
      'pa', 'backlash', 'sweep', 'middle_sweep', 'output_sweep', 'bore_in', 'bore_mid',
      'bore_out', 'flat', 'phase1', 'phase2', 'width', 'axial_gap'].map(k => [k, num(k)]));
  }
  function rotated(name, x, angle) {
    return part(name).clone().translate(-x, 0, 0)
      .rotateZ(angle * Math.PI / 180).translate(x, 0, 0);
  }
  function pieces(P, D) {
    return [
      { part: 1, tag: 'input', at: [0, 0, 0], explode: [0, 0, -22],
        geos: [rotated('input', 0, P.s * D.sweep)] },
      { part: 2, tag: 'middle-wheel', at: [0, 0, 0], explode: [0, 0, -22],
        geos: [rotated('middle-wheel', D.d1, P.s * D.middle_sweep)] },
      { part: 3, tag: 'middle-pinion', at: [0, 0, 0], explode: [0, 0, 22],
        geos: [rotated('middle-pinion', D.d1, P.s * D.middle_sweep)] },
      { part: 4, tag: 'output', at: [0, 0, 0], explode: [0, 0, 22],
        geos: [rotated('output', D.out_x, P.s * D.output_sweep)] },
    ];
  }
  A.run({
    title: 'Compound train', eyebrow: 'design-library / transmission / compound-train',
    blurb: 'Two reductions multiply. One input turn produces one fifth of an output turn, in the same direction.',
    meta: [['INDEX', 'T1-05'], ['SOURCE', 'compound-train.scad'], ['MESH GATE', 'solid.sh ✓ 48 poses — bearing 0.186 / 0.189 mm']],
    how: [
      '<b>Why a seeder needs this.</b> A ground wheel and a seed plate rarely want a ratio available from one convenient gear pair. Two stages let useful tooth counts combine into the required reduction. Ground-wheel diameter and plate spacing belong to the project.',
      '<b>The shared shaft is essential.</b> The middle wheel and pinion are separate printed parts with identically oriented D-bores. Fit them to one rigid shaft with axial retention; they cannot spin independently. Both are declared moving in the solid manifest.',
      '<b>Library arithmetic.</b> Each stage ratio is calculated from the library pitch radii and checked against the tooth counts. Profile shift changes the centre distances, while the stage ratios still multiply to the reduction below.',
      '<b>Phase.</b> The source example phases a driver at minus a quarter turn and its mate at a quarter turn minus half a tooth pitch. The two driven gears therefore need different phases; both await collision checking.',
      '<b>Making.</b> Print the four gears flat. The larger D-shafts, bearings, spacers and retainers need sourcing. Measure actual shaft flats before printing. Cut timing grooves let the input and output motion be counted.',
    ],
    public: {
      eyebrow: 'Transmission / compound gears', title: 'Compound train',
      blurb: 'Two gear pairs share a shaft, so their reductions multiply.',
      meta: [['Use', 'Ground wheel to seed plate'], ['Output', 'One fifth of input speed']],
      how: [
        '<b>Why two stages.</b> A seed plate often needs a fraction of the ground wheel speed that is awkward to make with one gear pair. Combining two modest reductions gives more choices.',
        '<b>The connection.</b> The two middle gears are fixed to the same shaft. They turn together; if either slips, the intended ratio is lost.',
        '<b>Count the motion.</b> The input witness makes one full turn while the output witness advances a fifth of a turn. Each pair reverses direction, so the output follows the input direction.',
        '<b>Making.</b> Print the gears flat and fit their shaped bores to measured shafts. Supports and retention come from the surrounding machine. Both meshes have been checked through a full input turn; the printed fit has not yet been tested.',
      ],
    },
    params, controls: [{ key: 's', label: 'Drive — one input revolution', min: 0, max: 1,
      step: 0.005, affects: 'all', note: 'Both middle gears turn together; follow the input and output grooves.' }],
    derive, pieces,
    readouts: (P, D) => [
      ['Stage one', D.n1 + ':' + D.n2 + ' — ' + D.ratio1.toFixed(1) + ':1', 'ok'],
      ['Stage two', D.n3 + ':' + D.n4 + ' — ' + D.ratio2.toFixed(1) + ':1', 'ok'],
      ['Product ratio', D.ratio1.toFixed(1) + ' × ' + D.ratio2.toFixed(1) + ' = ' + D.ratio.toFixed(1) + ':1', 'ok'],
      ['Input / middle / output sweep', D.sweep + '° / ' + D.middle_sweep + '° / ' + D.output_sweep + '°', 'ok'],
      ['Output direction', D.direction === 1 ? 'Same as input — two reversals' : 'Opposite to input', 'ok'],
      ['Library centres', D.d1.toFixed(4) + ' / ' + D.d2.toFixed(4) + ' mm', 'ok'],
      ['Axial gap between stages', D.axial_gap.toFixed(1) + ' mm', 'ok'],
      ['Backlash setting per part', D.backlash.toFixed(2) + ' mm', 'ok'],
      ['Back-drives', D.backdrives ? 'Yes' : 'No', 'ok'],
      ['Print orientation', 'All gear axes vertical', 'ok'],
      ['Mesh verification', '48 poses, no overlap; bearing gaps 0.186 / 0.189 mm', 'ok'],
      ['Printed fit', 'Not yet bench-tested', 'warn'],
    ],
    parts: [{ n: 1, name: 'input', tok: '--p3', status: 'print' },
      { n: 2, name: 'middle-wheel', tok: '--p4', status: 'print' },
      { n: 3, name: 'middle-pinion', tok: '--p5', status: 'print' },
      { n: 4, name: 'output', tok: '--p6', status: 'print' }],
    works: { touch: [['input', 'middle-wheel'], ['middle-pinion', 'output']],
      moves: ['input', 'middle-wheel', 'middle-pinion', 'output'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [D.out_x / 2, 0, D.stage_z / 2],
      span: D.out_x + D.r1 + D.r4 + 25, theta: -0.7, phi: 0.6 }),
    elevationBox: '-20 -42 134 94',
    elevation: (svg, P, D) => {
      svg.innerHTML = `<circle cx="0" cy="0" r="${D.r1}" fill="none" stroke="var(--p3)"/>
        <circle cx="${D.d1}" cy="0" r="${D.r2}" fill="none" stroke="var(--p4)"/>
        <circle cx="${D.d1}" cy="0" r="${D.r3}" fill="none" stroke="var(--p5)"/>
        <circle cx="${D.out_x}" cy="0" r="${D.r4}" fill="none" stroke="var(--p6)"/>
        <circle cx="${D.d1}" cy="0" r="1.5" fill="var(--ink)"/>
        <text x="${D.d1}" y="-35" text-anchor="middle" font-size="3.5" fill="var(--ink)">Shared shaft: both middle gears fixed together</text>
        <text x="-18" y="43" font-size="3.5" fill="var(--ink)">Pitch diagram; stages occupy different heights.</text>
        <text x="-18" y="49" font-size="3.5" fill="var(--ink)">Not a solid section or mesh verification.</text>`;
    },
  });
})();
