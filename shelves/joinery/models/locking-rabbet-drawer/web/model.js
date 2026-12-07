// A2-27 locking-rabbet-drawer — jar-hutch NEW-ROWS; full-scale pine, mm, Z up.
// WOOD / Woodcraft: 6.35 × 12.7 front slot; WOOD: 6.35 × 6.35 side dado
// and bottom groove, bottom 12.7 up. Woodsmith: tongue length = half the side.
// Choice: retain nominal front coordinates; relieve side mating faces by clr.
// Default lip y=0..6.35; slot y=6.35..12.7; tongue x=6.35..12.7, y=12.7..19.05.
// End strip y=6.55..12.50; dado floor x=6.15, walls y=12.50 and 19.25.
// Choice: retain 6.35 ply; widen groove to 6.75 for 0.20 per face, floor gap 0.20.
// Bottom ends flush at the witness edges; side nominal length begins at y=6.35.
// Front groove runs THROUGH tongue. Bottom leaves +y, then side +z; front stays.
// Load front −y: slot rear wall / tongue's −y face bears on side end strip's +y wall.
// All listed controls are DIMENSION controls; Explode alone is rigid staged motion.
(function () {
  const A = Atlas;
  const P = { tf: 19.05, ts: 12.7, lip: 6.35, slot_w: 6.35, tongue_l: 6.35,
    W: 140, L: 160, H: 110, bt: 6.35, groove_d: 6.35, bottom_z: 12.7,
    clr: 0.20, separation: 18 };
  const mm = n => n.toFixed(2) + ' mm';

  function derive(P) {
    const c = P.clr, ty = P.lip + P.slot_w, tx = P.ts - P.tongue_l;
    const sy = P.lip + c, ey = P.lip + P.L, stripEnd = ty - c;
    const dadoEnd = P.tf + c, dadoFloor = tx - c;
    const gx = P.ts - P.groove_d, gy = P.tf - P.groove_d;
    const z0 = P.bottom_z - c, z1 = P.bottom_z + P.bt + c;
    const strip = stripEnd - sy, tongueT = P.tf - ty, grooveW = z1 - z0;
    const bx = gx + c, by = gy + c;
    // Projected area of the two tongue cheeks only; exclude the through groove.
    const glue = 2 * (P.tongue_l - c) * (P.H - grooveW);
    const coherent = c >= 0 && strip > 0 && tongueT > 0 && dadoFloor > 0 &&
      gx > 0 && gy >= P.lip && z0 > 0 && z1 < P.H && ey > dadoEnd &&
      P.W > P.ts && bx < P.W && by < ey && P.tongue_l > c;
    return { ty, tx, sy, ey, stripEnd, dadoEnd, dadoFloor, gx, gy, z0, z1,
      strip, tongueT, grooveW, bx, by, glue, coherent,
      bottomTravel: ey - by + P.separation, sideTravel: P.H + P.separation };
  }

  // Each layer lists only the wood that remains, including the groove in the tongue.
  function frontRects(P, D, inGroove) {
    const ymax = inGroove ? D.gy : P.tf;
    return [[0, 0, P.W, P.lip], [P.ts, P.lip, P.W, ymax],
      [D.tx, D.ty, P.ts, ymax]].filter(([x0, y0, x1, y1]) => x1 > x0 && y1 > y0);
  }
  function sideRects(P, D, inGroove) {
    const xmax = inGroove ? D.gx : P.ts;
    return [[0, D.sy, Math.min(P.ts - P.clr, xmax), D.stripEnd],
      [0, D.stripEnd, Math.min(D.dadoFloor, xmax), D.dadoEnd],
      [0, D.dadoEnd, xmax, D.ey]];
  }
  function wood(P, D, rects) {
    const g = [];
    for (const [lo, hi, groove] of [[0, D.z0, false], [D.z0, D.z1, true], [D.z1, P.H, false]])
      for (const [x0, y0, x1, y1] of rects(P, D, groove))
        if (x1 > x0 && y1 > y0 && hi > lo) g.push(A.cube(x1 - x0, y1 - y0, hi - lo, x0, y0, lo));
    return g;
  }
  function pieces(P, D) {
    return [
      { part: 1, key: 'stay', tag: 'front with locking tongue and through bottom groove',
        geos: wood(P, D, frontRects), at: [0, 0, 0], stage: 0, explode: [0, 0, 0] },
      { part: 2, key: 'side', tag: 'side with end strip and open vertical dado',
        geos: wood(P, D, sideRects), at: [0, 0, 0], stage: 1, explode: [0, 0, D.sideTravel] },
      { part: 3, key: 'bottom', tag: 'plywood bottom sliding out the open back',
        geos: [A.cube(P.W - D.bx, D.ey - D.by, P.bt, D.bx, D.by, P.bottom_z)],
        at: [0, 0, 0], stage: 0, explode: [0, D.bottomTravel, 0] }
    ];
  }
  function readouts(P, D) {
    return [
      ['Fit per mating face', mm(P.clr), D.coherent ? 'ok' : 'warn'],
      ['Short-grain end strip', mm(D.strip) + ' · nominal ' + mm(P.slot_w), D.strip < 5 ? 'warn' : 'ok'],
      ['Outer lip', mm(P.lip), P.lip < 3 ? 'warn' : 'ok'],
      ['Tongue thickness / length', mm(D.tongueT) + ' / ' + mm(P.tongue_l), D.tongueT < 3 ? 'warn' : 'ok'],
      ['Ply / groove width', mm(P.bt) + ' / ' + mm(D.grooveW), D.coherent ? 'ok' : 'warn'],
      ['Bottom edge engagement', mm(P.groove_d - P.clr), P.groove_d - P.clr < 3 ? 'warn' : 'ok'],
      ['Glue area · two tongue cheeks', D.glue.toFixed(0) + ' mm² · groove excluded'],
      ['Assembly', 'side down −z; bottom in −y from back', D.coherent ? 'ok' : 'warn']
    ];
  }
  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 620 300');
    const b = [], extent = Math.max(P.tf, P.ts) * 2, k = 230 / extent;
    const rect = (x, y, w, h, tok) => {
      if (w > 0 && h > 0) b.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width="0.5"/>`);
    };
    const text = (x, y, s) => b.push(`<text x="${x}" y="${y}" font-size="11" fill="var(--ink)">${s}</text>`);
    const plan = (rs, tok) => rs.forEach(([x0, y0, x1, y1]) =>
      rect(18 + x0 * k, 258 - Math.min(y1, extent) * k,
        (Math.min(x1, extent) - x0) * k, (Math.min(y1, extent) - y0) * k, tok));
    plan(frontRects(P, D, false), '--p3');
    plan(sideRects(P, D, false), '--p4');
    text(18, 17, 'XY section above bottom · corner detail');
    text(18, 283, 'Lip → end strip → tongue / dado');
    // −y points down in this plan; the arrow starts on the front's show face.
    const ax = 18 + extent * k * 0.8;
    b.push(`<path d="M${ax},248 v25 m-4,-6 l4,6 l4,-6" fill="none" stroke="var(--ink)" stroke-width="2"/>`);
    text(ax + 9, 273, 'pull −y');
    // YZ section at x midway through the tongue, including its interrupted groove.
    const sx = (D.tx + P.ts) / 2, ky = 250 / extent, kz = 225 / P.H;
    for (const [lo, hi, groove] of [[0, D.z0, false], [D.z0, D.z1, true], [D.z1, P.H, false]])
      for (const [rs, tok] of [[frontRects(P, D, groove), '--p3'], [sideRects(P, D, groove), '--p4']])
        for (const [x0, y0, x1, y1] of rs)
          if (sx > x0 && sx < x1) rect(350 + y0 * ky, 258 - hi * kz,
            (Math.min(y1, extent) - y0) * ky, (hi - lo) * kz, tok);
    if (sx >= D.bx) rect(350 + D.by * ky, 258 - (P.bottom_z + P.bt) * kz,
      (extent - D.by) * ky, P.bt * kz, '--p5');
    text(350, 17, 'YZ section through locking tongue');
    text(350, 283, 'Bottom groove cuts through tongue');
    svg.innerHTML = b.join('');
  }

  Atlas.run({
    title: 'Locking rabbet drawer corner',
    eyebrow: 'design-library / joinery / locking-rabbet-drawer',
    blurb: 'A pine drawer front locks to its side with a slot and tongue. The bottom passes through the tongue in a continuous groove. Explode slides the bottom out the back, then lifts the side.',
    meta: [['Row', 'A2-27'], ['Stock', '19.05 mm front · 12.7 mm side · 6.35 mm ply'],
      ['Size', '140 × 110 front · 160 × 110 side'], ['Fit', '0.20 mm per mating face · full scale']],
    how: [
      '<b>Purpose and load.</b> Pulling the front in −y loads the slot wall and tongue against the side’s short-grain end strip. The lock restrains x and y; glue holds the vertical assembly together. No strength rating is implied.',
      '<b>Assembly.</b> Lower the side along −z into the front, then slide the bottom along −y from the open back. Explode reverses those moves in two stages. The front stays fixed; the bottom fully clears before the side lifts.',
      '<b>Cut in pine.</b> Use the table saw and dado stack for the front’s end slot, tongue trim and side dado. Cut both bottom grooves from their inside faces with the dado stack or router table, running the front groove right through the tongue. Test on pine offcuts. Clamps for glue-up are not recorded in the tool inventory.',
      '<b>Fit.</b> Nominal quarter-inch cuts follow WOOD / Woodcraft; the half-side tongue follows Woodsmith. This display retains the front coordinates, relieves the side, and widens the bottom grooves to fit the full 6.35 mm ply with clearance. Measure actual plywood before cutting. The short-grain end strip is the weak point.',
      '<b>Teaching print.</b> Front --p3 in Overture red PETG, side --p4 in Overture white PETG, bottom --p5 in Overture green PETG distinguish the three pieces. Lay front and side on their outer faces, inside cuts upward; lay the bottom flat. Watch layer peeling at the end strip and tongue. The working test is pine and plywood.'
    ],
    public: {
      title: 'Locking rabbet drawer corner', eyebrow: 'Moraine Works / joinery / locking rabbet drawer',
      blurb: 'A drawer corner held by an interlocking slot, end strip and tongue. The front hides the side’s end grain, and a continuous groove carries the bottom through the corner.',
      meta: [['Joint', 'A2-27 · locking rabbet'], ['Material', 'Pine front and side · plywood bottom'],
        ['Scale', 'Full size · millimetres'], ['Fit', '0.20 mm per mating face']],
      how: [
        '<b>What holds the pull.</b> Pulling the front outward loads the slot wall and tongue against the side’s end strip. The short grain at that strip is the weak point. Glue completes the joint; this illustration does not give a load rating.',
        '<b>Putting it together.</b> Slide the side down into the front, then feed the bottom in from the open back. Explode removes the bottom first and lifts the side second. Each part has its own display fill.',
        '<b>The crossing grooves.</b> The front’s bottom groove continues through its tongue. That opening makes room for the bottom’s corner. The side groove runs the full length of the inside face.',
        '<b>Making it.</b> Cut pine test pieces with a table saw and dado stack; a router table can cut the bottom grooves. Glue-up requires clamps, which are not recorded among the available tools. Measure the plywood and test the fit before cutting the drawer.',
        '<b>Reading the model.</b> Nominal quarter-inch features include a small fitting allowance. The bottom grooves are widened around the specified plywood thickness. A teaching print lies on each board’s outer face, with the bottom flat; layer peeling at the thin strip can misrepresent wood behaviour.'
      ]
    },
    params: P, controlsTitle: 'Dimensions · full scale',
    controls: [
      { key: 'slot_w', label: 'Nominal slot / end strip', min: 4.5, max: 8, step: 0.05, note: 'Changes the end strip and the remaining tongue thickness; warns below 5 mm of strip.' },
      { key: 'lip', label: 'Outer lip', min: 4, max: 8, step: 0.05, note: 'Hides the end grain; moves the slot and changes the inner tongue thickness.' },
      { key: 'tongue_l', label: 'Tongue length', min: 4, max: 8, step: 0.05, note: 'Sets the side dado depth and the tongue cheek glue area.' },
      { key: 'bottom_z', label: 'Bottom underside', min: 8, max: 24, step: 0.1, note: 'Moves both continuous grooves together, including the cut through the tongue.' },
      { key: 'H', label: 'Board height', min: 80, max: 140, step: 1, note: 'Changes joint height, glue area and the distance needed to lift the side free.' },
      { key: 'clr', label: 'Fit per face', min: 0, max: 0.5, step: 0.05, note: 'Relieves the side mating faces and widens the bottom grooves; zero gives touching faces.' }
    ].map(c => ({ ...c, unit: ' mm', affects: 'all' })),
    works: { stroke: 'explode', touch: [['side with', 'front with'], ['plywood bottom', 'front with'], ['plywood bottom', 'side with']],
      moves: ['side with', 'plywood bottom'], stays: ['front with'] },
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'Drawer front', dims: 'pine · lip, slot, tongue, through bottom groove', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'Drawer side', dims: 'pine · end strip, dado, bottom groove', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'Drawer bottom', dims: 'plywood · enters both grooves from the back', qty: 1, status: 'design', tok: '--p5' }
    ],
    // on the corner, from inside the drawer and above: the slot, the tongue and the side's dado are the page (session, 2026-10-03)
    view: (P, D) => ({ center: [P.ts * 1.5, P.tf * 1.5, P.H * 0.72], span: P.H * 1.15, theta: 0.85, phi: 0.8 }),
    elevation, elevationBox: '0 0 620 300'
  });
})();
