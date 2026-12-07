// A2-26 frame-and-panel-door — jar-hutch NEW-ROWS; full-size pine, mm, Z up.
// Choice: upright XZ door, front y=0, back y=t; cope-free square shoulders.
// WM Spring 2004 / Popular Woodworking: gw=6.35, gd=9.525 (PW), float=3.175.
// House choice: 300 × 380, 57.15 frame widths (recollection), 19.05 / 12.7 stock.
// Default tongue/tenon 5.95 thick; tenon 9.325 long × 47.625 wide.
// Choice: 0.20 shoulder gap makes engagement 9.125 and tip gap 0.40; cheeks 0.20.
// Panel back flush, face recessed 6.35; tongue face relieved 0.20 for the fit.
// Panel floats 3.175 at all four groove floors; never glue its perimeter.
// Load is hanging weight −z, carried by glued tenon cheeks to hinge-side stile;
// no vertical groove face stops rail slip: glue carries shear; hinges not drawn.
// DIMENSION controls: float, gd, clr, sw, rw, W, H. Explode is rigid +x, 3 stages.
(function () {
  const A = Atlas;
  const P = { t: 19.05, sw: 57.15, rw: 57.15, W: 300, H: 380,
    gw: 6.35, gd: 9.525, pt: 12.7, float: 3.175, clr: 0.20,
    float_min: 1.5, wall_min: 3, explode_gap: 24 };
  const mm = n => n.toFixed(3) + ' mm';

  function derive(P) {
    const g0 = (P.t - P.gw) / 2, g1 = g0 + P.gw;
    const tongue = P.gw - 2 * P.clr, tenonL = P.gd - P.clr, tenonW = P.rw - P.gd;
    const x0 = P.sw + P.clr, x1 = P.W - P.sw - P.clr;
    const z0 = P.rw + P.clr, z1 = P.H - P.rw - P.clr;
    const px = P.sw - P.gd + P.float, pz = P.rw - P.gd + P.float;
    const face = P.t - P.pt, engagement = tenonL - P.clr;
    const wall = Math.min(P.sw, P.rw) - P.gd;
    const floatSide = px - (P.sw - P.gd), floatEnd = pz - (P.rw - P.gd);
    const coherent = tongue > 0 && tenonW > 0 && engagement > 0 && g0 > 0 &&
      x1 > x0 && z1 > z0 && px < x0 && pz < z0 && P.float >= 0 &&
      face >= 0 && face <= g0 + P.clr && P.t > g1 - P.clr && P.clr >= 0;
    return { g0, g1, tongue, tenonL, tenonW, x0, x1, z0, z1, px, pz, face,
      engagement, wall, floatSide, floatEnd, coherent,
      glue: 2 * engagement * tenonW,
      panelMove: P.W - P.sw - px + P.explode_gap,
      railMove: P.gd + P.explode_gap };
  }
  function stile(P, D, right) {
    const x = right ? P.W - P.sw : 0;
    const lip = right ? x : P.sw - P.gd;
    return [A.cube(P.sw - P.gd, P.t, P.H, right ? x + P.gd : x, 0, 0),
      A.cube(P.gd, D.g0, P.H, lip, 0, 0),
      A.cube(P.gd, P.t - D.g1, P.H, lip, D.g1, 0)];
  }
  function rail(P, D, top) {
    const z = top ? P.H - P.rw : 0, width = D.x1 - D.x0;
    const core = top ? z + P.gd : z, lip = top ? z : z + D.tenonW;
    return [A.cube(width, P.t, D.tenonW, D.x0, 0, core),
      A.cube(width, D.g0, P.gd, D.x0, 0, lip),
      A.cube(width, P.t - D.g1, P.gd, D.x0, D.g1, lip),
      A.cube(D.tenonL, D.tongue, D.tenonW, D.x0 - D.tenonL, D.g0 + P.clr, core),
      A.cube(D.tenonL, D.tongue, D.tenonW, D.x1, D.g0 + P.clr, core)];
  }
  function panel(P, D) {
    const y = D.g0 + P.clr, w = P.W - 2 * D.px, h = P.H - 2 * D.pz;
    const side = D.x0 - D.px, end = D.z0 - D.pz;
    // Four edge strips retain the tongue; the middle retains the full stock thickness.
    return [A.cube(D.x1 - D.x0, P.pt, D.z1 - D.z0, D.x0, D.face, D.z0),
      A.cube(side, D.tongue, h, D.px, y, D.pz),
      A.cube(side, D.tongue, h, D.x1, y, D.pz),
      A.cube(w - 2 * side, D.tongue, end, D.x0, y, D.pz),
      A.cube(w - 2 * side, D.tongue, end, D.x0, y, D.z1)];
  }
  function pieces(P, D) {
    const piece = (part, tag, geos, stage, travel) =>
      ({ part, tag, geos, at: [0, 0, 0], stage, explode: [travel, 0, 0] });
    return [piece(1, 'left stile stays', stile(P, D, false), 0, 0),
      piece(2, 'right stile', stile(P, D, true), 0, D.panelMove + D.railMove + P.explode_gap),
      piece(3, 'bottom rail', rail(P, D, false), 2, D.railMove),
      piece(4, 'top rail', rail(P, D, true), 2, D.railMove),
      piece(5, 'floating panel', panel(P, D), 1, D.panelMove)];
  }
  function readouts(P, D) {
    return [
      ['Panel float per side', mm(D.floatSide) + ' · all four edges',
        Math.min(D.floatSide, D.floatEnd) < P.float_min || !D.coherent ? 'warn' : 'ok'],
      ['Fit per face', mm((P.gw - D.tongue) / 2), D.coherent ? 'ok' : 'warn'],
      ['Tenon thickness / groove width', mm(D.tongue) + ' / ' + mm(P.gw)],
      ['Tenon length / groove depth', mm(D.tenonL) + ' / ' + mm(P.gd)],
      ['Tenon width = rail − groove depth', mm(D.tenonW)],
      ['Engagement / tip gap', mm(D.engagement) + ' / ' + mm(P.gd - D.engagement)],
      ['Glue area · two engaged cheeks per tenon', D.glue.toFixed(1) + ' mm²'],
      ['Wall behind groove · stile / rail', mm(P.sw - P.gd) + ' / ' + mm(P.rw - P.gd), D.wall < P.wall_min ? 'warn' : 'ok'],
      ['Panel face recess / back', mm(D.face) + ' / flush'],
      ['Panel perimeter', 'NO GLUE · grain runs vertically; growth across x', D.coherent ? 'ok' : 'warn']
    ];
  }
  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 600 400');
    const out = [], k = Math.min(250 / P.W, 310 / P.H);
    const rect = (x, y, w, h, tok) => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`);
    const section = (x, z, w, h, tok) => rect(20 + x * k, 350 - (z + h) * k, w * k, h * k, tok);
    const text = (x, y, s) => out.push(`<text x="${x}" y="${y}" font-size="11" fill="var(--ink)">${s}</text>`);
    text(20, 20, 'XZ SECTION · through groove centre');
    section(0, 0, P.sw - P.gd, P.H, '--p3');
    section(P.W - P.sw + P.gd, 0, P.sw - P.gd, P.H, '--p4');
    for (const [z, tok] of [[0, '--p5'], [P.H - D.tenonW, '--p6']])
      section(D.x0 - D.tenonL, z, D.x1 - D.x0 + 2 * D.tenonL, D.tenonW, tok);
    section(D.px, D.pz, P.W - 2 * D.px, P.H - 2 * D.pz, '--p1');
    out.push('<path d="M280 90v55m-5-7 5 7 5-7" fill="none" stroke="var(--ink)" stroke-width="2"/>');
    text(302, 100, 'Weight −z → glued cheeks → stile');
    text(302, 119, 'No vertical stop in a through groove.');
    text(302, 155, 'XY SECTION · mid-height, left groove');
    const q = 3, origin = P.sw - 2 * P.gd;
    const cross = (x, y, w, h, tok) => rect(320 + (x - origin) * q, 180 + y * q, w * q, h * q, tok);
    cross(origin, 0, P.gd, P.t, '--p3');
    cross(P.sw - P.gd, 0, P.gd, D.g0, '--p3');
    cross(P.sw - P.gd, D.g1, P.gd, P.t - D.g1, '--p3');
    cross(D.px, D.g0 + P.clr, D.x0 - D.px, D.tongue, '--p1');
    cross(D.x0, D.face, 2 * P.gd, P.pt, '--p1');
    const fx = 320 + P.gd * q, tx = fx + D.floatSide * q, fy = 180 + P.t * q + 18;
    out.push(`<path d="M${fx} ${fy - 5}v10m0-5h${tx - fx}m0-5v10" fill="none" stroke="var(--ink)"/>`);
    text(302, fy + 23, `Float ${mm(D.floatSide)} · tongue edge to floor`);
    text(302, fy + 43, `Tongue ${mm(D.tongue)} · back rabbet`);
    text(20, 379, 'Panel floats; glue only the four frame joints. Explode: right stile → panel → rails, all +x.');
    svg.innerHTML = out.join('');
  }
  Atlas.run({
    title: 'Frame and panel door', eyebrow: 'design-library / joinery / frame-and-panel-door',
    blurb: 'A cope-free pine Shaker door: four grooved frame members and a <b>floating, back-rabbeted panel</b>. The rail groove removes the inner part of each stub tenon so the panel tongue can share the stile groove.',
    meta: [['Row', 'A2-26'], ['Scale', '300 × 380 mm · full size'], ['Panel float', '3.175 mm per side'], ['Material', 'Solid pine']],
    how: [
      '<b>For a hanging door.</b> The glued stub-tenon cheeks transfer the rails’ downward shear to the hinge-side stile. A through groove has no vertical end face to arrest sliding. Hinges carry the door and are not drawn or recorded on hand.',
      '<b>Assembly.</b> Slide both rails into the left stile, slide the panel along the rail grooves from the right, then add the right stile. Explode reverses that order along +x; the left stile stays. The model leaves a clearance at each shoulder as well as each tenon cheek.',
      '<b>Cut in pine.</b> Rip and crosscut with the table saw. Cut centred grooves with the dado stack or router table, then cut the rail cheeks; the groove removes the inner groove-depth strip of each tenon. Back-rabbet the panel to the tongue thickness and ease its front tongue face by the fit clearance. Dry-fit pine offcuts first. Glue-up clamps are needed but are not recorded.',
      '<b>Let it move.</b> Run panel grain vertically. The panel is NOT glued around its edges; the 3.175 mm gap to each groove floor lets it grow across its grain. Woodworking Magazine Spring 2004 allows at most a dot at the top and bottom centre. Below 1.5 mm the float readout warns of a panel that can split the frame.',
      '<b>Read the parts.</b> Left stile --p3, right stile --p4, bottom rail --p5, top rail --p6, panel --p1: five swatches identify five pine pieces. This is a full-size wood fit study; use offcuts and real glue-up tools rather than a printed coupon.'
    ],
    public: {
      title: 'Frame and panel door', eyebrow: 'Moraine Works / joinery / frame and panel door',
      blurb: 'A solid pine door whose centre can expand without forcing its frame apart. Short rail tenons and the panel tongue occupy different portions of the same stile grooves.',
      meta: [['Joint', 'A2-26 · groove and stub tenon'], ['Material', 'Solid pine'], ['Movement allowance', '3.175 mm all around']],
      how: [
        '<b>Five pieces.</b> Two stiles, two rails and one panel form a small Shaker door. The frame joints are glued; the centre remains free to move.',
        '<b>Putting it together.</b> Fit the rails into the left stile, slide the panel along their grooves, then fit the right stile. Explode shows the reverse in three steps, all along the door width.',
        '<b>Cutting the joint.</b> A table saw with a dado stack or a router table cuts the centred grooves. The rail groove also shortens the tenon width. Rabbet the panel back to leave a tongue, with a small front relief for clearance. Dry-fit pine offcuts before glue-up; clamps are required and are not recorded among the available tools.',
        '<b>Allow for growth.</b> Keep the panel grain vertical and do not glue its perimeter. A dot at the top and bottom centre is the most the cited method allows. The float readout measures the gap from tongue edge to groove floor and warns below 1.5 mm.',
        '<b>What holds the weight.</b> Glue on the tenon cheeks carries shear into the hinge-side stile. The continuous groove does not stop vertical rail slip on its own. Hanging hardware is not shown and is not recorded among the available hardware.'
      ]
    },
    params: P, controlsTitle: 'Door dimensions',
    controls: [
      ['float', 'Panel float per side', 0.5, 5, 0.025, 'Gap to every groove floor; below 1.5 mm warns that growth can split the frame.'],
      ['gd', 'Groove depth', 6.35, 12.7, 0.025, 'Sets tenon length, narrows its width and changes panel engagement.'],
      ['clr', 'Fit per face', 0, 0.5, 0.05, 'Thins tongues and tenons; opens rail shoulders. Float is a separate allowance.'],
      ['sw', 'Stile width', 44.45, 69.85, 0.05, 'Changes the panel width and wood behind the stile groove.'],
      ['rw', 'Rail width', 44.45, 69.85, 0.05, 'Changes panel height and the tenon width left after grooving.'],
      ['W', 'Door width', 240, 450, 1, 'Changes rail and panel lengths; all four groove-floor gaps remain equal.'],
      ['H', 'Door height', 300, 600, 1, 'Changes stile and panel heights without consuming the float.']
    ].map(([key, label, min, max, step, note]) => ({ key, label, min, max, step, note, unit: ' mm', affects: 'all' })),
    works: { stroke: 'explode', touch: [['top rail', 'left stile'], ['bottom rail', 'left stile'], ['top rail', 'right stile'], ['bottom rail', 'right stile'], ['floating panel', 'top rail'], ['floating panel', 'bottom rail']],
      moves: ['right stile', 'floating panel', 'top rail', 'bottom rail'], stays: ['left stile'] },
    derive, readouts, pieces,
    parts: ['Left stile', 'Right stile', 'Bottom rail', 'Top rail', 'Floating panel'].map((name, i) =>
      ({ n: i + 1, name, qty: 1, status: 'design', tok: ['--p3', '--p4', '--p5', '--p6', '--p1'][i],
        dims: i < 2 ? 'centred through groove' : i < 4 ? 'groove + two stub tenons' : 'back-rabbeted tongue · unglued' })),
    view: P => ({ center: [P.W / 2, P.t / 2, P.H / 2], span: Math.max(P.W, P.H) * 1.2, theta: -0.35, phi: 1.25 }),
    elevation, elevationBox: '0 0 600 400'
  });
})();
