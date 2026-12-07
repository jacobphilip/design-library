// @lib ../plate-meter.mesh.js
// G5-02 plate meter floor — exported solids only (plate-meter.scad owns every dimension; SOLID-SPEC).
// The knocker BENDS, so it is exported per keyframe and the whole model snaps to the nearest frame.
// Rigid parts use that frame's pose through plate-meter.scad's own formulas, quoted below:
//   theta = (min(POSE/.75,1)-1)*pitch · push = .5*clamp((POSE-.75)/.10) · fall = max(0,(POSE-.85)/.15)*(h+FLOOR_T+3)
// Parts were exported at POSE=0, where theta = -pitch, so the page turns them by theta+pitch.
// Crop: the default (sweet corn, su/se) — every crop's plate is on the G5-01 page.
// Elevation is a motion-window diagram, not a section.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['12 poses of the solid, no overlap; cutoff and knocker bearing on the plate 0.05 mm; page clean at rest and exploded', 'ok'];   // solid.sh + probe/works/bears 2026-09-24
  const V = MESH.data.variants.default;
  function derive() {
    const D = {}, text = V.derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g))
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    return D;
  }
  const part = name => cache[name] || (cache[name] = MESH.geo(V.parts[name]));
  function frame(P) { const k = Math.round(P.s * (V.frames.length - 1)); return { k, f: V.frames[k] }; }
  function bent(P, name) {
    const { k, f } = frame(P), key = 'frame/' + k + '/' + name;
    return (cache[key] || (cache[key] = MESH.geo(f.parts[name]))).clone();   // already bent and placed by the SCAD
  }
  const params = { s: 0, clr: 0.4 };
  function motion(pose, D) {
    const pitch = 360 / D.N, h = D.mode === 'edge' ? D.seed_LWT[1] : D.seed_LWT[2];
    const theta = (Math.min(pose / 0.75, 1) - 1) * pitch;
    const push = 0.5 * Math.min(1, Math.max(0, (pose - 0.75) / 0.10));
    const fall = Math.max(0, (pose - 0.85) / 0.15) * (h + D.floor_thickness + 3);
    return { turn: (theta + pitch) * rad, drop: push + fall };
  }
  function pieces(P, D) {
    const m = motion(frame(P).f.pose, D);
    return [
      { part: 1, tag: 'floor', geos: [part('floor').clone()], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'hub', geos: [part('hub').clone().rotateZ(m.turn)], at: [0, 0, 0], explode: [0, 0, 0] },   // flange under the floor, lugs over it: captured both ways
      { part: 3, tag: 'plate', geos: [part('plate').clone().rotateZ(m.turn)], at: [0, 0, 0], explode: [0, 0, 24] },
      { part: 4, tag: 'seed', geos: [part('seed').clone().rotateZ(m.turn).translate(0, 0, -m.drop)], at: [0, 0, 0], explode: [0, 0, 44] },
      { part: 5, tag: 'cutoff', geos: [part('cutoff').clone()], at: [0, 0, 0], explode: [0, 0, 60] },
      { part: 5, tag: 'knocker', geos: [bent(P, 'knocker')], at: [0, 0, 0], explode: [0, 0, 60] },
    ];
  }
  const how = [
    '<b>How a plate meter singulates.</b> The plate turns in a pocket in the hopper floor. Seed falls into each passing cell from the hopper above; a spring finger riding on the plate — the cutoff — wipes off everything but the seed in the cell; over the drop port a second finger — the knocker — pushes that seed down, and it falls through.',
    '<b>What the slider shows.</b> The plate indexes one cell forward, carrying a seed under the cutoff to the port; the knocker presses it out of the cell and it drops through the floor. The two fingers are printed cantilevers, drawn bent where they ride the plate.',
    '<b>Crop-matched port and fingers.</b> The drive hub and the plate pocket are the same for every crop, so the plates interchange. The drop port and the two fingers are sized to the cell: a port big enough for a sunflower seed would open several radish cells at once, so each crop\'s plate comes with its own matched floor insert.',
    '<b>Unverified.</b> The finger preload and every fit are design values until the printed coupon — a sector of floor with the port and the cutoff — has been tried with a real plate and real seed.',
  ];
  Atlas.run({
    title: 'Plate seed meter floor', eyebrow: 'Grabs / G5-02',
    blurb: 'The pocket, drop port, cutoff and knocker that let an interchangeable plate meter one seed at a time.',
    how,
    public: { title: 'Plate seed meter', eyebrow: 'Grabs / seeds',
      blurb: 'The pocket, drop port, cutoff and knocker that let an interchangeable plate meter one seed at a time.', how },
    params, derive, pieces,
    controls: [
      { key: 's', label: 'Index, push, drop', min: 0, max: 1, step: 1 / (V.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported frame: the knocker is a bent solid, not a stretched one.' },
    ],
    readouts: (P, D) => {
      const pose = frame(P).f.pose;
      return [
        ['Now', pose < 0.75 ? 'Plate indexing one cell' : pose < 0.85 ? 'Knocker pushing the seed' : 'Seed dropping through the port', 'ok'],
        ['Plate', 'sweet corn, ' + D.N + ' cells, every ' + (+D.actual_spacing_in).toFixed(1) + ' in', 'ok'],
        ['Cutoff / knocker deflection', (+D.cutoff_deflection).toFixed(1) + ' / ' + (+D.knocker_deflection).toFixed(1) + ' mm of 10 / 13 mm budget', 'ok'],
        ['Finger section / span', D.leaf_section + ' × ' + D.leaf_span + ' mm — preload unmeasured', 'warn'],
        ['Fit', 'UNVERIFIED — a printed floor coupon decides it', 'warn'],
        ['Mesh verification', GATE[0], GATE[1]],
      ];
    },
    parts: [
      { n: 1, name: 'meter floor', tok: '--p3', status: 'print' },
      { n: 2, name: 'drive hub', tok: '--p4', status: 'print' },
      { n: 3, name: 'seed plate (G5-01)', tok: '--p1', status: 'print' },
      { n: 4, name: 'one seed (bought)', tok: '--p5', status: 'bought' },
      { n: 5, name: 'cutoff and knocker fingers', tok: '--p9', status: 'print' },
    ],
    works: { touch: V.manifest.bear, moves: V.manifest.moves, stays: ['floor', 'cutoff'] },
    at: [0, 0, 0],
    view: () => ({ center: [30, 0, 6], span: 200, theta: -0.9, phi: 0.9 }),
    elevationBox: '0 0 300 120',
    elevation: (svg, P) => {
      const pose = frame(P).f.pose, x = v => 20 + v * 260;
      svg.innerHTML = [['index', 0, 0.75, '--p1'], ['push', 0.75, 0.85, '--p9'], ['drop', 0.75, 1, '--p5']].map(([n, a, b, t], i) =>
        `<rect x="${x(a)}" y="${22 + i * 26}" width="${(b - a) * 260}" height="16" fill="var(${t})" opacity=".7"/><text x="${x(a) + 3}" y="${34 + i * 26}" font-size="10" fill="var(--ink)">${n}</text>`).join('') +
        `<line x1="${x(pose)}" y1="14" x2="${x(pose)}" y2="104" stroke="var(--ink)" stroke-width="1.5"/>
        <text x="20" y="116" font-size="10" fill="var(--ink)">Motion windows over the stroke — a diagram, not a section</text>`;
    },
  });
})();
