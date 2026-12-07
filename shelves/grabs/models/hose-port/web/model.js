// @lib ../hose-port.mesh.js
// G3-01 G3-07 hose port — exported solids only (hose-port.scad owns every dimension; SOLID-SPEC).
// Six prebuilt variants: three presets × two hose ends. The choices swap the mesh, never a dimension.
// Page s is the SCAD POSE: the cuff was exported at POSE 0 (its leading edge ENTER past the mouth) and the
// page slides it -s*travel along Z to the nominal wedge — a rigid transform of the gate-checked mesh.
// The cuff is a bought tube envelope drawn DRAW_CLR under on its seating face; the port prints +z.
// Presets: shopvac MEASURED (water-scrubber finding 17, 2026-09-05); duct-3in / duct-4in ASSUMED nominal = OD = ID.
// Elevation is a half-section diagram drawn from the DERIVED numbers (×k), not a section cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses in both modes and on the 4 in duct, no overlap; cuff 0.49 mm off the mouth at rest, 17 mm of travel; prints without support', 'ok'];   // solid.sh + prints.py 2026-09-24
  const PRESETS = [['shopvac', 'Shop-vac hose — measured'], ['duct-3in', '3 in duct — assumed'], ['duct-4in', '4 in duct — assumed']];
  const MODES = [['socket', 'Socket — the hose’s male end pushes in'], ['spigot', 'Spigot — the hose’s female end pushes over']];
  const nameOf = Object.fromEntries(PRESETS), modeOf = Object.fromEntries(MODES);
  function vkey(P) { return (P.preset === 'shopvac' && P.mode === 'socket') ? 'default' : P.preset + '-' + P.mode; }
  function variant(P) { return MESH.data.variants[vkey(P)] || MESH.data.variants.default; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g))
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    return D;
  }
  function part(P, name) {
    const key = vkey(P) + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  const params = { s: 0, preset: 'shopvac', mode: 'socket', clr: 0.5 };   // clr: the mouth clearance, hose-port.scad lead_radial
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P, D) {
    return [
      { part: 1, tag: 'port', geos: [part(P, 'port').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'cuff', geos: [part(P, 'cuff').clone().translate(0, 0, -P.s * D.travel)], at: [0, 0, 0], explode: [0, 0, 40] },   // hose-port.scad: z_lead = zm-(ENTER+POSE*travel)
    ];
  }
  const how = [
    '<b>A taper does the fitting.</b> The port is a plain tube on a flange with a 1.5° taper cut inside it (a socket) or ground onto it (a spigot). A cuff pushed in wedges where the taper reaches its own diameter, so the printed part does not have to hit the cuff’s size exactly: anything within about a millimetre of nominal jams somewhere along the 40 mm, and the slider shows the nominal cuff sliding to its wedge at mid-depth.',
    '<b>Two hose ends, two ports.</b> A shop-vac hose has a male end (58 mm outside) and a female end (62 mm inside), and the vac takes the male one. A box with two ports therefore wants a socket for the male end and a spigot for the female end, or a hose is left with nowhere to go — the water scrubber was redrawn over exactly that. The Hose end buttons swap between them.',
    '<b>Measured and assumed sizes.</b> The shop-vac numbers were read with calipers. The 3 in and 4 in duct presets take the nominal inch as both outside and inside diameter and are marked assumed: they were assumed once before in another project and thrown out. Tape the duct, pass OD or ID, and the taper covers the rest.',
    '<b>Flange and coupon.</b> Four screw holes on the flange, a through-hole the size of the socket floor. The three-ring coupon carries the wedge diameter at nominal, 0.2 mm under and 0.2 mm over: push the real cuff into each and where it stops says how far the print is from the drawing.',
  ];
  Atlas.run({
    title: 'Hose port', eyebrow: 'Grabs / G3-01 · G3-07',
    blurb: 'A tapered friction port a shop-vac cuff or a round duct pushes onto — socket or spigot, sized by one tape number.',
    how,
    public: { title: 'Hose port', eyebrow: 'Grabs / hoses and ducts',
      blurb: 'A tapered friction port a shop-vac cuff or a round duct pushes onto — socket or spigot, sized by one tape number.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'preset', label: 'Hose or duct', affects: 'all',
        options: PRESETS.map(([k, n]) => ({ label: n, set: { preset: k } })), note: 'Each is a separately exported port.' },
      { type: 'choice', key: 'mode', label: 'Hose end', affects: 'all',
        options: MODES.map(([k, n]) => ({ label: n, set: { mode: k } })) },
      { key: 's', label: 'Push on — mouth to wedge', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Port', modeOf[P.mode] + ' · ' + nameOf[P.preset], 'ok'],
      ['Hose end size', f(D.nominal_d) + ' mm ' + (P.mode === 'socket' ? 'OD (male end)' : 'ID (female end)') + (D.assumed ? ' — ASSUMED, measure it' : ' — measured 2026-09-05'), D.assumed ? 'warn' : 'ok'],
      ['Taper', f(D.taper_deg) + '° per side over ' + f(D.deep) + ' mm · ' + f(D.narrow_d) + ' → ' + f(D.wide_d) + ' mm', 'ok'],
      ['Cuffs that wedge', f(D.wedge_min_d) + ' – ' + f(D.wedge_max_d) + ' mm · nominal wedges ' + f(D.wedge_depth) + ' mm in', 'ok'],
      ['Cuff travel', f(D.enter) + ' mm in at rest, ' + f(D.travel) + ' mm to the wedge · now ' + f(D.enter + P.s * D.travel, 1) + ' mm in', 'ok'],
      ['Flange', 'Ø' + f(D.flange_d) + ' · 4 × Ø' + f(D.hole_d) + ' on Ø' + f(D.pcd) + ' · ' + f(D.flange_t) + ' mm', 'ok'],
      ['Panel hole', 'Ø' + f(D.bore_d) + ' through', 'ok'],
      ['Wall / height', f(D.wall) + ' mm at the thinnest · ' + f(D.height) + ' mm tall', 'ok'],
      ['Fit', 'UNVERIFIED — a printed three-ring coupon decides it', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'port', tok: '--p3', status: 'print' },
      { n: 2, name: 'hose cuff or duct (bought)', tok: '--p5', status: 'bought' },
    ],
    works: { touch: [{ a: 'port', b: 'cuff', s: 1 }], moves: ['cuff'], stays: ['port'] },   // the wedge bears at s=1, not at rest
    at: [0, 0, 0],
    view: (P, D) => ({ center: [0, 0, D.height / 2 + 12], span: Math.max(170, D.flange_d * 1.7), theta: -0.8, phi: 1.05 }),
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => {
      const sock = P.mode === 'socket', H = D.height, top = H - D.enter + D.cuff_l;
      const k = Math.min(140 / top, 270 / D.flange_d), cx = 150, y0 = 158, X = x => cx + x * k, Y = z => y0 - z * k;
      const rw = D.wide_d / 2, rn = D.narrow_d / 2, rb = D.bore_d / 2, rf = D.flange_d / 2, ft = D.flange_t, nom = D.nominal_d / 2, cw = D.cuff_wall_assumed;
      const zc = H - D.enter - P.s * D.travel;   // the cuff's leading edge
      // right half of the port section, then mirrored
      const port = sock
        ? [[rb, 0], [rf, 0], [rf, ft], [rw + D.wall, ft], [rw + D.wall, H], [rw, H], [rn, ft], [rb, ft]]
        : [[rb, 0], [rf, 0], [rf, ft], [rw, ft], [rn, H], [rb, H]];
      const cuff = sock ? [[nom - cw, zc], [nom, zc], [nom, zc + D.cuff_l], [nom - cw, zc + D.cuff_l]] : [[nom, zc], [nom + cw, zc], [nom + cw, zc + D.cuff_l], [nom, zc + D.cuff_l]];
      const poly = (pts, m) => pts.map(([x, z]) => `${X(m * x).toFixed(1)},${Y(z).toFixed(1)}`).join(' ');
      const zw = ft + D.wedge_depth;
      svg.innerHTML = [-1, 1].map(m => `<polygon points="${poly(port, m)}" fill="var(--p3)" opacity=".85"/><polygon points="${poly(cuff, m)}" fill="var(--p5)" opacity=".8"/>`).join('') +
        `<line x1="${X(-rf)}" y1="${Y(zw)}" x2="${X(rf)}" y2="${Y(zw)}" stroke="var(--ink)" stroke-width=".6" stroke-dasharray="3 2"/>
        <text x="${X(rf) + 3}" y="${Y(zw) + 3}" font-size="9" fill="var(--ink)">wedge, ${f(D.wedge_depth)} mm in</text>
        <text x="8" y="14" font-size="11" fill="var(--ink)">Half section through the axis · ×${f(k, 1)} · ${sock ? 'socket: cuff inside' : 'spigot: cuff outside'}</text>
        <text x="8" y="166" font-size="10" fill="var(--ink)">Taper ${f(D.narrow_d)} → ${f(D.wide_d)} mm over ${f(D.deep)} mm · cuff ${f(D.nominal_d)} mm · diagram, not a section</text>`;
    },
  });
})();
