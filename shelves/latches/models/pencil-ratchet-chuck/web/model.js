// L1-08 — Pentel P205 ratchet chuck. Coupon in a 16 mm-radius tube; a real P205 is ~Ø8 mm, chuck Ø3.
// The CHUCK moves, the RING is captive. Button −Z pushes lead tube + chuck (spine + split jaws) toward
// the tip. The brass chuck ring sits in a pocket bored in the nose block with `ringPlay` of axial slack;
// the spring wedges the jaws' taper into it, so at rest the ring is dragged against the pocket's REAR
// stop and the jaws are squeezed shut on the lead. Press: chuck + ring + gripped lead go −Z together
// (the lead advances) until the ring bottoms on the pocket's FRONT stop — CLICK 1, the clutch stroke.
// The taper then slides on through the ring and the jaws open by as much as the ring lets them;
// the rubber retainer in the nose holds the lead. Release: spring pulls the chuck back, jaws reclose,
// the ring is dragged home to the rear stop — CLICK 2, the ring reseating. Force unknown.
// Load +Z on the lead: jaw taper → ring → rear stop of the pocket → barrel. The ring is the keeper.
// Jaws dilate radially as a stand-in for collet flex; a real chuck is a turned 3-jaw brass collet.
// Section: every piece is a closed +Y half (extruded arcSector / capped loft, never an open lathe).
// clr .20 per face, round floor .05. Mould: buy the chuck and ring; barrel 2-plate, side action N.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, ro: 16, wall: 2.6, leadR: 1.5, leadOut: 8, lipH: 1.5, retZ: 1.5, retH: 4, retRo: 4,
    noseH: 10, ringZ: 18, ringH: 4, ringPlay: 3, jawT: 2.2, jawA: 1.3, jawOpen: 1.6, headL: 2, openRun: 2.4,
    spineZ: 38, spineH: 4, tubeRi: 3, tubeWall: 2.2, bushZ: 56, barTop: 60, capZ: 69, capH: 4, capR: 9,
    wireR: .8, turns: 4 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const shell = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);           // +Y half tube, closed
  const sec = (ro, ri, a0, a1, n = 24) => {                                                // annular sector polygon, CCW
    const o = [], q = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([ro * Math.cos(a), ro * Math.sin(a)]); q.unshift([ri * Math.cos(a), ri * Math.sin(a)]); }
    return o.concat(q);
  };
  const frustum = (ri, ro0, z0, ro1, z1, a0, a1) => A.loft(sec(ro0, ri, a0, a1), z0, sec(ro1, ri, a0, a1), z1, true, true);
  const half = r => A.poly(Array.from({ length: 25 }, (_, i) => [r * Math.cos(i * PI / 24), r * Math.sin(i * PI / 24)]));
  function helixHalf(rc, wr, z0, h, turns) {                                              // sectioned coil: the +Y half of each turn
    const out = [], n = 10, pitch = h / turns;
    for (let t = 0; t < turns; t++) for (let i = 0; i < n; i++) {
      const pt = k => [rc * Math.cos(PI * k / n), rc * Math.sin(PI * k / n), z0 + pitch * (t + k / (2 * n))];
      const a = pt(i), b = pt(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
      out.push(A.cyl(wr, wr, len + wr, 0, 0, -wr / 2, 10).rotateY(Math.acos(dz / len)).rotateZ(Math.atan2(dy, dx)).translate(a[0], a[1], a[2]));
    }
    return out;
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.ro - p.wall;
    const jawIn0 = p.leadR + c, jawOut0 = jawIn0 + p.jawT, ringRi = jawOut0 + p.jawOpen + c;   // ring bore clears a fully open jaw
    const headR0 = ringRi + .4, coneH = headR0 - jawOut0, stopR = headR0 + p.jawOpen + c;    // 45° taper; nose bore clears the open head
    const ringRo = stopR + 1.2, pocketR = ringRo + c, stopZ = p.ringZ - p.ringPlay - c, seatZ = p.ringZ + p.ringH + c;
    const travel = p.ringPlay + p.jawOpen + p.openRun, btn = travel * p.s;
    const ringDisp = Math.min(btn, p.ringPlay), d2 = Math.max(0, btn - p.ringPlay), open = Math.min(d2, p.jawOpen);
    const zc1 = p.ringZ + p.jawOpen, zc0 = zc1 - coneH, zTip = zc0 - p.headL;               // chuck frame: cone top, cone bottom, jaw tip
    const tubeRo = p.tubeRi + p.tubeWall, coilR = (pocketR + ri) / 2, spineRo = ri - c - .2;      // spring on the seat annulus; spine flange guided by the bore
    const springLen = p.spineZ - btn - seatZ - 2 * c, solid = 2 * p.wireR * p.turns;
    const s1 = +(p.ringPlay / travel).toFixed(2), tipClear = zTip - btn - (p.retZ + p.retH + .5);   // open head must stay above the retainer pocket
    return { c, ri, jawIn0, jawOut0, jawIn: jawIn0 + open, jawOut: jawOut0 + open, headR: headR0 + open, ringRi, ringRo, pocketR,
      stopR, stopZ, seatZ, travel, btn, ringDisp, d2, open, zc0, zc1, zTip, tubeRo, coilR, spineRo, springLen, solid, tipClear,
      grip: c + open, clickAt: s1, clickClutch: s1, clickRing: 0, overlapAt: s1, falseClick: false,
      leadTop: p.spineZ + p.spineH + 8, lipRi: p.leadR + c + .6, noseR0: stopR + p.wall,
      warnSpring: springLen < solid, warnTip: tipClear < c };
  }
  function barrel(p, d) {
    const rOut = z => z >= p.noseH ? p.ro : d.noseR0 + (p.ro - d.noseR0) * z / p.noseH;
    const cone = (ri, z0, z1) => [frustum(ri, rOut(z0), z0, rOut(z1), z1, 0, PI / 2), frustum(ri, rOut(z0), z0, rOut(z1), z1, PI / 2, PI)];
    const retTop = p.retZ + p.retH + .5;
    return [...cone(d.lipRi, 0, p.lipH), ...cone(p.retRo + d.c, p.lipH, retTop), ...cone(d.stopR, retTop, p.noseH),   // nose: lip, retainer pocket, head bore
      shell(p.ro, d.stopR, d.stopZ - p.noseH, p.noseH),                 // head bore up to the ring's FRONT stop
      shell(p.ro, d.pocketR, d.seatZ - d.stopZ, d.stopZ),               // ring pocket — the ring's void, stops at both ends
      shell(p.ro, d.ri, p.bushZ - d.seatZ, d.seatZ),                    // barrel tube above the spring seat
      shell(p.ro, d.tubeRo + d.c, p.barTop - p.bushZ, p.bushZ)];        // top bushing — guides the lead tube
  }
  function pieces(p, d) {
    const jaw = (a0, a1) => [A.extrude(A.arcSector(d.jawOut, d.jawIn, a0, a1), p.spineZ - d.zc1 + .2, d.zc1),
      frustum(d.jawIn, d.headR, d.zc0, d.jawOut, d.zc1, a0, a1),                                     // the taper the ring squeezes
      A.extrude(A.arcSector(d.headR, d.jawIn, a0, a1), p.headL, d.zTip)];
    const chuck = [shell(d.spineRo, d.jawIn0, p.spineH, p.spineZ), ...jaw(0, p.jawA), ...jaw(PI - p.jawA, PI)];
    const tubeZ0 = p.spineZ + p.spineH + d.c;
    const button = [shell(d.tubeRo, p.tubeRi, p.capZ - tubeZ0, tubeZ0), shell(p.capR, p.tubeRi, p.capH, p.capZ)];
    const spring = helixHalf(d.coilR, p.wireR, d.seatZ + d.c + p.wireR, Math.max(d.solid, d.springLen) - 2 * p.wireR, p.turns);
    return [
      { part: 1, tag: 'sectioned barrel / nose block, ring pocket, bushing', geos: barrel(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'push button / lead tube', geos: button, at: [0, 0, -d.btn], explode: [0, 0, 26] },
      { part: 3, tag: 'split chuck / spine, two jaws with taper', geos: chuck, at: [0, 0, -d.btn], explode: [[0, -24, 0], [0, 0, 14]], stage: 1 },
      { part: 4, tag: 'chuck ring / captive in the pocket', geos: [shell(d.ringRo, d.ringRi, p.ringH, p.ringZ)],
        at: [0, 0, -d.ringDisp], explode: [[0, -24, 0], [0, 0, -10]], stage: 2 },
      { part: 5, tag: 'chuck spring', geos: spring, at: [0, 0, 0], explode: [[0, -24, 0], [0, 0, -6]], stage: 1 },
      { part: 6, tag: 'lead', geos: [A.extrude(half(p.leadR), d.leadTop + p.leadOut, -p.leadOut)], at: [0, 0, -d.ringDisp],
        explode: [0, -44, 0], stage: 2 },
      { part: 7, tag: 'rubber lead retainer', geos: [shell(p.retRo, p.leadR + d.c, p.retH, p.retZ)], at: [0, 0, 0],
        explode: [[0, -24, 0], [0, 0, -22]], stage: 2 }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 150 + x * k, Z = z => 203 - z * k, b = d.btn, r = d.ringDisp;
    const box = (x, z, w, h, t) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${t})"/>`;
    const both = (a, b2, z0, z1, t) => box(a, z0, b2 - a, z1 - z0, t) + box(-b2, z0, b2 - a, z1 - z0, t);
    const pg = (pts, t) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${t})"/>`;
    const jawPoly = sg => pg([[sg * d.jawIn, d.zTip - b], [sg * d.headR, d.zTip - b], [sg * d.headR, d.zc0 - b], [sg * d.jawOut, d.zc1 - b],
      [sg * d.jawOut, p.spineZ - b], [sg * d.jawIn, p.spineZ - b]], '--p5');
    svg.setAttribute('viewBox', '0 0 300 250');
    const bar = sg => pg([[d.lipRi, 0], [d.noseR0, 0], [p.ro, p.noseH], [p.ro, p.barTop], [d.tubeRo + d.c, p.barTop], [d.tubeRo + d.c, p.bushZ],
      [d.ri, p.bushZ], [d.ri, d.seatZ], [d.pocketR, d.seatZ], [d.pocketR, d.stopZ], [d.stopR, d.stopZ], [d.stopR, p.retZ + p.retH + .5],
      [p.retRo + d.c, p.retZ + p.retH + .5], [p.retRo + d.c, p.lipH], [d.lipRi, p.lipH]].map(([x, z]) => [sg * x, z]), '--p3');
    svg.innerHTML = `${bar(1)}${bar(-1)}${both(p.leadR + d.c, p.retRo, p.retZ, p.retZ + p.retH, '--p2')}
      ${box(-p.leadR, -p.leadOut - r, 2 * p.leadR, d.leadTop + p.leadOut, '--p7')}${jawPoly(1)}${jawPoly(-1)}
      ${both(d.jawIn0, d.spineRo, p.spineZ - b, p.spineZ + p.spineH - b, '--p5')}${both(d.ringRi, d.ringRo, p.ringZ - r, p.ringZ + p.ringH - r, '--p6')}
      ${both(d.coilR - p.wireR, d.coilR + p.wireR, d.seatZ + d.c, d.seatZ + d.c + Math.max(d.solid, d.springLen), '--p1')}
      ${both(p.tubeRi, d.tubeRo, p.spineZ + p.spineH - b, p.capZ - b, '--p4')}${both(p.tubeRi, p.capR, p.capZ - b, p.capZ + p.capH - b, '--p4')}
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section · +Y kept · button −Z drives the chuck through a captive ring</text>
      <text x="8" y="240" font-size="9" fill="var(--ink)">${d.open > 0 ? 'RELEASED — jaws open ' + d.open.toFixed(1) + ' mm, retainer holds the lead' : b > 0 ? 'CLUTCH STROKE — ring riding forward with the chuck' : 'HELD — ring home, jaws squeezed on the lead'} · lead +${r.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Pencil ratchet chuck', eyebrow: 'design-library / latches / pencil-ratchet-chuck',
    blurb: 'The button drives a split chuck through a captive brass ring. First the ring rides forward with the chuck and the lead advances; the ring bottoms (click 1), the taper slides on through and the jaws open. Let go and the spring drags the ring home (click 2).',
    meta: [['Row', 'L1-08'], ['Exemplar', 'Pentel P205'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Writing recession is +Z on the lead. The jaws grip it; their outside taper is wedged in the chuck ring by the spring, and the ring sits against the rear stop of its pocket in the nose block. Load path: jaw taper → ring → pocket rear stop → barrel. Force unknown. The ring is the keeper, the split chuck is the catch.',
      '<b>Stroke.</b> 0 is gripped. The button, lead tube, spine and jaws are one moving assembly. Phase 1: chuck, ring and gripped lead move together by the ring play — this is the lead advance. Phase 2: the ring is stopped on the pocket front face, the 45° taper slides through it and the jaws dilate by as much as the ring bore allows. The lead is now held only by the rubber retainer.',
      '<b>Clicks.</b> Two, stacked. CLICK 1 is the clutch stroke ending — the ring bottoming on the nose stop. CLICK 2 is the ring reseating against the rear stop as the spring hauls the chuck home on release. The readouts name which one is near. Timing is geometric, not an impact sim.',
      '<b>Ratchet.</b> The advance per click equals the ring play. The slider has no memory, so on the way back the coupon lead retracts with the chuck; in the real pencil the retainer keeps it where the chuck left it.',
      '<b>Section.</b> Every piece is a closed +Y half so the probe stays exact — no open lathes. The nose block is the housing that matters: retainer pocket, head bore and ring pocket are real bores with real stops. The spring is drawn as a sectioned coil.',
      '<b>Print.</b> Barrel on its section face; jaws on their broad face, taper up. Buy a real chuck and ring if it has to grip lead — a moulded plastic jaw polishes and lets go. Barrel --p3 Overture red PETG; button --p4 Overture white PETG; chuck --p5 Overture green PETG; ring --p6 bought brass; lead --p7; spring --p1 Anycubic grey PETG stand-in; retainer --p2 bought rubber.'
    ],
    public: {
      title: 'Pencil ratchet chuck', eyebrow: 'Moraine Works / latches / pencil ratchet chuck',
      blurb: 'Press the button and a split chuck slides through a captive ring. The ring rides along until it stops, then the jaws open; a rubber retainer keeps the lead from sliding back.',
      meta: [['Mechanism', 'split chuck through a captive ring'], ['Clicks', 'ring bottoming, then ring reseating'], ['Force', 'unmeasured']],
      how: [
        'Stroke 0 is gripped: a spring wedges the jaws\' taper into the ring, and the ring sits against the back of its pocket. The button pushes the chuck; the ring and the lead go with it — that is the advance — until the ring hits the front of the pocket.',
        'From there the taper slides on through the ring and the jaws spring open. The lead stays put because a rubber retainer in the nose holds it, not because of friction in the jaws.',
        'Two clicks stack, and the readouts name them: the ring bottoming on the press, the ring reseating on release.',
        'The barrel is cut in half so the nose block reads: a pocket for the ring with a stop at each end, a bore for the open jaws, a pocket for the retainer. The coupon is a 16 mm-radius tube; a real pencil chuck is turned brass in a much smaller barrel.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 gripped; 1 jaws open', min: 0, max: 1, step: .01, note: 'Ring rides forward with the chuck, bottoms (click 1), then the taper slides through and the jaws open.', affects: 'all' },
      { key: 'ringPlay', label: 'Ring play = advance per click', min: 1, max: 5, step: .5, unit: ' mm', note: 'Axial slack of the ring in its pocket. The lead advances this far before the jaws let go.', affects: 'all' },
      { key: 'jawOpen', label: 'Jaw opening at full stroke', min: .6, max: 2.2, step: .2, unit: ' mm', note: 'Radial stand-in for collet flex. Sets the ring bore and the taper height.', affects: 'all' },
      { key: 'clr', label: 'Running clearance', min: .05, max: .35, step: .05, unit: ' mm', note: 'Per-face fit: jaw-to-lead, taper-to-ring, ring-to-pocket, tube-to-bushing.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 250',
    readouts: (p, d) => [
      ['Two clicks stacked', `1 CLUTCH — ring bottoms at s ${d.clickClutch.toFixed(2)}; 2 RING reseating at s 0.00 on return`, 'ok'],
      ['Which click now', Math.abs(p.s - d.clickClutch) < .02 ? 'CLICK 1 — ring bottoming on the nose stop' : p.s === 0 ? 'seated — CLICK 2 was the ring reseating' : d.open > 0 ? 'past click 1 — jaws opening' : 'clutch stroke — ring riding forward', 'ok'],
      ['Click vs overlap', `click 1 at ${d.clickClutch.toFixed(2)} · grip lost at ${d.overlapAt.toFixed(2)} · ring reseats at 0.00`, 'ok'],
      ['Jaw / lead', d.open > 0 ? 'open, clearance ' + d.grip.toFixed(2) + ' mm' : 'gripping (drawn at ' + d.c.toFixed(2) + ' mm running clearance)', 'ok'],
      ['Lead advance', d.ringDisp.toFixed(2) + ' mm carried by the chuck; held there by the retainer — slider has no memory', 'ok'],
      ['Ring', d.btn <= 0 ? 'against the rear stop' : d.ringDisp < p.ringPlay ? 'riding forward, ' + (p.ringPlay - d.ringDisp).toFixed(1) + ' mm to the front stop' : 'against the front stop — taper ' + d.d2.toFixed(1) + ' mm through', 'ok'],
      ['Spring', d.springLen.toFixed(1) + ' mm of ' + d.solid.toFixed(1) + ' solid — rate unknown', d.warnSpring ? 'warn' : 'ok'],
      ['Jaw tip / retainer', d.tipClear.toFixed(1) + ' mm clear at this stroke', d.warnTip ? 'warn' : 'ok']
    ],
    works: { touch: [['split chuck','chuck ring'],['chuck ring','sectioned barrel'],['lead','split chuck']], moves: ['push button','split chuck','chuck ring','lead'], stays: ['sectioned barrel','rubber'] },
    parts: [
      { n: 1, name: 'Sectioned barrel — nose block with ring pocket', tok: '--p3' },
      { n: 2, name: 'Push button and lead tube', tok: '--p4' },
      { n: 3, name: 'Split chuck — spine and jaws (catch)', tok: '--p5' },
      { n: 4, name: 'Chuck ring (keeper) — bought brass', tok: '--p6' },
      { n: 5, name: 'Chuck spring — bought', tok: '--p1' },
      { n: 6, name: 'Lead', tok: '--p7' },
      { n: 7, name: 'Rubber lead retainer — bought', tok: '--p2' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 4, 33], span: 78, theta: -1.25, phi: 1.32 }
  });
})();
