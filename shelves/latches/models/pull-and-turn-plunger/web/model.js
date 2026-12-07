// L4-22 — pull-and-turn parked plunger; indexing-fixture coupon, not measured hardware.
// Choice: square bored cup + removable guide crown; deep Y slots, shallow X park slots.
// Load +X on the keeper: its −X hole wall bears on the pin; guide bores react into the mount.
// Pull +Z, turn 90°, then spring-seat −Z; no flexure approximation or spring force model.
// Click: L5-11 cam-drop into the park notch; confirms retraction, not keeper engagement.
// Defaults: clr .20/face (round floor .05); overlapAt .196, clickAt .95; parked margin 4 mm.
// Spring envelope compresses between the moving pin shoulder and the fixed crown underside.
// Knob/lug screws into the pin; thread relief shown, thread teeth and mounting screws omitted.
// Mould: M0, axial cores and open cross-slot shutoffs; side action N, PL at crown top/cup rim.
// Keep flash off the notch floor and guide lands (L7-02/03); draft needs production detailing.
// Only-file instruction wins over requested separate report; review is supplied in the reply.
(function () {
  const A = Atlas;
  const P = { s: 0, open: 0, clr: .20, bodyR: 7.5, wall: 2.4, bodyH: 30, slotD: 10,
    lipH: 3, capT: 2, parkD: 2, pinR: 3, stick: 7, lugT: 2.4, lugH: 2.4, lugW: 18,
    knobR: 6.5, knobH: 5, neckH: 13, springR: 4.5, shT: 1.6, jointR: 1.8, jointD: 3,
    plateT: 4, plateW: 24, plateGap: 3, pullEnd: .5, turnEnd: .85, seatEnd: .95 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const circle = r => A.poly(Array.from({ length: 64 }, (_, i) =>
    [r * Math.cos(i * Math.PI / 32), r * Math.sin(i * Math.PI / 32)]));
  function ring(ro, ri, h, z, square = false) {
    const shape = square ? A.poly([[-ro, -ro], [ro, -ro], [ro, ro], [-ro, ro]]) : circle(ro);
    if (ri > 0) shape.holes.push(circle(ri));
    return A.extrude(shape, h, z);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.bodyR - p.wall, collar = p.bodyH - p.slotD;
    const capZ = collar - p.capT, travel = p.slotD + c;
    const settle = clamp((p.s - p.turnEnd) / (p.seatEnd - p.turnEnd));
    const pull = travel * clamp(p.s / p.pullEnd) - (p.parkD + c) * settle;
    const rot = Math.PI / 2 * clamp((p.s - p.pullEnd) / (p.turnEnd - p.pullEnd));
    const zTip = -p.stick + pull, plateTop = -p.plateGap, plateBottom = plateTop - p.plateT;
    const overlapAt = p.pullEnd * (p.stick - p.plateGap) / travel, clickAt = p.seatEnd;
    const gap = zTip - plateTop, parkGap = -p.stick + p.slotD - p.parkD - plateTop;
    const springBottom = p.lipH + p.shT + pull, spring = capZ - springBottom;
    const engaged = Math.max(0, Math.min(collar + pull, plateTop) - Math.max(zTip, plateBottom));
    return { c, ri, collar, capZ, travel, pull, rot, zTip, plateTop, plateBottom, gap, parkGap,
      springBottom, spring, engaged, overlapAt, clickAt, parked: p.s >= clickAt,
      falseClick: clickAt < overlapAt || parkGap <= 0, slotFit: p.lugT + 2 * c,
      pinHole: p.pinR + c, zLug: collar + pull, shoulderR: ri - c };
  }
  function pieces(p, d) {
    const r = p.bodyR, q = d.ri, a = d.slotFit / 2, seat = p.bodyH - p.parkD;
    const crown = [ring(r, d.pinHole, p.capT, d.capZ, true)];
    // Two deep Y slots and two shallow X seats, all genuinely open at the top.
    for (const side of [-1, 1]) {
      const x = side < 0 ? -r : q;
      crown.push(A.cube(p.wall, 2 * r, seat - d.collar, x, -r, d.collar));
      for (const end of [-1, 1]) {
        const y = end < 0 ? -r : a;
        crown.push(A.cube(p.wall, r - a, p.parkD, x, y, seat));
        crown.push(A.cube(q - a, p.wall, p.slotD, side < 0 ? -q : a,
          end < 0 ? -r : q, d.collar));
      }
    }
    const spin = g => g.rotateZ(d.rot), ez = 2 * (p.bodyH + p.knobH), er = 2 * p.plateW;
    const knob = [ring(p.jointR, 0, p.jointD, d.collar - p.jointD),
      ring(p.pinR, 0, p.neckH, d.collar), ring(p.knobR, 0, p.knobH, d.collar + p.neckH),
      A.cube(p.lugT, p.lugW, p.lugH, -p.lugT / 2, -p.lugW / 2, d.collar)].map(spin);
    const pin = [ring(p.pinR, 0, d.collar - p.jointD + p.stick, -p.stick),
      ring(p.pinR, p.jointR + d.c, p.jointD, d.collar - p.jointD),
      ring(d.shoulderR, p.pinR, p.shT, p.lipH)].map(spin);
    return [
      { part: 1, tag: 'housing cup / guide bore', geos: [ring(r, d.pinHole, p.lipH, 0, true),
        ring(r, q, d.capZ - p.lipH, p.lipH, true)], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'knob, stem and park lug / unscrew first', geos: knob, at: [0, 0, d.pull],
        jump: true, explode: [[0, 0, ez], [er, 0, 0]] },
      { part: 3, tag: 'index pin and spring shoulder', geos: pin, at: [0, 0, d.pull], stage: 3,
        explode: [[0, 0, ez], [er, 0, 0]] },
      { part: 4, tag: 'keeper / through hole', geos: [ring(p.plateW / 2, d.pinHole,
        p.plateT, d.plateBottom, true)], at: [0, 0, -p.open], explode: [0, 0, -p.plateW] },
      { part: 5, tag: 'compression spring envelope', geos: [ring(p.springR, d.pinHole,
        d.spring, d.springBottom)], at: [0, 0, 0], stage: 2, explode: [[0, 0, ez], [0, -er, 0]] },
      { part: 6, tag: 'removable guide crown / cross slots', geos: crown, at: [0, 0, 0], stage: 1,
        explode: [[0, 0, ez], [-er, 0, 0]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3, X = x => 100 + x * k, Z = z => 182 - z * k;
    const box = (x, z, w, h, tok) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const label = d.parked ? 'PARKED' : d.engaged > 0 ? 'LIVE — engaged' : 'LIVE — held retracted';
    let section = '';
    for (const side of [-1, 1]) {
      const edge = (outer, inner) => side < 0 ? -outer : inner;
      section += box(edge(p.bodyR, d.pinHole), 0, p.bodyR - d.pinHole, p.lipH, '--p3');
      section += box(edge(p.bodyR, d.ri), p.lipH, p.wall, d.capZ - p.lipH, '--p3');
      section += box(edge(p.bodyR, d.pinHole), d.capZ, p.bodyR - d.pinHole, p.capT, '--p7');
      section += box(edge(p.bodyR, d.ri), d.collar, p.wall, p.slotD - p.parkD, '--p7');
      section += box(edge(p.plateW / 2, d.pinHole), d.plateBottom - p.open,
        p.plateW / 2 - d.pinHole, p.plateT, '--p6');
      section += box(edge(p.springR, d.pinHole), d.springBottom, p.springR - d.pinHole, d.spring, '--p1');
    }
    const lugSpan = p.lugT * Math.cos(d.rot) + p.lugW * Math.sin(d.rot);
    const planLug = [[-p.lugT / 2, -p.lugW / 2], [p.lugT / 2, -p.lugW / 2],
      [p.lugT / 2, p.lugW / 2], [-p.lugT / 2, p.lugW / 2]].map(([x, y]) =>
      `${258 + k * (x * Math.cos(d.rot) - y * Math.sin(d.rot))},${78 - k * (x * Math.sin(d.rot) + y * Math.cos(d.rot))}`).join(' ');
    svg.setAttribute('viewBox', '0 0 340 245');
    svg.innerHTML = `${section}
      ${box(-p.pinR, d.zTip, 2 * p.pinR, d.collar + p.stick, '--p5')}
      ${box(-d.shoulderR, p.lipH + d.pull, 2 * d.shoulderR, p.shT, '--p5')}
      ${box(-p.pinR, d.zLug, 2 * p.pinR, p.neckH, '--p4')}
      ${box(-p.knobR, d.zLug + p.neckH, 2 * p.knobR, p.knobH, '--p4')}
      ${box(-lugSpan / 2, d.zLug, lugSpan, p.lugH, '--p4')}
      <path d="M145 198 h32 m-5,-3 l5,3 -5,3" fill="none" stroke="var(--ink)"/>
      <g transform="translate(258 78)" fill="none" stroke="var(--p7)" stroke-width="${p.wall * k}">
        <rect x="${-k * (p.bodyR - p.wall / 2)}" y="${-k * (p.bodyR - p.wall / 2)}" width="${k * (2 * p.bodyR - p.wall)}" height="${k * (2 * p.bodyR - p.wall)}"/>
      </g>
      <path d="M258 ${78 - k * p.bodyR} v${2 * k * p.bodyR} M${258 - k * p.bodyR} 78 h${2 * k * p.bodyR}" stroke="var(--paper)" stroke-width="${k * d.slotFit}"/>
      <polygon points="${planLug}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".4"/>
      <g font-size="9" font-family="var(--f-mono)" fill="var(--ink)">
        <text x="8" y="14">XZ section · load +X</text><text x="202" y="24">Slot plan · knob omitted</text>
        <text x="212" y="120">Y: deep pull slots</text><text x="212" y="135">X: shallow park seats</text>
        <text x="8" y="230">${label} · turn ${(d.rot * 180 / Math.PI).toFixed(0)}° · gap ${(d.gap + p.open).toFixed(2)} mm</text>
      </g>`;
  }
  Atlas.run({
    title: 'Pull-and-turn plunger', eyebrow: 'design-library / latches / pull-and-turn-plunger',
    blurb: 'Pull the indexing pin clear, turn it a quarter turn, then let its lug settle into the transverse park slot. The spring holds it retracted until you lift and turn it back.',
    meta: [['Row', 'L4-22'], ['Exemplar', 'indexing fixture'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> The plate slides sideways (+X). Its hole wall bears on the pin, which transfers shear through the guide bores into the mounted housing.',
      '<b>Stroke.</b> 0–0.5 pulls upward; 0.5–0.85 turns 90°; 0.85–0.95 lets the spring seat the lug in the shallow cross slot. At 1 it is parked with visible clearance above the plate.',
      '<b>Assembly.</b> Drop the shouldered pin into the cup, slide the bought spring over it, fasten the guide crown, then screw on the knob/lug. Explode reverses that order; thread teeth and crown fasteners are omitted.',
      '<b>Click.</b> The lug drops onto the park-notch floor: L5-11 cam-drop. This click confirms a retracted park, not a locked keeper. LIVE means the spring can return the pin; PARKED means the notch holds it up.',
      '<b>Print and mould.</b> Cup base and crown underside on the bed, knob on its grip face, pin on its side, plate flat. Watch layer splitting at the lug roots; use a metal working pin and bought spring. Axial cores and open slot shutoffs avoid side action; parting lines at cup rim and crown top stay off seating floors.',
      '<b>Colour.</b> --p3 cup: Overture red PETG; --p4 knob/lug: Overture white PETG; --p5 pin: Overture green PETG; --p6 plate: Overture black PETG; --p1 spring envelope: Anycubic grey PETG; --p7 crown: Anycubic clear PETG.'
    ],
    public: {
      title: 'Pull-and-turn plunger', eyebrow: 'Moraine Works / latches / pull-and-turn plunger',
      blurb: 'Pull, turn, release into the park slot. The indexing pin stays retracted without a hand holding it.',
      meta: [['Mechanism', 'L4-22 parked plunger'], ['Lock', 'pin in hole'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Hold an indexing plate against sideways motion, then park its pin out of the way for adjustment.',
        '<b>Operation.</b> Pull upward, turn a quarter turn, and let the spring lower the lug into the shallow transverse slot. Lift and reverse the turn to restore spring return.',
        '<b>Feedback.</b> The park click confirms that the pin is held retracted. It does not confirm keeper engagement. The readout distinguishes an engaged live pin, a live pin held up by hand, and a parked pin.',
        '<b>Construction.</b> A bored cup, removable guide crown, shouldered pin, knob with lug, and bought compression spring. Print the cup and crown on their lower faces; check the lug roots for layer splitting. The working pin is metal.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Pull, turn 90°, then seat in the park slot.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 16, step: 1, unit: ' mm', note: 'Lowers the keeper for inspection; operating readouts use its working position.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Guide bores and slot walls; axial seats touch under spring preload.', affects: 'all' },
      { key: 'plateT', label: 'Keeper thickness', min: 2, max: 16, step: .5, unit: ' mm', note: 'Adds thickness below the fixed keeper top; engagement saturates at pin penetration.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 340 245',
    readouts: (p, d) => [
      ['Park state', d.parked ? 'PARKED — notch holds pin retracted' : d.engaged > 0 ? 'LIVE — engaged' : 'LIVE — held retracted, not parked', d.falseClick ? 'warn' : 'ok'],
      ['Click vs overlap', `overlap ends ${d.overlapAt.toFixed(3)}; park click ${d.clickAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Park click', d.falseClick ? 'FALSE CLICK — keeper not clear at park' : p.s === d.clickAt ? 'CLICK — lug seated' : d.parked ? 'Seated in park notch' : 'No park click yet', d.falseClick ? 'warn' : 'ok'],
      ['Keeper engagement', `${d.engaged.toFixed(2)} mm · tip gap ${d.gap.toFixed(2)} mm`, d.parked && d.engaged > 0 ? 'warn' : 'ok'],
      ['Park margin', `${d.parkGap.toFixed(2)} mm above keeper`, d.parkGap <= 0 ? 'warn' : 'ok'],
      ['Fits / spring space', `${d.c.toFixed(2)} mm/face · slot ${d.slotFit.toFixed(2)} · spring ${d.spring.toFixed(2)} mm`, d.spring <= 0 || d.slotFit >= 2 * d.ri ? 'warn' : 'ok'],
      ['Load / assembly', '+X shear · pin withdraws +Z; remove knob before crown', 'ok']
    ],
    works: { touch: [['index pin', 'keeper /'], ['index pin', 'housing cup'], ['index pin', 'removable guide']], moves: ['knob, stem', 'index pin'], stays: ['housing cup', 'removable guide', 'keeper /'] },
    parts: [
      { n: 1, name: 'Housing cup — lower guide bore', tok: '--p3', opacity: .55 },
      { n: 2, name: 'Pull knob, stem and park lug', tok: '--p4' },
      { n: 3, name: 'Index pin and spring shoulder', tok: '--p5' },
      { n: 4, name: 'Keeper plate — through hole', tok: '--p6' },
      { n: 5, name: 'Return spring — envelope', tok: '--p1' },
      { n: 6, name: 'Guide crown — deep pull and shallow park slots', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 14], span: 76, theta: -.8, phi: 1.1 }
  });
})();
