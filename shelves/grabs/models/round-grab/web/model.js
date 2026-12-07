// @lib ../round-grab.mesh.js
// G3-02 G3-03 G3-04 G3-05 G3-06 G4-05 G4-06 round-grab — exported solids only (round-grab.scad owns every dimension; SOLID-SPEC).
// Ten prebuilt solids; the Grab choice swaps the mesh, never a dimension. Page s is the SCAD POSE.
// The clip's JAWS BEND: the grab is exported in place at 13 poses and the whole model snaps to the nearest frame.
// The strap and the upper collar half are rigid (their frames are copies, already lifted by the SCAD). Bought
// parts are exported at POSE 0 and moved by the SCAD's own lines, quoted here:
//   clip tube   y = tube_open_y - (tube_open_y + clr) * min(POSE / seat_at, 1)      (exported at tube_open_y)
//   saddle      lift = screw_stroke * (1 - POSE)   -> screws move by -POSE * screw_stroke
//   split       rise = bolt_stroke * (1 - POSE)    -> bolts move by -POSE * bolt_stroke
// Tube, board, screws, bolts, nuts are bought envelopes drawn DRAW_CLR under. Presets are standards or ASSUMED
// (research/libraries-2026-09-24.md); OD in the SCAD overrides any of them.
// The SCAD builds with its mouth at +y and turns the model last, so every '..._y' in DERIVED is world Z; the page moves parts in Z.
// Elevation is a section diagram drawn from DERIVED at the snapped pose (jaws drawn unbent), not a cut from the mesh.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {};
  const GATE = ['12 poses of the clip (PVC 3/4), the saddle (EMT 1) and the split collar (1/2 dowel), no overlap; tube on the jaw leads at 0.11 mm, screws and bolts bearing at 0.05 mm; every printed part passes the print screen', 'ok'];   // solid.sh + prints.py 2026-09-25
  const NAMES = { default: 'Clip · PVC 3/4 in', 'clip-pvc-1-2': 'Clip · PVC 1/2 in', 'clip-pvc-2': 'Clip · PVC 2 in',
    'clip-cts-3-4': 'Clip · copper or PEX 3/4 in', 'clip-emt-1': 'Clip · EMT 1 in', 'clip-dowel-1-2': 'Clip · 1/2 in dowel',
    'saddle-pvc-3-4': 'Saddle · PVC 3/4 in', 'saddle-emt-1': 'Saddle · EMT 1 in',
    'split-pvc-3-4': 'Split collar · PVC 3/4 in', 'split-dowel-1-2': 'Split collar · 1/2 in dowel' };
  const SOURCE = { ASTM_D1785: 'ASTM D1785 schedule 40', 'CTS_copper=PEX': 'CTS — copper K/L/M and PEX share it', 'ANSI_C80.3': 'ANSI C80.3',
    ASSUMED_body: 'ASSUMED — hose bodies are not standardised', 'ASSUMED_15/16-1-1/8in': 'ASSUMED — handles run 15/16 to 1-1/8 in',
    nominal_runs_under: 'nominal — hardwood dowel runs a little under', override: 'set by hand' };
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
  const params = { s: 0, variant: 'default', clr: 0.12 };
  const f = (x, n = 2) => (+x).toFixed(n).replace(/\.?0+$/, '');
  const tubeY = (pose, D) => D.tube_open_y - (D.tube_open_y + D.clr) * Math.min(pose / D.seat_at, 1);   // round-grab.scad tube_y()
  function pieces(P, D) {
    const pose = frame(P).f.pose, mode = D.mode;
    const grab = { part: 1, tag: 'grab', geos: [bent(P, 'grab')], at: [0, 0, 0], explode: mode === 'clip' ? [0, 0, 0] : [0, 0, 40], stage: 0 };
    if (mode === 'clip') {
      const dy = tubeY(pose, D) - D.tube_open_y;
      return [grab, { part: 3, tag: 'tube', geos: [part(P, 'tube').clone().translate(0, 0, dy)], at: [0, 0, 0], explode: [0, 0, 45], stage: 0 }];
    }
    const tube = { part: 3, tag: 'tube', geos: [part(P, 'tube').clone()], at: [0, 0, 0], explode: [0, 0, 0], stage: 1 };
    if (mode === 'saddle') {
      const dy = -pose * D.screw_stroke;
      return [grab, tube,
        { part: 4, tag: 'screw1', geos: [part(P, 'screw1').clone().translate(0, 0, dy)], at: [0, 0, 0], explode: [0, 0, 70], stage: 0 },
        { part: 4, tag: 'screw2', geos: [part(P, 'screw2').clone().translate(0, 0, dy)], at: [0, 0, 0], explode: [0, 0, 70], stage: 0 },
        { part: 5, tag: 'board', geos: [part(P, 'board').clone()], at: [0, 0, 0], explode: [0, 0, -30], stage: 2 }];
    }
    const dy = -pose * D.bolt_stroke;
    return [grab, tube,
      { part: 2, tag: 'lower', geos: [part(P, 'lower').clone()], at: [0, 0, 0], explode: [0, 0, -30], stage: 2 },
      { part: 4, tag: 'bolt1', geos: [part(P, 'bolt1').clone().translate(0, 0, dy)], at: [0, 0, 0], explode: [0, 0, 60], stage: 0 },
      { part: 4, tag: 'bolt2', geos: [part(P, 'bolt2').clone().translate(0, 0, dy)], at: [0, 0, 0], explode: [0, 0, 60], stage: 0 },
      { part: 6, tag: 'nut1', geos: [part(P, 'nut1').clone()], at: [0, 0, 0], explode: [0, 0, -45], stage: 2 },
      { part: 6, tag: 'nut2', geos: [part(P, 'nut2').clone()], at: [0, 0, 0], explode: [0, 0, -45], stage: 2 }];
  }
  const how = [
    '<b>One number: the outside diameter.</b> Pipe, tube, conduit, a hose body, a broom handle, a dowel — a tape round the thing is the whole measurement. The presets are the published outsides: ASTM D1785 for schedule 40 PVC, the copper-tube sizes that PEX shares, ANSI C80.3 for EMT, the nominal for a dowel. A hose body and a handle have no standard, so those two are assumed and say so; any of them gives way to a taped OD.',
    '<b>Clip.</b> A C on a base with two #8 holes. Its mouth is 15 % narrower than the object, so the jaws flex to let it in and close behind it. Every frame the slider shows is a solid exported already bent: each arm takes a uniform curvature from where it leaves the base, the least that clears the descending tube. That is a drawn shape, not an elastic solution — no force, no stress figure, no material is claimed. The strain it implies is quoted below only so a reader can judge it.',
    '<b>Saddle and split collar.</b> The saddle is a rigid strap over the object on a board, held by two bought #8 pan screws; its ears land on the board and the bore is a clearance, so it holds without pretending to squeeze. The split collar is two halves drawn together by two bought M4 bolts into nuts pocketed corner-up under the lower ears, with 1 mm left between the halves so it can close on the object — for when it must not slide.',
    '<b>Printed on an end.</b> The tube axis stands vertical on the bed, so the layers run round the C and across the flexing jaws rather than along them; every hole is a horizontal teardrop. <b>Unverified:</b> no fit here has been printed. The coupon is three 5 mm clips on one runner, bore and mouth at nominal, 0.2 smaller and 0.2 larger, marked with one, two and three dots — it lies on its runner, so it proves the mouth and the bore, not the snap stiffness.',
  ];
  const publicHow = [
    '<b>One number: the outside diameter.</b> Pipe, tube, conduit, a hose body, a broom handle, a dowel — a tape round the thing is the whole measurement. The presets are the published outsides (ASTM D1785 PVC, the copper-tube sizes PEX shares, ANSI C80.3 EMT, nominal dowel); a hose body and a handle have no standard, so those two are assumed and say so.',
    '<b>Clip.</b> A C on a base with two screw holes, its mouth 15 % narrower than the object so the jaws flex to let it in and close behind it. Every frame of the slider is a solid exported already bent — a drawn shape, not an elastic solution; no force or material is claimed.',
    '<b>Saddle and split collar.</b> The saddle is a rigid strap on a board with two #8 screws; its ears land on the board, so it holds without pretending to squeeze. The split collar is two halves drawn together by two M4 bolts into pocketed nuts, with 1 mm left between the halves — for when it must not slide.',
    '<b>Printed on an end, unverified.</b> The layers run round the C and across the jaws. No fit has been printed; a three-mouth coupon at nominal, 0.2 smaller and 0.2 larger decides it.',
  ];
  function poly(pts, tok, X, Y) { return `<polygon points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`; }
  function rect(x0, y0, w, h, tok, X, Y) { return poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], tok, X, Y); }
  function arcPts(r, a0, a1, n = 36) { return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }); }
  function ringPoly(rin, rout, a0, a1) { return arcPts(rout, a0, a1).concat(arcPts(rin, a1, a0)); }
  function circle(cx, cy, r, tok, X, Y) { return `<circle cx="${X(cx)}" cy="${Y(cy)}" r="${r * (X(1) - X(0))}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4" opacity=".9"/>`; }
  function elevation(svg, P, D) {
    const pose = frame(P).f.pose, mode = D.mode, rb = D.bore / 2, ro = D.r_out, rt = D.od / 2;
    const xmax = mode === 'split' ? D.bolt_ear_end_x : D.ear_end_x + (mode === 'saddle' ? 6 : 0);
    const ymin = mode === 'saddle' ? D.board_top_y - D.board_t : mode === 'split' ? -ro - 1 : D.base_bottom_y;
    const ymax = mode === 'clip' ? D.tube_open_y + rt : mode === 'saddle' ? ro + D.screw_stroke + D.head_t : ro + D.bolt_stroke + D.bolt_head_t + D.upper_ear_t;
    const k = Math.min(280 / (2 * xmax + 4), 140 / (ymax - ymin + 4));
    const X = x => 150 + x * k, Y = y => 155 - (y - ymin) * k;
    let s = '';
    if (mode === 'clip') {
      const am = D.mouth_half_deg;
      s += poly(ringPoly(rb, ro, 90 + am, 450 - am), '--p3', X, Y);
      s += rect(-D.ear_end_x, D.base_bottom_y, 2 * D.ear_end_x, D.base_t, '--p3', X, Y);
      for (const m of [-1, 1]) s += rect(m * D.hole_x - D.hole_d / 2, D.base_bottom_y - 0.2, D.hole_d, D.base_t + 0.4, '--stage', X, Y);
      s += circle(0, tubeY(pose, D), rt, '--p4', X, Y);
      s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section · ${f(D.od)} OD in a ${f(D.bore)} bore · mouth ${f(D.mouth)}</text>`;
      s += `<text x="8" y="23" font-size="8" fill="var(--ink)">jaws drawn unbent here; the mesh bends them up to ${f(D.flex_tip_max)} mm at the tip · tip leads not drawn</text>`;
    } else if (mode === 'saddle') {
      const lift = D.screw_stroke * (1 - pose), w = D.wall;
      s += rect(-(D.ear_end_x + 6), D.board_top_y - D.board_t, 2 * (D.ear_end_x + 6), D.board_t, '--p6', X, Y);
      s += poly(ringPoly(rb, ro, 0, 180).map(([x, y]) => [x, y + lift]), '--p3', X, Y);
      for (const m of [-1, 1]) {
        s += rect(m > 0 ? rb : -ro, -rt + lift, w, rt, '--p3', X, Y);
        s += rect(m > 0 ? rb : -D.ear_end_x, -rt + lift, D.ear_end_x - rb, w, '--p3', X, Y);
        const yh = -rt + w + lift;
        s += rect(m * D.hole_x - D.screw_d / 2, yh - D.screw_l, D.screw_d, D.screw_l, '--p5', X, Y);
        s += rect(m * D.hole_x - D.head_d / 2, yh, D.head_d, D.head_t, '--p5', X, Y);
      }
      s += circle(0, 0, rt, '--p4', X, Y);
      s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section · strap ${lift < 0.06 ? 'seated, ears on the board' : f(lift) + ' mm up'} · #8 screws through the ears</text>`;
      s += `<text x="8" y="23" font-size="8" fill="var(--ink)">bore ${f(D.bore)} over ${f(D.od)} — a clearance, no squeeze claimed</text>`;
    } else {
      const rise = D.bolt_stroke * (1 - pose), g = D.split_gap, a = Math.asin(g / 2 / rb) * 180 / Math.PI;   // the halves' cut faces, drawn radial
      s += poly(ringPoly(rb, ro, 180 + a, 360 - a), '--p9', X, Y);
      for (const m of [-1, 1]) s += rect(m > 0 ? rb : -D.bolt_ear_end_x, -g / 2 - D.lower_ear_t, D.bolt_ear_end_x - rb, D.lower_ear_t, '--p9', X, Y);
      s += poly(ringPoly(rb, ro, a, 180 - a).map(([x, y]) => [x, y + rise]), '--p3', X, Y);
      for (const m of [-1, 1]) {
        s += rect(m > 0 ? rb : -D.bolt_ear_end_x, g / 2 + rise, D.bolt_ear_end_x - rb, D.upper_ear_t, '--p3', X, Y);
        const yh = g / 2 + D.upper_ear_t + rise;
        s += rect(m * D.bolt_x - D.bolt_d / 2, yh - D.bolt_l, D.bolt_d, D.bolt_l, '--p5', X, Y);
        s += rect(m * D.bolt_x - D.bolt_head_d / 2, yh, D.bolt_head_d, D.bolt_head_t, '--p5', X, Y);
        s += rect(m * D.bolt_x - D.nut_af / 2, D.nut_top_y - D.nut_t, D.nut_af, D.nut_t, '--p1', X, Y);
      }
      s += circle(0, D.tube_seat_y, rt, '--p4', X, Y);
      s += `<text x="8" y="12" font-size="9" fill="var(--ink)">XZ section · halves ${f(g + 2 * rise)} mm apart · M4 bolts into pocketed nuts</text>`;
      s += `<text x="8" y="23" font-size="8" fill="var(--ink)">closed gap ${f(g)} mm stays, so the collar can squeeze the object</text>`;
    }
    s += `<text x="8" y="166" font-size="8" fill="var(--ink)">Diagram from DERIVED at the snapped pose, not a cut from the mesh</text>`;
    svg.innerHTML = s;
  }
  Atlas.run({
    title: 'Round grab', eyebrow: 'Grabs / G3-02 G3-03 G3-04 G3-05 G3-06 G4-05 G4-06',
    blurb: 'A printed grab on a round object as bought — a clip that snaps on, a saddle that screws down, or a split collar that bolts shut.',
    how,
    public: { title: 'Round-object grabs', eyebrow: 'Grabs / pipe, tube, handle and dowel',
      blurb: 'A printed grab on a round object as bought — a clip that snaps on, a saddle that screws down, or a split collar that bolts shut.', how: publicHow },
    params, derive, pieces,
    controls: [
      { type: 'choice', key: 'variant', label: 'Grab', affects: 'all', options: [
        { label: 'Clip · PVC 3/4 in', set: { variant: 'default' } },
        { label: 'Clip · PVC 1/2 in', set: { variant: 'clip-pvc-1-2' } },
        { label: 'Clip · PVC 2 in', set: { variant: 'clip-pvc-2' } },
        { label: 'Clip · copper or PEX 3/4 in', set: { variant: 'clip-cts-3-4' } },
        { label: 'Clip · EMT 1 in', set: { variant: 'clip-emt-1' } },
        { label: 'Clip · 1/2 in dowel', set: { variant: 'clip-dowel-1-2' } },
        { label: 'Saddle · PVC 3/4 in', set: { variant: 'saddle-pvc-3-4' } },
        { label: 'Saddle · EMT 1 in', set: { variant: 'saddle-emt-1' } },
        { label: 'Split collar · PVC 3/4 in', set: { variant: 'split-pvc-3-4' } },
        { label: 'Split collar · 1/2 in dowel', set: { variant: 'split-dowel-1-2' } }],
        note: 'Each is a separately exported solid. Seventeen presets exist in the SCAD; these ten are shown.' },
      { key: 's', label: 'Engage — snap on, screw down, or bolt shut', min: 0, max: 1, step: 1 / (MESH.data.variants.default.frames.length - 1), affects: 'all',
        note: 'The whole model snaps to an exported frame: the clip jaws are bent solids, not stretched ones.' },
    ],
    readouts: (P, D) => {
      const pose = frame(P).f.pose, mode = D.mode, assumed = /ASSUMED|nominal/.test(D.od_source);
      const rows = [
        ['Grab', NAMES[P.variant || 'default'] || P.variant, 'ok'],
        ['Object', f(D.od) + ' mm OD — ' + (SOURCE[D.od_source] || D.od_source), assumed ? 'warn' : 'ok'],
        ['Bore', f(D.bore) + ' mm — ' + f(D.clr) + ' mm radial over the object; ' + f(D.wall) + ' wall × ' + f(D.width) + ' wide', 'ok'],
      ];
      if (mode === 'clip') rows.push(
        ['Mouth', f(D.mouth) + ' mm — ' + f(D.grip * 100, 0) + ' % under the OD; jaw tips ' + f(D.mouth_half_deg, 1) + '° from the top, arms ' + f(D.arm_len, 1) + ' mm from the base', 'ok'],
        ['Jaw flex at the snap', f(D.flex_tip_max) + ' mm at the tip, ' + f(D.tip_rot_max_deg, 1) + '° — drawn curvature, ' + f(D.bend_strain_pct, 1) + ' % outer-fibre strain implied; no force asserted', 'warn'],
        ['Now', pose < D.seat_at ? 'tube entering — jaws bent ' + f(D.bend_deg_per_mm, 2) + '°/mm of arm' : 'seated at the bore bottom; jaws at rest, holding', 'ok'],
        ['Base', 'two #8 holes at ±' + f(D.hole_x, 1) + ' mm, ' + f(D.hole_d) + ' mm teardrops', 'ok']);
      else if (mode === 'saddle') rows.push(
        ['Screws', '#8 × 3/4 in pan head, bought — the board is drawn with their thread envelope', 'warn'],
        ['Stroke', f(D.screw_stroke, 1) + ' mm — strap and screws down until the ears land on the board', 'ok'],
        ['Preload', 'none — the strap is rigid and the bore a clearance; no squeeze is claimed', 'warn']);
      else rows.push(
        ['Bolts', 'M4 × 16 socket head into M4 hex nuts pocketed corner-up under the lower ears, bought', 'warn'],
        ['Closed gap', f(D.split_gap) + ' mm between the halves after a ' + f(D.bolt_stroke) + ' mm stroke — room to squeeze', 'ok']);
      rows.push(['Print', 'standing on an end (-y, teardrop holes pointing up): layers run round the C and across the jaws', 'ok'],
        ['Fit', 'UNVERIFIED — the three-mouth coupon decides it', 'warn'],
        ['Mesh verification', GATE[0], GATE[1]]);
      return rows;
    },
    parts: [
      { n: 1, name: 'grab — clip, strap or upper collar half', tok: '--p3', status: 'print' },
      { n: 2, name: 'lower collar half — split only', tok: '--p9', status: 'print' },
      { n: 3, name: 'the round object (bought)', tok: '--p4', status: 'bought' },
      { n: 4, name: '#8 screws or M4 bolts (bought)', tok: '--p5', status: 'bought' },
      { n: 5, name: 'the board — saddle only (bought)', tok: '--p6', status: 'bought' },
      { n: 6, name: 'M4 nuts — split only (bought)', tok: '--p1', status: 'bought' },
    ],
    works: { touch: [...MESH.data.variants.default.manifest.bear, { a: 'grab', b: 'tube', s: 1 }],
      moves: MESH.data.variants.default.manifest.moves, stays: MESH.data.variants.default.manifest.stays,
      motion_windows: MESH.data.variants.default.manifest.motion_windows },
    at: [0, 0, 0],
    // look at the C from the tube's end (-y), low and a little to the side, mouth up, so the jaws are seen opening past the tube stub
    view: (P, D) => {
      const half = D.mode === 'split' ? D.bolt_ear_end_x : D.ear_end_x;
      return { center: [0, 0, D.mode === 'clip' ? D.tube_open_y / 3 : D.mode === 'saddle' ? D.screw_stroke / 4 : 0], span: Math.max(70, 2 * half + 36, D.tube_len + 40), theta: -1.2, phi: 1.1 };
    },
    elevationBox: '0 0 300 170',
    elevation,
  });
})();
