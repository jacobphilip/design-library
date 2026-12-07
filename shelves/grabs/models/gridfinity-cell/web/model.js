// @lib ../gridfinity-cell.mesh.js
// G2-06 gridfinity-cell — exported solids only (gridfinity-cell.scad owns every dimension; SOLID-SPEC).
// Two prebuilt solids (1x1 at 3 and 6 height units); the Size choice swaps the mesh, never a dimension.
// Page s is the SCAD POSE: 0 = the bin seated on the base floor, 1 = lifted DROP mm clear. Rigid motion:
//   bin z = POSE*DROP  (gridfinity-cell.scad: translate([0,0,POSE*DROP]))
// Gridfinity is Zack Freedman's open standard, released under the MIT licence (gridfinity.xyz; the
// kennetek/gridfinity-rebuilt-openscad LICENSE read 2026-09-24 is MIT, Kenneth Hodson 2023, over MIT,
// Zachary Freedman and Voidstar Lab LLC 2023). Only the published numbers are used; the geometry is our own.
// Nothing is bought: both parts print, the fit is the published 0.25 mm a side. No magnets are fitted.
// The 2x1 preset in the SCAD is not on this page: its export was not manifold (2026-09-25, header).
// Elevation is a section diagram from DERIVED and the published profile, not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses at 3 and 6 units, no overlap; foot on the floor at 0.00 mm; base, bin and both coupons print without support', 'ok'];   // solid.sh + prints.py 2026-09-25
  const NAMES = { default: '1 × 1, 3 units (21 mm)', h6: '1 × 1, 6 units (42 mm)' };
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
  const params = { s: 0, variant: 'default', clr: 0.25 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P, D) {
    return [
      { part: 1, tag: 'base', geos: [part(P, 'base').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'bin', geos: [part(P, 'bin').clone().translate(0, 0, P.s * D.drop)], at: [0, 0, 0], explode: [0, 0, 30] },
    ];
  }
  const how = [
    '<b>One cell of an open standard.</b> Gridfinity is a 42 mm grid with a 7 mm height unit: a base is a field of stepped pockets and a bin stands on feet cut to the same profile. This row draws one base cell and one bin from the published numbers — foot 0.8, 1.8 and 2.15 mm in two 45° steps and a vertical, top radius 3.75, a 0.5 mm gap on the pitch — so that either part can go into a larger model by name.',
    '<b>Where it seats.</b> The base pocket is the foot offset 0.25 mm outward, so with the bottoms flush every face clears by a quarter millimetre: the bin rests on the base floor and the profile only locates it. The slider lifts the bin 20 mm clear and drops it back; nothing flexes, nothing snaps.',
    '<b>What was chosen, not published.</b> The base carries a 1 mm floor, since the standard frame is open and a single cell wants to be a tray; its outer crest has a 1 mm flat where the standard has a knife edge, and the lip crest a 0.4 mm flat — a stacked foot seats on the 45° faces below the crest, so stacking is unchanged. The bin wall is 1.2 mm, three lines of a 0.4 nozzle. Magnet pockets are a switch and are off.',
    '<b>Unverified.</b> No fit has been printed. The coupon is three base-cell corners and three foot corners at the published profile, 0.2 mm tighter and 0.2 mm looser, marked with one, two and three dots — a bin already on the bench drops into the corners, and the printed foot corners drop into any base.',
  ];
  Atlas.run({
    title: 'Gridfinity cell', eyebrow: 'Grabs / G2-06',
    blurb: 'One base cell and one bin of the open 42 mm storage standard, drawn from its published profile.',
    how,
    public: { title: 'Gridfinity cell', eyebrow: 'Grabs / a storage standard',
      blurb: 'One base cell and one bin of the open 42 mm storage standard, drawn from its published profile.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Size', affects: 'all',
        options: [{ label: '1 × 1, 3 units', set: { variant: 'default' } }, { label: '1 × 1, 6 units', set: { variant: 'h6' } }],
        note: 'Each is a separately exported solid. Grid units and height are parameters in the SCAD.' },
      { key: 's', label: 'Lift out — and drop back in', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Size', NAMES[P.variant || 'default'] + ' · pitch ' + f(D.pitch) + ' mm', 'ok'],
      ['Bin L × W × H', D.bin_LWH.map(x => f(x)).join(' × ') + ' mm, lip included (wall top ' + f(D.wall_top) + ')', 'ok'],
      ['Base L × W × H', D.base_LWH.map(x => f(x)).join(' × ') + ' mm — ' + f(D.base_floor) + ' mm floor, ' + f(D.rim) + ' mm crest flat', 'ok'],
      ['Foot profile', '0.8 / 1.8 / 2.15 mm, bottom ' + f(D.foot_bottom) + ' mm square — published', 'ok'],
      ['Fit', f(D.clearance_side) + ' mm a side, published; the bin seats on the ' + D.seat, 'ok'],
      ['Magnets', D.magnets ? '6.5 × 2.4 pockets on 26 mm centres' : 'none fitted — the pockets are a switch', D.magnets ? 'warn' : 'ok'],
      ['Print', 'both parts flat (+z); the foot chamfers are exactly 45°', 'ok'],
      ['Fit, printed', 'UNVERIFIED — the six-corner coupon decides it', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'base cell', tok: '--p3', status: 'print' },
      { n: 2, name: 'bin', tok: '--p4', status: 'print' },
    ],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [0, 0, D.bin_LWH[2] / 2 + 4], span: Math.max(90, D.bin_LWH[2] + 70), theta: -0.9, phi: 1.0 }),
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => {
      const k = 3.2, X = x => 150 + x * k, Z = z => 140 - z * k, lift = P.s * D.drop;
      const poly = (pts, t) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
      const bh = D.base_LWH[0] / 2, fl = D.base_floor, top = Math.min(D.bin_LWH[2], 32);
      let s = poly([[-bh, -fl], [bh, -fl], [bh, 4.65], [21, 4.65], [18.85, 2.5], [18.85, 0.7], [18.15, 0], [-18.15, 0], [-18.85, 0.7], [-18.85, 2.5], [-21, 4.65], [-bh, 4.65]], '--p3');
      const foot = [[-17.8, 0], [17.8, 0], [18.6, 0.8], [18.6, 2.6], [20.75, 4.75], [20.75, top], [-20.75, top], [-20.75, 4.75], [-18.6, 2.6], [-18.6, 0.8]];
      s += poly(foot.map(([x, z]) => [x, z + lift]), '--p4');
      s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section through the cell · foot ${f(D.foot_bottom)} in a 36.3 pocket, ${f(D.clearance_side)} mm a side</text>`;
      s += `<text x="8" y="23" font-size="8" fill="var(--ink)">bin ${lift < 0.05 ? 'seated on the floor' : f(lift) + ' mm up'} · body cut at ${f(top)} mm for the frame</text>`;
      s += `<text x="8" y="165" font-size="8" fill="var(--ink)">Diagram from DERIVED and the published profile, not a cut from the mesh</text>`;
      svg.innerHTML = s;
    },
  });
})();
