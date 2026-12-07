// @lib ../seed-plate.mesh.js
// G5-01 seed cell plate — exported solids only (seed-plate.scad owns every dimension; SOLID-SPEC).
// Twenty prebuilt variants, one per crop preset; the Crop choice swaps the mesh, never a dimension.
// Page s is the SCAD POSE: plate and seed turn POSE*360/N about Z — one cell pitch.
// The seed is a bought ellipsoid envelope drawn DRAW_CLR under; the plate prints +z.
// Seed sizes are ASSUMED — the cited published averages (assemblies/seed-meter/research/grok-seeds.md).
// The owner, 2026-09-24: "i dont want to measure. just assume and model parametrically." SEED=[L,W,T] and
// SPACING_IN remain overrides in the SCAD for any lot that differs.
// Elevation is a to-scale cell diagram (×6), not a section cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses on five crops, no overlap; seed in its cell at 0.43–0.45 mm; prints without support', 'ok'];   // solid.sh + prints.py 2026-09-24
  const CROPS = [['default', 'Sweet corn (su/se)'], ['sweet-corn-sh2', 'Sweet corn (sh2)'], ['field-flat-corn', 'Field corn, flat'],
    ['pinto', 'Pinto bean'], ['black', 'Black bean'], ['navy', 'Navy bean'], ['kidney', 'Kidney bean'], ['snap-bean', 'Snap bean'],
    ['pea-smooth', 'Pea, smooth'], ['pea-wrinkled', 'Pea, wrinkled'], ['sunflower-confection', 'Sunflower, confection'],
    ['sunflower-oilseed', 'Sunflower, oilseed'], ['pumpkin', 'Pumpkin'], ['butternut', 'Butternut squash'], ['zucchini', 'Zucchini'],
    ['cucumber', 'Cucumber'], ['radish', 'Radish'], ['beet-ball', 'Beet / chard seed ball'], ['zinnia', 'Zinnia'], ['cosmos', 'Cosmos']];
  const nameOf = Object.fromEntries(CROPS);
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
  const params = { s: 0, variant: 'default', clr: 0.4 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P, D) {
    const a = P.s * 2 * Math.PI / D.N;   // seed-plate.scad: rotate([0,0,POSE*360/n])
    return [
      { part: 1, tag: 'plate', geos: [part(P, 'plate').clone().rotateZ(a)], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'seed', geos: [part(P, 'seed').clone().rotateZ(a)], at: [0, 0, 0], explode: [0, 0, 30] },
    ];
  }
  const how = [
    '<b>One meter, a plate per crop.</b> Every plate shares the same 176 mm outside diameter and the same keyed centre boss, so any plate drops onto the same drive. What changes is the cell: its length along the rim, its depth in from the edge, and the plate thickness — each cut from the seed plus 0.4 mm a side, enough room for one seed and not for two.',
    '<b>Cell count sets the spacing.</b> The meter is geared for 72 in of travel per plate turn, so the number of cells is 72 ÷ the spacing: radish at 1 in gets 72 cells, pumpkin at 36 in gets 2. The Crop buttons swap the whole plate; the slider turns it one cell.',
    '<b>Edge, flat and round cells.</b> Corn stands on its thin edge in a cell open at the rim, in a thick plate. Beans, squash, sunflower and flower seed lie flat in a closed cell, in a plate about one seed thick. Peas, radish and the beet seed ball sit in a round cell.',
    '<b>Assumed seed sizes, every one a parameter.</b> Each plate is cut from a published average for its crop. One ear of corn still gives round and flat grades, so a lot that skips or doubles gets a new plate from three numbers — seed length, width and thickness — or from the three-cell coupon, which carries the cell at nominal, 0.2 mm smaller and 0.2 mm larger.',
  ];
  Atlas.run({
    title: 'Seed cell plate', eyebrow: 'Grabs / G5-01',
    blurb: 'Interchangeable plates for a plate seed meter — one per crop, each cell sized from the seed.',
    how,
    public: { title: 'Seed cell plates', eyebrow: 'Grabs / seeds',
      blurb: 'Interchangeable plates for a plate seed meter — one per crop, each cell sized from the seed.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Crop', affects: 'all',
        options: CROPS.map(([k, n]) => ({ label: n, set: { variant: k } })), note: 'Each is a separately exported plate.' },
      { key: 's', label: 'Turn — one cell pitch', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Crop / cell', nameOf[P.variant || 'default'] + ' · ' + D.mode, 'ok'],
      ['Cells / spacing', D.N + ' cells · every ' + f(D.actual_spacing_in) + ' in (asked ' + f(D.spacing_requested_in) + ')', 'ok'],
      ['Seed L × W × T', D.seed_LWT.map(x => f(x)).join(' × ') + ' mm — assumed, published average', 'ok'],
      ['Cell L × D × T', D.cell_LDT.map(x => f(x)).join(' × ') + ' mm', 'ok'],
      ['Plate thickness', f(D.plate_thickness) + ' mm', 'ok'],
      ['Two seeds in one cell?', D.two_seed_risk ? 'YES — two fit along one axis; test the coupon' : 'no — only one fits', D.two_seed_risk ? 'warn' : 'ok'],
      ['Cells per second at ' + f(D.ground_mph) + ' mph', f(D.cells_per_second, 1), D.speed_warning ? 'warn' : 'ok'],
      ['Fit', 'UNVERIFIED — a printed three-cell coupon decides it', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'seed plate', tok: '--p3', status: 'print' },
      { n: 2, name: 'one seed (bought)', tok: '--p5', status: 'bought' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: () => ({ center: [0, 0, 4], span: 200, theta: -0.8, phi: 0.95 }),
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => {
      const k = 6, [cl, cd, ct] = D.cell_LDT, [sl, sw, st] = D.seed_LWT, x0 = 150 - cl * k / 2, y0 = 100 - ct * k / 2;
      const edge = D.mode === 'edge', rx = sl * k / 2, ry = (edge ? sw : st) * k / 2;
      svg.innerHTML = `<rect x="${x0}" y="${y0}" width="${cl * k}" height="${ct * k}" fill="none" stroke="var(--p3)" stroke-width="1.5"/>
        <ellipse cx="150" cy="100" rx="${Math.min(rx, cl * k / 2)}" ry="${Math.min(ry, ct * k / 2)}" fill="var(--p5)" opacity=".8"/>
        <text x="8" y="16" font-size="11" fill="var(--ink)">One cell, looking along the rim · ×${k}</text>
        <text x="8" y="160" font-size="10" fill="var(--ink)">Cell ${f(cl)} × ${f(ct)} mm · seed ${f(sl)} × ${f(edge ? sw : st)} mm · diagram, not a section</text>`;
    },
  });
})();
