// @lib ../gasket-ring.mesh.js
// G2-04 gasket ring — exported solids only (gasket-ring.scad owns every dimension; SOLID-SPEC).
// The cord BENDS, so it is exported at 13 keyframes and the whole model snaps to the nearest frame; the ring is rigid.
// Three prebuilt variants, one per loop preset; the Preset choice swaps the mesh, never a dimension.
// The cord's centre height at a frame is the SCAD's own formula, quoted: zc = zc0 + (zc1 - zc0) * POSE; its section is an
// ellipse of conserved area whose radial semi-axis follows the lip edge — sect_a() in gasket-ring.scad, ported below for the
// elevation diagram only. Every size is ASSUMED (research/libraries-2026-09-24.md K row: gaskets are unstandardised).
// Elevation is a groove-section diagram drawn from the DERIVED numbers (×k), not a section cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses on all three loops, no overlap; cord on the lip edges at 0.06 mm, 1.7–2.8 mm of travel; ring prints without support', 'ok'];   // solid.sh + prints.py 2026-09-25
  const PRESETS = [['pail-lid', '5-gal pail lid — assumed'], ['paint-can', '1-gal paint can — assumed'], ['jar-lid', 'Wide-mouth jar lid — assumed']];
  const nameOf = Object.fromEntries(PRESETS);
  function vkey(P) { return P.preset === 'pail-lid' ? 'default' : P.preset; }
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
  function frame(P) { const V = variant(P), k = Math.round(P.s * (V.frames.length - 1)); return { k, f: V.frames[k], n: V.frames.length }; }
  function bent(P, name) {
    const { k, f } = frame(P), key = vkey(P) + '/frame/' + k + '/' + name;
    return (cache[key] || (cache[key] = MESH.geo(f.parts[name]))).clone();   // already squeezed and placed by the SCAD
  }
  const params = { s: 0, preset: 'pail-lid', clr: 0.2, focus: 'groove' };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P) {
    return [
      { part: 1, tag: 'ring', geos: [part(P, 'ring').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'gasket', geos: [bent(P, 'gasket')], at: [0, 0, 0], explode: [0, 0, 20] },
    ];
  }
  // gasket-ring.scad sect_a(): the radial semi-axis of an ellipse of area pi*r^2 whose boundary passes through the lip edge
  function sectA(dz, r, o) {
    if (Math.abs(dz) < 1e-6) return o;
    const D = 1 - 4 * dz * dz * o * o / Math.pow(r, 4);
    return D < 0 ? r : Math.min(r, Math.sqrt((1 - Math.sqrt(D)) * Math.pow(r, 4) / (2 * dz * dz)));
  }
  const how = [
    '<b>A dovetail holds the cord.</b> The groove’s opening is 85 % of the cord thickness and its floor is wider than the cord, so the cord has to be squeezed past the lip and then relaxes underneath it. Nothing else holds it: no retainer, no adhesive. The seated cord stands a fifth of its thickness proud of the ring, which is what the lid or the rim compresses.',
    '<b>What the slider shows.</b> The cord starts resting on the two lip edges, is pressed in, narrows to the lip width as it passes the plane of the face, and rounds out again on the floor. Every frame is a solid the gate checked, not a stretched mesh: the cord’s section keeps its area and stays in contact with the lip edges the whole way through.',
    '<b>Two tape numbers and a caliper.</b> The loop’s outside and inside diameters give the cord and its centreline; every preset here is an assumption for a common lid and is marked so. The ring wraps the groove in 2.4 mm each side, on a 2 mm floor, with six screw ears.',
    '<b>Unverified.</b> The lip proportions are typical dovetail O-ring practice, not a checked handbook table, and an elastomer cord is exactly the kind of part a print has to be tried against. The three-groove coupon carries the lip at nominal, 0.2 mm tighter and 0.2 mm looser: push a cut length of the real cord into each.',
  ];
  Atlas.run({
    title: 'Gasket ring', eyebrow: 'Grabs / G2-04',
    blurb: 'A printed ring with a dovetail groove that captures a bought elastomer gasket cord — sized from the loop’s two diameters.',
    how,
    public: { title: 'Gasket ring', eyebrow: 'Grabs / lids and seals',
      blurb: 'A printed ring with a dovetail groove that captures a bought elastomer gasket cord — sized from the loop’s two diameters.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'preset', label: 'Gasket loop', affects: 'all',
        options: PRESETS.map(([k, n]) => ({ label: n, set: { preset: k } })), note: 'Each is a separately exported ring and cord.' },
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'groove', set: { focus: 'groove' } }, { label: 'whole ring', set: { focus: 'all' } }],
        note: 'Camera only. 2026-09-25: at the whole-ring view a 5 mm cord in a 300 mm loop is a line, so the page opens on the groove.' },
      { key: 's', label: 'Push in — lip to floor', min: 0, max: 1, step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported frame: the cord is a squeezed solid, not a stretched one.' },
    ],
    readouts: (P, D) => {
      const { f: fr, k, n } = frame(P), zc = D.zc0 + (D.zc1 - D.zc0) * fr.pose, r = D.cord / 2, a = sectA(zc - D.face_z, r, D.lip_w / 2);
      return [
        ['Gasket loop', nameOf[P.preset] + ' · Ø' + f(D.loop_od) + ' / Ø' + f(D.loop_id) + ' · cord ' + f(D.cord) + ' mm — ASSUMED', 'warn'],
        ['Groove', 'lip ' + f(D.lip_w) + ' · floor ' + f(D.floor_w) + ' · ' + f(D.depth) + ' deep · flanks ' + f(D.flank_deg, 1) + '° off vertical', 'ok'],
        ['Cord at the lip', 'squeezed to ' + (100 - D.squeeze_pct) + ' % of its thickness, area kept', 'ok'],
        ['Frame ' + (k + 1) + ' of ' + n, 'centre ' + f(zc - D.face_z, 2) + ' mm ' + (zc >= D.face_z ? 'above' : 'below') + ' the face · section ' + f(2 * a, 2) + ' × ' + f(2 * r * r / a, 2) + ' mm', 'ok'],
        ['Seated', 'stands ' + f(D.proud) + ' mm proud · clears the lip edge by ' + f(D.seated_lip_clr) + ' mm', 'ok'],
        ['Ring', 'Ø' + f(D.ring_od) + ' / Ø' + f(D.ring_id) + ' · ' + f(D.ring_t) + ' mm thick · ' + D.lugs + ' ears, Ø' + f(D.hole_d) + ' on Ø' + f(D.lug_pcd), 'ok'],
        ['Fit', 'UNVERIFIED — a printed three-groove coupon and a length of the real cord decide it', 'warn'],
        ['Mesh verification', GATE[0], GATE[1]],
      ];
    },
    parts: [
      { n: 1, name: 'gasket ring', tok: '--p3', status: 'print' },
      { n: 2, name: 'gasket cord (bought)', tok: '--p5', status: 'bought' },
    ],
    works: { touch: [['ring', 'gasket'], { a: 'ring', b: 'gasket', s: 1 }], moves: ['gasket'], stays: ['ring'] },   // on the lip at rest, on the floor when seated
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'all'
      ? ({ center: [0, 0, D.ring_t / 2], span: D.ring_od * 1.15, theta: -0.8, phi: 0.9 })
      : ({ center: [(D.loop_od + D.loop_id) / 4, 0, D.ring_t / 2], span: Math.max(8 * D.cord, 1.6 * (D.ring_od - D.ring_id) / 2), theta: -0.35, phi: 1.2 }),
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => {
      const { f: fr } = frame(P), r = D.cord / 2, o = D.lip_w / 2, fh = D.floor_w / 2, T = D.ring_t, dp = D.depth;
      const zc = D.zc0 + (D.zc1 - D.zc0) * fr.pose, a = sectA(zc - T, r, o), b = r * r / a;
      const k = Math.min(110 / (D.zc0 + r), 130 / (fh + 2.4)), cx = 150, y0 = 150, X = x => cx + x * k, Y = z => y0 - z * k;
      const ring = [[-(fh + 2.4), 0], [fh + 2.4, 0], [fh + 2.4, T], [o, T], [fh, T - dp], [-fh, T - dp], [-o, T], [-(fh + 2.4), T]];
      const pts = ring.map(([x, z]) => `${X(x).toFixed(1)},${Y(z).toFixed(1)}`).join(' ');
      svg.innerHTML = `<polygon points="${pts}" fill="var(--p3)" opacity=".85"/>
        <ellipse cx="${X(0)}" cy="${Y(zc)}" rx="${(a * k).toFixed(1)}" ry="${(b * k).toFixed(1)}" fill="var(--p5)" opacity=".8"/>
        <line x1="${X(-fh - 2.4)}" y1="${Y(T)}" x2="${X(fh + 2.4)}" y2="${Y(T)}" stroke="var(--ink)" stroke-width=".5" stroke-dasharray="3 2"/>
        <text x="8" y="14" font-size="11" fill="var(--ink)">Groove section, looking along the loop · ×${f(k, 1)}</text>
        <text x="8" y="166" font-size="10" fill="var(--ink)">Lip ${f(D.lip_w)} · floor ${f(D.floor_w)} · ${f(dp)} deep · cord ${f(D.cord)} now ${f(2 * a)} × ${f(2 * b)} · diagram, not a section</text>`;
    },
  });
})();
