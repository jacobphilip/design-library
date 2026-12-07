// L5-04 — McMaster-style spring plunger into a hole. Coupon, not a catalogue teardown.
// Threaded body, bought spring, conical nose (45° at defaults). The plate slides; the nose cams out and drops in.
// ⭐ Reference for a click that survives: a nose falling into a seat degrades slowly.
// A flexure crossing a bump (L5 rank 5) is the one that goes quiet. This is rank 2/3.
// Load +X on the plate: hole wall → nose shank → bore of the threaded body.
// Stroke 0 = nose in the hole. Plate +X cams the 45° nose up; return drops it — the click.
// clickAt 0 (seated drop on return); overlapAt 0.243 at defaults. Force unknown.
// No flexure. Closed +Y half-solids expose the keeper hole, stepped bore and spring seat.
// A removable end plug opens the axial assembly route; explode withdraws before moving sideways.
// Mould: buy the plunger (threaded body is turned); the hole plate is 2-plate, side action N.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, stick: 3.2, travel: 14, bodyR: 9.2, wall: 3.2, bodyH: 22,
    hexAf: 20, hexH: 4, noseR: 3.2, collarT: 2, plugT: 2, plateT: 5, plateL: 36, plateW: 22,
    tab: 6, pitch: 1.6, crests: 8, crestR: .55, crestT: .7, springR: 5.6, n: 24,
    explodePlug: [[0, 0, 12], [26, 0, 0]], explodeSpring: [[0, 0, 28], [-26, 0, 0]],
    explodeNose: [[0, 0, 36], [0, 24, 0]], explodeTab: [46, 0, 0], explodePlate: [0, 0, -22] };
  const arc = (r, n) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(i * PI / n), r * Math.sin(i * PI / n)]);
  const half = (r, n) => A.poly(arc(r, n));
  const shell = (ro, ri, h, z, n) => A.extrude(A.poly([...arc(ro, n), ...arc(ri, n).reverse()]), h, z);
  function hexPoints(af) {
    const R = af / Math.sqrt(3);
    return Array.from({ length: 4 }, (_, i) => [R * Math.cos(i * PI / 3), R * Math.sin(i * PI / 3)]);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), bore = p.noseR + c, shift = p.travel * p.s;
    const holeR = p.noseR + c, lift = Math.min(p.stick + c, Math.max(0, shift - c) * p.stick / p.noseR);
    const depth = Math.max(0, p.stick - lift), seated = p.stick;
    const overlapAt = (p.noseR + c) / p.travel, clickAt = 0;
    const guide = p.wall, well = p.bodyR - p.wall, collarR = p.springR;
    const springZ = guide + p.collarT + lift, springTop = p.bodyH + p.hexH, spring = springTop - springZ;
    return { c, bore, shift, holeR, lift, depth, seated, overlapAt, clickAt,
      guide, well, collarR, springZ, springTop, spring, hexR: p.hexAf / Math.sqrt(3),
      shallow: p.stick < 1, neverOut: overlapAt > 1 };
  }
  function pieces(p, d) {
    const body = [shell(p.bodyR, d.bore, d.guide, 0, p.n),
      shell(p.bodyR, d.well, p.bodyH - d.guide, d.guide, p.n),
      A.extrude(A.poly([...hexPoints(p.hexAf), ...arc(d.well, p.n).reverse()]), p.hexH, p.bodyH)];
    for (let i = 0; i < p.crests; i++) body.push(shell(p.bodyR + p.crestR, p.bodyR, p.crestT, p.plugT + i * p.pitch, p.n));
    // Each primitive is closed, including the diameter face of the half cone.
    const nose = [A.loft(arc(0, p.n), -p.stick, arc(p.noseR, p.n), 0, true, true),
      A.extrude(half(p.noseR, p.n), d.guide, 0),
      A.extrude(half(d.collarR, p.n), p.collarT, d.guide)];
    const w2 = p.plateW / 2, l2 = p.plateL / 2;
    const plate = A.poly([[-l2, 0], ...arc(d.holeR, p.n).reverse(), [l2, 0], [l2, w2], [-l2, w2]]);
    return [
      { part: 1, tag: 'threaded plunger body / sectioned bore', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'slide tab / actuator', geos: [A.cube(p.tab, p.tab, p.plateT, l2, 0, -p.plateT)],
        at: [d.shift, 0, 0], explode: p.explodeTab },
      { part: 3, tag: 'plunger nose / catch', geos: nose, at: [0, 0, d.lift], stage: 2,
        explode: p.explodeNose },
      { part: 4, tag: 'keeper plate / hole', geos: [A.extrude(plate, p.plateT, -p.plateT)],
        at: [d.shift, 0, 0], explode: p.explodePlate },
      { part: 5, tag: 'compression spring envelope', geos: [shell(p.springR, d.bore, d.spring, d.springZ, p.n)],
        at: [0, 0, 0], stage: 1, explode: p.explodeSpring },
      { part: 6, tag: 'removable spring end plug', geos: [A.extrude(A.poly(hexPoints(p.hexAf)), p.plugT, d.springTop)],
        at: [0, 0, 0], explode: p.explodePlug, jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.3, X = x => 118 + x * k, Z = z => 175 - z * k;
    const box = (x, z, w, h, t) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${t})" stroke="var(--ink)" stroke-width=".3"/>`;
    const both = (a, b, z0, z1, t) => box(a, z0, b - a, z1 - z0, t) + box(-b, z0, b - a, z1 - z0, t);
    const sh = d.shift, lift = d.lift, tip = -p.stick + lift;
    svg.setAttribute('viewBox', '0 0 340 210');
    svg.innerHTML = `${both(d.bore, p.bodyR, 0, d.guide, '--p3')}${both(d.well, p.bodyR, d.guide, p.bodyH, '--p3')}
      ${both(d.well, d.hexR, p.bodyH, d.springTop, '--p3')}${box(-d.hexR, d.springTop, 2 * d.hexR, p.plugT, '--p7')}
      ${box(-p.plateL / 2 + sh, -p.plateT, p.plateL / 2 - d.holeR, p.plateT, '--p6')}
      ${box(d.holeR + sh, -p.plateT, p.plateL / 2 - d.holeR, p.plateT, '--p6')}
      ${box(p.plateL / 2 + sh, -p.plateT, p.tab, p.plateT, '--p4')}
      ${both(d.bore, p.springR, d.springZ, d.springZ + d.spring, '--p1')}
      <polygon points="${X(0)},${Z(tip)} ${X(p.noseR)},${Z(lift)} ${X(p.noseR)},${Z(lift + d.guide)} ${X(-p.noseR)},${Z(lift + d.guide)} ${X(-p.noseR)},${Z(lift)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".3"/>
      ${box(-d.collarR, d.guide + lift, 2 * d.collarR, p.collarT, '--p5')}
      <path d="M${X(sh)} ${Z(-p.plateT - 4)} h24 m-4,-3 l4,3 l-4,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · +Y kept · plate load +X · nose drop is the click</text>
      <text x="8" y="200" font-size="9" fill="var(--ink)">${d.depth > 0 ? 'IN HOLE · ' + d.depth.toFixed(2) + ' mm engagement' : 'OUT — riding the plate'} · degrades slowly, unlike a flexure over a bump</text>`;
  }
  Atlas.run({
    title: 'Spring plunger into a hole', eyebrow: 'design-library / latches / plunger-detent-hole',
    blurb: 'A McMaster-style threaded plunger: body, spring, conical nose. The nose drops into a hole. That drop is a click that survives; a flexure crossing a bump is not.',
    meta: [['Row', 'L5-04'], ['Exemplar', 'indexing plunger / tent-pole button'], ['Degrades', 'slowly'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Plate load +X: the hole wall bears on the nose; the shank takes shear into the threaded body. This is an index detent, not a positive lock. Force unknown.',
      '<b>Stroke.</b> 0 is seated in the hole. The plate slides +X; after running clearance the conical nose cams upward (1:1 at defaults) and rides the plate. Return drops it back in.',
      '<b>Click.</b> The drop. Ranked with a ball-in-groove: metal-in-metal degrades slowly (seat brinells, edge rounds). A flexure crossing a bump polishes quiet first. Buy the plunger; print the hole plate — and if the click must last, put a metal eyelet in the hole.',
      '<b>Section.</b> −Y omitted so the stepped well, spring and nose read at rest. The plate has an open semicircular notch at the section plane, exposing the real round hole. The spring bears on the nose collar and removable end plug. Threads are crest rings, not a helix. The spring is a length envelope, not a rate.',
      '<b>Print.</b> Body on its section face; plate flat. Watch bore elephant-foot. Buy the plunger and the spring. A moulded plastic pin in a plastic hole will ovalise.',
      '<b>Colour.</b> Body --p3 Overture red PETG; tab --p4 Overture white PETG; nose --p5 Overture green PETG stand-in for steel; plate --p6 Overture black PETG; spring --p1 Anycubic grey PETG envelope; end plug --p7 Anycubic purple PETG.'
    ],
    public: {
      title: 'Spring plunger into a hole', eyebrow: 'Moraine Works / latches / spring plunger',
      blurb: 'A threaded plunger drops a sprung nose into a hole. That is a click that lasts; a plastic bump on a flexure is not.',
      meta: [['Detent', 'pin into a hole'], ['Click', 'nose drop'], ['Degrades', 'slowly'], ['Force', 'unmeasured']],
      how: [
        'Stroke 0 is seated. Sliding the plate cams the nose out of the hole; returning it drops the nose back in — that drop is the click.',
        'Engagement depth is on the readout. If a slider leaves less than about 1 mm of nose in the hole, it warns: that seat will not hold and will not click.',
        'The body is sectioned so the bore, spring and nose are visible. Threads are shown as crests.',
        'Buy the plunger. A moulded pin in a moulded hole eggs out; the click dies, then the index slips. A flexure crossing a bump goes quiet even sooner.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 seated; 1 nose out', min: 0, max: 1, step: .01, note: 'Slides the plate +X. The conical nose cams up, then rides the plate. Return drops it in.', affects: 'all' },
      { key: 'stick', label: 'Nose engagement at rest', min: .4, max: 4.5, step: .1, unit: ' mm', note: 'How far the nose sits in the hole. Below ~1 mm the seat is too shallow to click or hold.', affects: 'all' },
      { key: 'travel', label: 'Plate travel', min: 8, max: 22, step: 1, unit: ' mm', note: 'Must exceed engagement plus clearance or the nose never leaves the hole.', affects: 'all' },
      { key: 'clr', label: 'Bore / hole clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Per-face running fit. Floor 0.05 on the round nose.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 210',
    readouts: (p, d) => [
      ['Engagement depth', d.depth.toFixed(2) + ' mm in the hole now; ' + d.seated.toFixed(2) + ' mm at rest', d.shallow ? 'warn' : 'ok'],
      ['Seat too shallow', d.shallow ? 'UNDER 1 mm at rest — will not click, will not hold' : 'rest engagement ≥ 1 mm', d.shallow ? 'warn' : 'ok'],
      ['Click vs overlap', `nose drop (return) at s ${d.clickAt.toFixed(2)}; overlap lost at s ${d.overlapAt.toFixed(2)}`, d.neverOut ? 'warn' : 'ok'],
      ['Click now', p.s === 0 ? 'CLICK — nose seated in the hole' : d.depth > 0 ? 'camming out, still in the hole' : 'OUT — riding the plate', 'ok'],
      ['Why this click lasts', 'a nose falling into a seat degrades slowly; a flexure crossing a bump polishes quiet first', 'ok'],
      ['Plate travel vs seat', d.neverOut ? 'travel too short — nose never leaves' : (p.travel - p.noseR - d.c).toFixed(2) + ' mm of ride after cam-out', d.neverOut ? 'warn' : 'ok'],
      ['Spring length', d.spring.toFixed(2) + ' mm — rate unknown', d.spring <= 0 ? 'warn' : 'ok']
    ],
    works: { touch: [['plunger nose', 'keeper plate'], ['plunger nose', 'threaded plunger']], moves: ['slide tab', 'plunger nose', 'keeper plate'], stays: ['threaded plunger', 'removable spring'] },
    parts: [
      { n: 1, name: 'Threaded plunger body', tok: '--p3' },
      { n: 2, name: 'Slide tab', tok: '--p4' },
      { n: 3, name: 'Nose', tok: '--p5' },
      { n: 4, name: 'Keeper plate with hole', tok: '--p6' },
      { n: 5, name: 'Compression spring', tok: '--p1' },
      { n: 6, name: 'Spring end plug', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [4, 3, 8], span: 58, theta: -1.12, phi: 1.18 }
  });
})();
