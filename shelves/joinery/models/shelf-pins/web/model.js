// A2-28 shelf-pins — jar-hutch / entry-corner seed; full-scale mm, Z up.
// Choices: centred five-hole rows; 120 mm shelf-end sample, 10 mm front/rear inset.
// Blind bores: 10 mm pierced slab + 9.05 mm solid backing at defaults.
// Depth 10 is a choice, not a cited drilling depth; it clears the 8 mm shank.
// Spoon simplified as a 14 mm projecting paddle, 10.5 mm wide, 1 mm thick.
// Nominal Ø5/Ø5 conflicts with clr: retain Ø5 holes, draw shanks Ø4.60 only for display.
// Defaults: radial/seat/body gap 0.20, shelf end gap 2, tip-to-floor gap 2.20 mm.
// Load −z: spoon's upper seat stops shelf; lower half of hole mouth bears shank.
// Explode: stage 0 shelf +z, stage 1 pins +x; case side stays.
// DIMENSION controls: side_t, hole_depth, shelf_t, end_gap, clr; load is readout-only.
// 9.4 kg comparison is 282.24.717 on 19 mm board, NOT a pine or .710 rating.
(function () {
  const A = Atlas;
  const P = {
    side_t: 19.05, side_d: 300, side_h: 220, shelf_t: 19.05,
    shelf_l: 120, shelf_inset: 10, end_gap: 2,
    // Hettich System 32: Ø5, pitch 32, front AND rear setback 37 mm.
    hole_d: 5, pitch: 32, setback: 37, hole_count: 5, pin_row: 1, hole_depth: 10,
    // Häfele UK catalogue 14CFC35, 282.24.710: Ø5 × 8; body 14, seat 10.5 × 1.
    pin_d: 5, shank_l: 8, body_l: 14, seat_w: 10.5, seat_t: 1,
    // Häfele 282.24.717, DIN EN 16337: 9.4 kg/pin on 19 mm board, not pine.
    load: 15, support_count: 4, rating: 9.4, test_board_t: 19,
    clr: 0.20, round_min: 0.05, segments: 64, lift: 65, pull: 40
  };
  const circle = (P, u, v, r) => Array.from({length: P.segments}, (_, i) => {
    const a = 2 * Math.PI * i / P.segments;
    return [u + r * Math.cos(a), v + r * Math.sin(a)];
  });
  const alongX = (shape, length, x) => A.extrude(shape, length)
    .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x, 0, 0);
  function derive(P) {
    const c = Math.max(P.round_min, P.clr), r = (P.pin_d - 2 * c) / 2;
    const first = (P.side_h - (P.hole_count - 1) * P.pitch) / 2;
    const zs = Array.from({length: P.hole_count}, (_, i) => first + i * P.pitch);
    const ys = [P.setback, P.side_d - P.setback], pinZ = zs[P.pin_row];
    const back = P.side_t - P.hole_depth, rootX = P.side_t + c;
    const shelfX = P.side_t + P.end_gap, seatZ = pinZ + P.seat_t / 2;
    const shelfZ = seatZ + c, tipX = rootX - P.shank_l;
    const overlap = rootX + P.body_l - shelfX;
    const radial = P.hole_d / 2 - r;
    const edge = Math.min(first, P.setback) - P.hole_d / 2;
    const coherent = back > 0 && tipX >= back && radial >= P.round_min &&
      edge >= P.round_min && P.end_gap > c && overlap > 0;
    return { c, r, zs, ys, pinZ, back, rootX, shelfX, seatZ, shelfZ, tipX,
      overlap, radial, edge, coherent, perPin: P.load / P.support_count };
  }
  function side(P, D) {
    const face = A.poly([[0, 0], [P.side_d, 0], [P.side_d, P.side_h], [0, P.side_h]]);
    for (const y of D.ys) for (const z of D.zs)
      face.holes.push(A.poly(circle(P, y, z, P.hole_d / 2)));
    return [A.cube(D.back, P.side_d, P.side_h, 0, 0, 0),
      alongX(face, P.hole_depth, D.back)];
  }
  function pin(P, D, y) {
    const x = D.rootX, r = P.seat_w / 2, neck = D.r / 2;
    const shoulder = P.body_l - P.seat_w, nose = P.body_l - r;
    const outline = [[x, y - neck], [x + shoulder, y - r]];
    for (let i = 0; i <= P.segments / 2; i++) {
      const a = -Math.PI / 2 + 2 * Math.PI * i / P.segments;
      outline.push([x + nose + r * Math.cos(a), y + r * Math.sin(a)]);
    }
    outline.push([x + shoulder, y + r], [x, y + neck]);
    return [alongX(A.poly(circle(P, y, D.pinZ, D.r)), P.shank_l, D.tipX),
      A.extrude(A.poly(outline), P.seat_t, D.pinZ - P.seat_t / 2)];
  }
  function pieces(P, D) {
    return [
      {part: 1, tag: 'case side · blind bores', key: 'stay', geos: side(P, D),
        at: [0, 0, 0], explode: [0, 0, 0]},
      {part: 2, tag: 'shelf end', stage: 0, geos: [A.cube(P.shelf_l,
        P.side_d - 2 * P.shelf_inset, P.shelf_t, D.shelfX, P.shelf_inset, D.shelfZ)],
        at: [0, 0, 0], explode: [0, 0, P.lift]},
      ...D.ys.map((y, i) => ({part: 3, tag: (i ? 'rear' : 'front') + ' spoon pin',
        stage: 1, geos: pin(P, D, y), at: [0, 0, 0], explode: [P.pull, 0, 0]}))
    ];
  }
  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Load per pin · load ÷ 4', `${D.perPin.toFixed(2)} kg vs ${P.rating.toFixed(1)} kg/pin — Häfele 282.24.717; tested on ${P.test_board_t} mm board, not pine (DIN EN 16337)`, D.perPin > P.rating ? 'warn' : 'ok'],
      ['Rating scope', 'Comparison only; no pine rating and not a 282.24.710 certification'],
      ['Hole / shank length', `${mm(P.hole_depth)} / ${mm(P.shank_l)}; ${mm(D.tipX - D.back)} behind tip`, D.tipX - D.back < D.c ? 'warn' : 'ok'],
      ['Shelf end gap', mm(P.end_gap), P.end_gap <= D.c || D.overlap <= 0 ? 'warn' : 'ok'],
      ['Seat under shelf', mm(D.overlap) + ' reach beyond shelf end', D.overlap < P.seat_w / 2 ? 'warn' : 'ok'],
      ['Display clearance', mm(D.radial) + ' radial; ' + mm(D.c) + ' above seat', D.coherent ? 'ok' : 'warn'],
      ['Nominal Ø5 fit', `Ø${P.hole_d.toFixed(2)} hole / Ø${(2 * D.r).toFixed(2)} display shank; bought shank Ø${P.pin_d}`],
      ['Solid behind blind holes', mm(D.back), D.back < P.hole_d ? 'warn' : 'ok'],
      ['Hole pattern', `${P.hole_count} per row · ${P.pitch} pitch · ${P.setback} front and rear setback`]
    ];
  }
  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 560 300');
    const bits = [], low = D.pinZ - P.seat_w, high = D.shelfZ + P.shelf_t + P.seat_w;
    const end = D.rootX + P.body_l + P.seat_w;
    const k = Math.min(350 / end, 195 / (high - low));
    const X = x => 28 + x * k, Z = z => 238 - (z - low) * k;
    const rect = (x, z, w, h, tok) => bits.push(`<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".6"/>`);
    const label = (x, y, t) => bits.push(`<text x="${x}" y="${y}" fill="var(--ink)" font-size="11">${t}</text>`);
    const r = P.hole_d / 2;
    rect(0, low, D.back, high - low, '--p3');
    rect(D.back, low, P.hole_depth, D.pinZ - r - low, '--p3');
    rect(D.back, D.pinZ + r, P.hole_depth, high - D.pinZ - r, '--p3');
    rect(D.tipX, D.pinZ - D.r, P.shank_l, 2 * D.r, '--p5');
    rect(D.rootX, D.pinZ - P.seat_t / 2, P.body_l, P.seat_t, '--p5');
    rect(D.shelfX, D.shelfZ, end - D.shelfX, P.shelf_t, '--p4');
    const ax = X(D.rootX + P.body_l / 2), az = Z(D.shelfZ + P.shelf_t);
    bits.push(`<path d="M${ax},${az - 35}V${az - 3}m-5,-8 5,8 5,-8" fill="none" stroke="var(--ink)" stroke-width="2"/>`);
    label(28, 20, 'XZ SECTION · through occupied front hole · shelf continues →');
    label(ax + 10, az - 18, 'load −z');
    label(365, 115, 'Shelf underside');
    label(365, 160, 'Upper spoon seat bears');
    label(365, 200, 'Lower hole mouth bears');
    bits.push(`<path d="M360,156L${X(D.rootX + P.body_l / 2)},${Z(D.seatZ)} M360,196L${X(P.side_t)},${Z(D.pinZ - r)}" fill="none" stroke="var(--ink)" stroke-width=".8"/>`);
    label(28, 263, `Blind depth ${P.hole_depth} · solid back ${D.back.toFixed(2)} · shelf end gap ${P.end_gap.toFixed(2)} mm`);
    label(28, 284, `Seat gap ${D.c.toFixed(2)} mm is display clearance; pine can crush and oval the hole.`);
    svg.innerHTML = bits.join('');
  }
  Atlas.run({
    title: 'Shelf pins', eyebrow: 'design-library / joinery / shelf-pins',
    blurb: 'Two System 32 rows in a pine case side, two spoon pins and a shelf end. <b>The seats sit under the shelf.</b> Explode lifts the shelf first, then pulls the pins into the case.',
    meta: [['Row', 'A2-28'], ['Scale', 'Full size · mm · pine and bought zinc pins'], ['Pattern', 'Ø5 · 32 pitch · 37 front and rear'], ['Hardware geometry', 'Häfele 282.24.710 · simplified spoon']],
    how: [
      '<b>For light, adjustable shelves.</b> Load goes down onto the spoon seats, then through each shank into the lower half of its hole mouth. Pine crushes there first and the hole ovals. Heavy jar-hutch shelves use dados; entry-corner tower shelves use pins. The pins do not restrain uplift.',
      '<b>Assembly.</b> Push the pins into the second hole from the bottom in each row, seats up; lower the shelf onto them. Explode reverses that order: shelf +z, then pins +x. Only one shelf end and two pins are shown; load ÷ 4 assumes four supports sharing a full shelf load evenly.',
      '<b>Cut pine offcuts.</b> Size the side and shelf on the recorded table saw; bore both rows with the recorded drill press and a depth stop, registering the same edge. Shelf pins and clamps are NOT recorded; obtain them for the trial. A suitable 5 mm bit must be checked. The recorded dado stack is for the heavy-shelf alternative; the router table and circular saw with a clamping straight-edge are not needed here.',
      '<b>Chosen depth and display fit.</b> No source read states the hole depth: 10 mm clears an 8 mm shank. The side has a pierced inner slab and solid backing. Bought shank and hole are nominal Ø5; only the display shank is reduced by 2 × clr. The shelf is drawn clr above the seat. Drill to the real hardware, not the display reduction. The paddle outline is simplified.',
      '<b>Load comparison.</b> Häfele’s 9.4 kg per pin is for 282.24.717 tested on 19 mm board, not pine, under DIN EN 16337. This model draws 282.24.710 dimensions; that comparison is not its certification. Test pine offcuts with real hardware.',
      '<b>Part colours.</b> Side --p3 maps to Overture red PETG, shelf --p4 to white, pins --p5 to green for a teaching print. Lay the side outer face down, bores up, and shelf flat; pin shanks parallel to the bed need support and the thin seat is fragile. Printed pins prove no load capacity; the working test uses bought zinc pins.'
    ],
    public: {
      title: 'Shelf pins', eyebrow: 'Moraine Works / joinery / shelf pins',
      blurb: 'Adjustable shelves sit on small spoon-shaped supports. This section of a pine cabinet shows two rows of blind holes and the seats beneath the shelf. Lift the shelf, then withdraw the pins.',
      meta: [['Joint', 'A2-28 · shelf pins'], ['Material', 'Pine with bought zinc supports'], ['Pattern', 'System 32 · five holes per row'], ['Shown', 'One shelf end · two of four supports']],
      how: [
        '<b>What bears.</b> The shelf loads the upper faces of the spoon seats. The shanks bear on the lower halves of the hole mouths. Pine can crush there and oval the holes; heavy shelves are better housed in dados. Pins allow adjustment but do not hold a shelf down.',
        '<b>Assembly.</b> Insert the two pins into matching holes with their seats up, then lower the shelf. Explode lifts the shelf before withdrawing the pins. Two supports at the other end are outside this view; the load readout assumes four equally loaded supports.',
        '<b>Making the trial.</b> Cut pine offcuts with a table saw and drill the rows on a drill press with a depth stop. Shelf pins and clamps are not recorded in the available equipment and must be obtained. Check the actual bit and hardware fit before drilling the case.',
        '<b>Dimensions and choices.</b> System 32 supplies the nominal 5 mm holes, 32 mm pitch and 37 mm front and rear setbacks. The 10 mm depth is a chosen allowance for the 8 mm shank, not a cited drilling depth. The spoon outline is simplified. The display reduces the shank and lifts the shelf slightly to show clearance; these gaps are not drilling instructions.',
        '<b>Read the rating carefully.</b> The 9.4 kg comparison is Häfele 282.24.717 tested on 19 mm board, not pine, under DIN EN 16337. The drawn hardware uses 282.24.710 dimensions. No pine capacity is established by this page.',
        '<b>Teaching parts.</b> Separate part fills identify the case side, shelf and supports. For a teaching print, place the side outer face down and shelf flat. A horizontal pin shank needs support and its thin seat is fragile. Use real zinc hardware for a working pine trial.'
      ]
    },
    params: P, controlsTitle: 'Dimensions and shelf load',
    controls: [
      {key: 'side_t', label: 'Side thickness', min: 15, max: 25, step: .05, unit: ' mm', affects: 'all', note: 'Changes the solid wall behind each blind hole.'},
      {key: 'hole_depth', label: 'Blind hole depth', min: 8, max: 14, step: .5, unit: ' mm', affects: 'all', note: '10 mm is chosen to exceed the 8 mm shank; deeper holes leave less pine behind.'},
      {key: 'shelf_t', label: 'Shelf thickness', min: 12.7, max: 25.4, step: .05, unit: ' mm', affects: 'all', note: 'Shelf grows upward; the spoon seat remains underneath.'},
      {key: 'end_gap', label: 'Shelf end gap', min: 1, max: 8, step: .1, unit: ' mm', affects: 'all', note: 'Moves the shelf away from the side, reducing its overlap with the seats.'},
      {key: 'clr', label: 'Display clearance per face', min: .05, max: .4, step: .05, unit: ' mm', affects: 'all', note: 'Reduces only the display shank and separates seat and shelf; nominal hardware remains Ø5.'},
      {key: 'load', label: 'Total shelf load', min: 0, max: 60, step: 1, unit: ' kg', affects: 'all', note: 'Readout only: divided among four pins. Warns above the board-tested comparison, which is not a pine rating.'}
    ],
    works: { stroke: 'explode', touch: [['shelf end', 'front spoon pin'], ['shelf end', 'rear spoon pin'], ['front spoon pin', 'case side'], ['rear spoon pin', 'case side']],
      moves: ['shelf end', 'front spoon pin', 'rear spoon pin'], stays: ['case side'] },
    derive, readouts, pieces,
    parts: [
      {n: 1, name: 'Case side', dims: 'pine · two rows of blind holes', qty: 1, status: 'design', tok: '--p3'},
      {n: 2, name: 'Shelf end', dims: 'pine · sits over spoon seats', qty: 1, status: 'design', tok: '--p4'},
      {n: 3, name: 'Spoon pin', dims: 'bought zinc · simplified 282.24.710', qty: 2, status: 'design', tok: '--p5'}
    ],
    // nearer the front pin, so its seat reads under the shelf's end (session, 2026-10-03)
    view: (P, D) => ({center: [P.side_t + 25, P.setback + 45, D.pinZ + 25],
      span: 150, theta: -.7, phi: 1.12}),
    elevation, elevationBox: '0 0 560 300'
  });
})();
