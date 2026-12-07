// @lib ../board-grab.mesh.js
// G4-01 G4-02 G4-03 G4-04 board-grab — exported solids only (board-grab.scad owns every dimension; SOLID-SPEC).
// Seven prebuilt solids; the Grab choice swaps the mesh, never a dimension. Page s is the SCAD POSE.
// The channel's cheeks BEND: the grab is exported in place at 13 poses and the whole model snaps to the nearest
// frame. The jaw is rigid (its frames are copies); the screw slides by the SCAD's own line, quoted here:
//   x_tip = tip_open_x - POSE*screw_stroke   (screw exported at POSE 0, so the page moves it by -POSE*screw_stroke)
// Board, screw and nut are bought envelopes drawn DRAW_CLR under. Presets are standards or ASSUMED
// (research/libraries-2026-09-24.md); T and W in the SCAD override any of them.
// Elevation is a section diagram drawn from DERIVED at the snapped pose, not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses of the channel (23/32 ply, 1x4) and of the jaw at 36.8, 38.2 and 39.6, no overlap; ribs and screw bear at 0.05–0.20 mm; prints without support; page probe, works and bears clean', 'ok'];   // solid.sh + prints.py 2026-09-24, remote-check 2026-09-25
  const NAMES = { default: 'Channel · 23/32 plywood', 'ch-sheet': 'Channel · 15/32 sheet, assumed', 'ch-1x4': 'Channel · 1x4 edge',
    'jaw-2x': 'Jaw · as-ripped 2x at 38.2', 'jaw-2x-lo': 'Jaw · as-ripped 2x at 36.8', 'jaw-2x-hi': 'Jaw · as-ripped 2x at 39.6', 'jaw-ply': 'Jaw · 23/32 plywood' };
  const SOURCE = { PS20: 'PS 20 nominal', APA_PS1: 'APA PS 1, 23/32 in', ASSUMED: 'ASSUMED — half-inch class, nobody taped one',
    override: 'set by hand', 'window_36.8-39.6_stud-jig': 'mid-point of the stud jig\'s as-ripped window' };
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
  const params = { s: 0, variant: 'default', clr: 0.2 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  function pieces(P, D) {
    const pose = frame(P).f.pose, jaw = D.mode === 'jaw';
    const grab = { part: 1, tag: 'grab', geos: [bent(P, 'grab')], at: [0, 0, 0], explode: jaw ? [0, 0, 0] : [0, 0, -30], stage: 0 };
    const board = { part: 2, tag: 'board', geos: [part(P, 'board').clone()], at: [0, 0, 0], explode: jaw ? [0, 0, 50] : [0, 0, 0], stage: 1 };
    if (!jaw) return [grab, board];
    const dx = -pose * D.screw_stroke;
    return [grab, board,
      { part: 3, tag: 'screw', geos: [part(P, 'screw').clone().translate(dx, 0, 0)], at: [0, 0, 0], explode: [45, 0, 0], stage: 0 },
      { part: 4, tag: 'nut', geos: [part(P, 'nut').clone()], at: [0, 0, 0], explode: [-25, 0, 0], stage: 2 }];
  }
  const how = [
    '<b>One number, two ways to hold it.</b> A board or a sheet as it comes off the pile is held across its thickness: a tape across the edge is the only measurement. The presets are the trade nominals — PS 20 for lumber, APA PS 1 for the 23/32 sheet — and one is assumed outright; a taped thickness overrides any of them. The as-ripped 2x is not a nominal at all but the stud jig\'s window, 36.8–39.6 mm, so its grab is the jaw.',
    '<b>Channel.</b> A U pressed onto the edge. Two lands beside the floor locate the faces at 0.2 mm a side; two ribs beside the mouth stand 1.35 mm proud and bite 0.15 mm a side, riding on 45° leads. The cheeks flex to let them in, and every frame the slider shows is a solid exported bent by that amount — nothing is stretched. It prints standing on an end so the layers run across the flexing cheek, not along it.',
    '<b>Jaw.</b> A C-jaw: the board sits on the fixed face and a bought M6 thumbscrew closes on the other face through a bought M6 nut, pocketed on the inside of the arm so the clamping load pushes the nut onto its pocket floor rather than out of it. One jaw covers the whole as-ripped window — the buttons show it at both ends — and the screw takes up the difference. Threads are omitted; the screw is a smooth envelope.',
    '<b>Not the joinery shelf\'s ply edge bracket.</b> A5-32 supports a panel edge under load and screws into the face. This holds on by its own bite and comes off by hand. <b>Unverified:</b> no fit here has been printed. The coupon is three 10 mm lengths of the channel at the nominal, 0.2 smaller and 0.2 larger, marked with one, two and three dots.',
  ];
  function elevChannel(svg, P, D) {
    const pose = frame(P).f.pose, k = Math.min(200 / D.outer, 120 / (D.cheek_h + 14));
    const X = x => 150 + x * k, Z = z => 150 - z * k;
    const rect = (x0, z0, w, h, t) => `<rect x="${X(x0)}" y="${Z(z0 + h)}" width="${w * k}" height="${h * k}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
    const poly = (pts, t) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
    const h = D.inside / 2, zb = (D.rib_top_z - D.stand) - pose * D.stroke, top = D.cheek_h + 12;   // board-grab.scad: zb = -g
    let s = rect(-D.outer / 2, 0, D.outer, D.floor_t, '--p3');
    for (const m of [1, -1]) {
      s += rect(m > 0 ? h : -h - D.wall, D.floor_t, D.wall, D.cheek_h - D.floor_t, '--p3');
      s += poly([[m * h, D.rib_top_z], [m * (h - D.rib_proud), D.crest_top_z], [m * (h - D.rib_proud), D.crest_bot_z], [m * h, D.rib_root_z]], '--p3');
      s += poly([[m * h, D.floor_t], [m * (h - D.land_proud), D.floor_t], [m * (h - D.land_proud), D.land_top_z], [m * h, D.land_top_z + D.land_proud]], '--p3');
    }
    s += rect(-D.T / 2, zb, D.T, top - zb, '--p4');
    s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section · board ${f(D.T)} in a ${f(D.inside)} channel</text>`;
    s += `<text x="8" y="23" font-size="8" fill="var(--ink)">ribs ${f(D.rib_proud)} proud, bite ${f(D.rib_bite / 2)} a side · cheeks drawn straight (flex ${f(D.flex_tip_mm)} mm at the tip)</text>`;
    s += `<text x="8" y="165" font-size="8" fill="var(--ink)">Diagram from DERIVED at the snapped pose, not a cut from the mesh</text>`;
    svg.innerHTML = s;
  }
  function elevJaw(svg, P, D) {
    const pose = frame(P).f.pose, xmax = Math.max(D.arm_out_x, D.tip_open_x + D.screw_l + D.head_t);
    const k = Math.min(280 / (xmax + D.fixed_t + 6), 120 / (D.jaw_depth + D.back_t + 14));
    const X = x => 12 + (x + D.fixed_t) * k, Z = z => 150 - (z + D.back_t) * k;
    const rect = (x0, z0, w, h, t) => `<rect x="${X(x0)}" y="${Z(z0 + h)}" width="${w * k}" height="${h * k}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
    const poly = (pts, t) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`;
    const xi = D.arm_in_x, xo = D.arm_out_x, pd = D.pocket_depth, R = D.pocket_corner, b = D.bore / 2, zs = D.screw_z;
    const xt = D.tip_open_x - pose * D.screw_stroke, Rn = D.nut_corner, xn = xi + pd - D.nut_m;
    let s = rect(-D.fixed_t, -D.back_t, D.fixed_t, D.back_t + D.jaw_depth, '--p3') + rect(-D.fixed_t, -D.back_t, xo + D.fixed_t, D.back_t, '--p3');
    s += poly([[xi, -D.back_t], [xo, -D.back_t], [xo, zs - b], [xi + pd, zs - b], [xi + pd, zs - R], [xi, zs - R]], '--p3');
    s += poly([[xi, zs + R], [xi + pd, zs + R], [xi + pd, zs + b], [xo, zs + b], [xo, D.jaw_depth], [xi, D.jaw_depth]], '--p3');
    s += rect(xn, zs - Rn, D.nut_m, Rn - D.screw_d / 2, '--p1') + rect(xn, zs + D.screw_d / 2, D.nut_m, Rn - D.screw_d / 2, '--p1');
    s += rect(xt, zs - D.screw_d / 2, D.screw_l, D.screw_d, '--p5') + rect(xt + D.screw_l, zs - D.head_d / 2, D.head_t, D.head_d, '--p5');
    s += rect(0, 0, D.T, D.jaw_depth + 10, '--p4');
    const off = xt - D.T;
    s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section at the screw · board ${f(D.T)} · window ${f(D.accepts_lo)}–${f(D.accepts_hi)}</text>`;
    s += `<text x="8" y="23" font-size="8" fill="var(--ink)">screw ${off < 0.06 ? 'on the face' : f(off) + ' mm off the face'} · nut corner-up in its pocket</text>`;
    s += `<text x="8" y="165" font-size="8" fill="var(--ink)">Diagram from DERIVED at the snapped pose, not a cut from the mesh</text>`;
    svg.innerHTML = s;
  }
  Atlas.run({
    title: 'Board grab', eyebrow: 'Grabs / G4-01 G4-02 G4-03 G4-04',
    blurb: 'A printed grab on the edge of lumber or sheet as found — a channel that presses on, or a jaw that screws shut.',
    how,
    public: { title: 'Board and sheet grabs', eyebrow: 'Grabs / lumber and sheet',
      blurb: 'A printed grab on the edge of lumber or sheet as found — a channel that presses on, or a jaw that screws shut.', how },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Grab', affects: 'all', options: [
        { label: 'Channel · 23/32 plywood', set: { variant: 'default' } },
        { label: 'Channel · 15/32 sheet, assumed', set: { variant: 'ch-sheet' } },
        { label: 'Channel · 1x4 edge', set: { variant: 'ch-1x4' } },
        { label: 'Jaw · 2x ripped, 38.2 mid-window', set: { variant: 'jaw-2x' } },
        { label: 'Jaw · 2x at 36.8, window low end', set: { variant: 'jaw-2x-lo' } },
        { label: 'Jaw · 2x at 39.6, window high end', set: { variant: 'jaw-2x-hi' } },
        { label: 'Jaw · 23/32 plywood', set: { variant: 'jaw-ply' } }],
        note: 'Each is a separately exported solid. One jaw covers the as-ripped window; it is shown at both ends.' },
      { key: 's', label: 'Engage — press on, or close the screw', min: 0, max: 1, step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported frame: the channel cheeks are bent solids, not stretched ones.' },
    ],
    readouts: (P, D) => {
      const jaw = D.mode === 'jaw';
      const rows = [
        ['Grab', NAMES[P.variant || 'default'] || P.variant, 'ok'],
        ['Board thickness', f(D.T) + ' mm — ' + (SOURCE[D.T_source] || D.T_source), D.T_source === 'ASSUMED' ? 'warn' : 'ok'],
        ['Accepts', f(D.accepts_lo) + ' – ' + f(D.accepts_hi) + ' mm' + (jaw ? ' — one jaw; the screw takes up the rest' : ' — ribs bite ' + f(D.rib_bite / 2) + ' a side, lands locate at ' + f(D.clr)), 'ok'],
        ['Board width', D.W_measure ? 'not needed by this grab — tape it only if a part must span it' : f(D.W) + ' mm' + (D.board_h_drawn < D.W ? ', drawn cut at ' + f(D.board_h_drawn) : ''), 'ok'],
      ];
      if (jaw) rows.push(
        ['Screw stroke', f(D.screw_stroke) + ' mm to close; head ' + f(D.head_proud_closed) + ' mm proud of the arm when closed', 'ok'],
        ['Hardware', 'M6 × 25 thumbscrew + M6 hex nut in a ' + f(D.pocket_af) + ' AF pocket — bought hardware', 'warn'],
        ['Print', 'on its back (+z); the bore and pocket are horizontal, pocket corner-up', 'ok']);
      else rows.push(
        ['Press-on stroke', f(D.stroke) + ' mm — corner on the ribs to edge on the floor', 'ok'],
        ['Cheek flex, engaged', f(D.flex_deg) + '° at the root, ' + f(D.flex_tip_mm) + ' mm at the tip — veneer crush not drawn', 'ok'],
        ['Print', 'standing on an end (+y): layers run across the flexing cheek', 'ok']);
      rows.push(['Fit', 'UNVERIFIED — the three-width coupon decides it', 'warn'], ['Mesh verification', GATE[0], GATE[1]]);
      return rows;
    },
    parts: [
      { n: 1, name: 'grab — channel or jaw', tok: '--p3', status: 'print' },
      { n: 2, name: 'the board, as found (bought)', tok: '--p4', status: 'bought' },
      { n: 3, name: 'M6 × 25 thumbscrew — jaw only (bought)', tok: '--p5', status: 'bought' },
      { n: 4, name: 'M6 hex nut — jaw only (bought)', tok: '--p1', status: 'bought' },
    ],
    works: { touch: [...MESH.data.variants.default.manifest.bear, { a: 'grab', b: 'board', s: 1 }],
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays },
    at: [0, 0, 0],
    // channel: look down the U from its open end, low, so the ribs and lands on the board edge read; jaw: from the screw side
    view: (P, D) => D.mode === 'jaw'
      ? { center: [D.arm_out_x / 2 + 2, 0, D.jaw_depth / 2 + 2], span: Math.max(105, D.board_h_drawn + 45, D.arm_out_x + 50), theta: -1.0, phi: 1.05 }
      : { center: [0, 0, D.board_h_drawn / 2 - 10], span: Math.max(78, D.board_h_drawn + 40), theta: -1.2, phi: 1.15 },
    elevationBox: '0 0 300 170',
    elevation: (svg, P, D) => (D.mode === 'jaw' ? elevJaw : elevChannel)(svg, P, D),
  });
})();
