// @lib ../box-cradle.mesh.js
// G4-07 G1-06 box-cradle — exported solids only (box-cradle.scad owns every dimension; SOLID-SPEC).
// Three prebuilt solids, one per preset; the Object choice swaps the mesh, never a dimension.
// The side walls BEND: they are exported in place at 13 poses and the whole model snaps to the nearest frame.
// The cradle is rigid; the object moves by the SCAD's own line, quoted here:
//   z_object = FLOOR + POSE*drop   (object exported at POSE 0, so the page lifts it by POSE*drop)
// Page s is the SCAD POSE: 0 = seated under the beads, walls at rest; 1 = lifted clear. The object is a bought
// envelope drawn DRAW_CLR under. Every preset is ASSUMED (no tape measure or power brick was measured); L, W, T
// and R in the SCAD override any of them.
// Elevation is a section diagram drawn from DERIVED at the snapped pose, not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses of the 25 ft tape and the laptop brick, no overlap; object on the floor at 0.05 mm, walls on the floor at 0.00; the fused holder, its parts and the coupon print without support', 'ok'];   // solid.sh + prints.py 2026-09-25
  const NAMES = { default: 'Tape measure, 25 ft class', tape16: 'Tape measure, 16 ft class', brick: 'Laptop power brick' };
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
  function frame(P) { const V = variant(P), k = Math.round(P.s * (V.frames.length - 1)); return { k, f: V.frames[k], V }; }
  function bent(P, name) {
    const { k, f } = frame(P), key = (P.variant || 'default') + '/frame/' + k + '/' + name;
    return (cache[key] || (cache[key] = MESH.geo(f.parts[name]))).clone();   // already bent and placed by the SCAD
  }
  const params = { s: 0, variant: 'default', clr: 0.4 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P, D) {
    const pose = frame(P).f.pose;
    return [
      { part: 1, tag: 'cradle', geos: [part(P, 'cradle').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 1, tag: 'wallL', geos: [bent(P, 'wallL')], at: [0, 0, 0], explode: [0, -20, 0] },
      { part: 1, tag: 'wallR', geos: [bent(P, 'wallR')], at: [0, 0, 0], explode: [0, 20, 0] },
      { part: 2, tag: 'object', geos: [part(P, 'object').clone().translate(0, 0, pose * D.drop)], at: [0, 0, 0], explode: [0, 0, 40] },
    ];
  }
  const how = [
    '<b>Four tape numbers.</b> A box-shaped object as bought — a tape measure, a laptop power brick — is held by its outline: length, width, thickness and the radius of its corners. It lies flat in a pocket 0.4 mm over it on every side, on a floor with two countersunk #8 screw holes, between two low end walls that leave the ends free to grip.',
    '<b>A detent, not a clamp.</b> Each side wall carries a 1 mm bead near its top that sits a tenth of a millimetre above the object\'s rounded shoulder, so the object cannot tip or fall out but is not squeezed. Lifting it pushes the walls apart; the slider shows every frame as a solid exported bent by exactly the angle that clears the object — nothing is stretched, and no force is claimed.',
    '<b>Drawn as a box, every edge rounded.</b> The tape\'s bulbous case is a box with all twelve edges rounded to R; its belt clip is ignored and the thickness is taken across it. The presets are guesses at the common sizes — no case was taped for this row — and a taped object overrides all four numbers.',
    '<b>Unverified.</b> No fit has been printed and the snap has no measured force. The coupon is three 10 mm slices of the pocket at the nominal width, 0.2 mm tighter and 0.2 mm looser, marked with one, two and three dots; the holder prints flat as one piece.',
  ];
  Atlas.run({
    title: 'Box cradle', eyebrow: 'Grabs / G4-07 G1-06',
    blurb: 'A printed cradle that holds a box-shaped object as bought — a tape measure or a power brick — by its four outline numbers.',
    how,
    public: { title: 'Box cradle', eyebrow: 'Grabs / a boxed object',
      blurb: 'A printed cradle that holds a box-shaped object as bought — a tape measure or a power brick — by its four outline numbers.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Object', affects: 'all', options: [
        { label: 'Tape measure, 25 ft class', set: { variant: 'default' } },
        { label: 'Tape measure, 16 ft class', set: { variant: 'tape16' } },
        { label: 'Laptop power brick', set: { variant: 'brick' } }],
        note: 'Each is a separately exported solid. Every size is assumed; L, W, T and R in the SCAD override them.' },
      { key: 's', label: 'Lift out — past the beads', min: 0, max: 1, step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported frame: the side walls are bent solids, not stretched ones.' },
    ],
    readouts: (P, D) => [
      ['Object', NAMES[P.variant || 'default'] + ' — ' + D.LWT.map(x => f(x)).join(' × ') + ' mm, corners R ' + f(D.R) + ' — ASSUMED', 'warn'],
      ['Pocket', D.pocket_LW.map(x => f(x)).join(' × ') + ' mm, ' + f(D.clr) + ' a side; holder ' + D.holder_LWH.map(x => f(x)).join(' × ') + ' mm', 'ok'],
      ['Bead', f(D.bead_reach) + ' mm reach, underside ' + f(D.bead_z) + ' mm up, ' + f(D.hold_play) + ' mm above the shoulder', 'ok'],
      ['Wall flex to pass', f(D.flex_deg_max) + '° at the root, ' + f(D.flex_tip_mm) + ' mm at the tip — force not modelled', 'ok'],
      ['End walls', f(D.end_h) + ' mm tall — the ends stay free to grip', 'ok'],
      ['Mounting', 'two #8 countersunk screws through the floor, on the centreline', 'ok'],
      ['Print', 'the holder flat (+z), one piece; the walls stand ' + f(D.wall_top) + ' mm', 'ok'],
      ['Fit', 'UNVERIFIED — the three-width coupon decides it', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [
      { n: 1, name: 'cradle with its two flexing walls', tok: '--p3', status: 'print' },
      { n: 2, name: 'the object, as bought', tok: '--p4', status: 'bought' },
    ],
    works: { touch: [['cradle', 'object'], ['cradle', 'wallL'], ['cradle', 'wallR']],
      moves: ['object'], stays: ['cradle'] },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [0, 0, D.holder_LWH[2] / 2 + 6], span: Math.max(150, D.holder_LWH[0] + 60, D.holder_LWH[2] + D.drop + 40), theta: -0.9, phi: 1.05 }),
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => {
      const pose = frame(P).f.pose, [L, W, T] = D.LWT, R = D.R, hw = D.holder_LWH[1] / 2, top = D.wall_top;
      const k = Math.min(260 / (2 * hw), 120 / (top + 8)), X = y => 150 + y * k, Z = z => 150 - z * k;
      const poly = (pts, t) => `<polygon points="${pts.map(([y, z]) => X(y) + ',' + Z(z)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
      const yi = D.pocket_LW[1] / 2, wall = D.wall, zb = D.bead_z, b = D.bead_reach, fl = D.floor, th = 0;   // the diagram draws the walls at rest; the exported frames carry the bend
      let s = poly([[-hw, 0], [hw, 0], [hw, fl], [-hw, fl]], '--p3');
      for (const m of [1, -1]) {
        const yp = m * hw;
        s += poly([[m * yi, fl], [yp, fl], [yp, top], [m * yi, top], [m * yi, zb + 2.2], [m * (yi - b), zb + 1.2], [m * (yi - b), zb], [m * yi, zb]], '--p3');
      }
      const zo = fl + pose * D.drop, r = Math.min(R, W / 2, T / 2), n = 8, arc = (cx, cz, a0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + i * Math.PI / 2 / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
      s += poly([...arc(W / 2 - r, zo + r, -Math.PI / 2), ...arc(W / 2 - r, zo + T - r, 0), ...arc(-W / 2 + r, zo + T - r, Math.PI / 2), ...arc(-W / 2 + r, zo + r, Math.PI)], '--p4');
      s += `<text x="8" y="12" font-size="9" fill="var(--ink)">YZ section across the pocket · object ${f(W)} wide, R ${f(r)} · bead ${f(b)} mm in</text>`;
      s += `<text x="8" y="23" font-size="8" fill="var(--ink)">walls drawn at rest (the frames bend them up to ${f(D.flex_deg_max)}°) · object ${pose < 0.01 ? 'seated' : f(pose * D.drop) + ' mm up'}</text>`;
      s += `<text x="8" y="165" font-size="8" fill="var(--ink)">Diagram from DERIVED at the snapped pose, not a cut from the mesh</text>`;
      svg.innerHTML = s;
    },
  });
})();
