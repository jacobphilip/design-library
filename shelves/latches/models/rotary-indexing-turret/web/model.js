// L3-17 — TeeJet-class rotary indexing turret. Coupon; ⚠ internals unverified.
// Load: boom vibration tries to rotate the turret; a bought ball in a face-seat stops it.
// Click: ball dropping into the next seat. Ball, spring and seal are bought.
// Stroke turns one pitch: s=0 position 1 seated, s=1 position 2 seated. No flexure.
// overlapAt = new-seat capture; clickAt = 1 (ball down). Force unknown.
// +Y housing half, open roof, real ball barrel; seats are holes over a flange floor.
// M0 split carrier; PL through the axis; side action N. Not a product teardown.
(function () {
  const A = Atlas, PI = Math.PI, TAU = 2 * PI;
  const P = { s: 0, clr: 0.20, N: 4, axleR: 4, tR: 12, tH: 14, fR: 19, fT: 2.6, hT: 2.6,
    sR: 13.5, rSeat: 3.2, rB: 2.2, ro: 23.2, wall: 3.2, base: 3.2, stub: 5, stubW: 4.4,
    bWall: 2.4, plugT: 2.4, bH: 11, springR: 1.2, gap: 0.05, win: 0.48, sealT: 2.2, ex: 38 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const shell = (ro, ri, z, h, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  const ring = (ro, ri, h, z) => { const s = A.disc(ro); if (ri) s.holes.push(A.circ(ri)); return A.extrude(s, h, z); };
  const sphere = r => A.lathe(Array.from({ length: 17 }, (_, i) => {
    const a = PI * i / 16; return [r * Math.sin(a), -r * Math.cos(a)];
  }), 32);
  function derive(p) {
    const c = Math.max(0.05, p.clr), pitch = TAU / p.N, phi = pitch * clamp(p.s);
    const z0 = p.base + c, floorTop = z0 + p.tH + p.fT, holeTop = floorTop + p.hT;
    const ri = p.fR + c, cap = Math.max(0.2, p.rSeat - p.rB);
    const local = ((phi % pitch) + pitch) % pitch, dAng = Math.min(local, pitch - local);
    const offset = 2 * p.sR * Math.sin(dAng / 2);
    const t = offset >= cap ? 0 : 1 - offset / cap, drop = p.hT * t;
    const leave = 2 * Math.asin(Math.min(1, cap / (2 * p.sR))) / pitch;
    const overlapAt = 1 - leave, clickAt = 1, bRi = p.rB + c, bRo = bRi + p.bWall;
    const ballZ = holeTop + p.rB + p.gap - drop, off = p.hT - drop;
    const pos = p.s < 0.02 ? 'position 1 of ' + p.N + ' — seated'
      : p.s > 0.98 ? 'position 2 of ' + p.N + ' — seated'
      : 'indexing 1 → 2 of ' + p.N;
    return { c, phi, z0, floorTop, holeTop, ri, cap, offset, drop, off, ballZ, overlapAt, clickAt, leave,
      falseClick: clickAt < overlapAt, bRi, bRo, pos, plugZ: holeTop + p.bH - p.plugT,
      slen: holeTop + p.bH - p.plugT - (ballZ + p.rB), springZ: ballZ + p.rB,
      axleH: p.tH + p.fT + p.hT + 2, win0: PI / 2 - p.win, win1: PI / 2 + p.win,
      seatsHit: 2 * p.rSeat + 0.4 > 2 * p.sR * Math.sin(PI / p.N),
      barrelHit: p.sR + bRo > ri - 0.2 };
  }
  function pieces(p, d) {
    const bore = p.axleR + d.c, upper = A.disc(p.fR);
    upper.holes.push(A.circ(bore));
    for (let k = 0; k < p.N; k++) {
      const a = k * TAU / p.N;
      upper.holes.push(A.circ(p.rSeat, p.sR * Math.cos(a), p.sR * Math.sin(a)));
    }
    const spin = g => g.rotateZ(d.phi);
    const turret = [spin(ring(p.tR, bore, p.tH, d.z0)), spin(ring(p.fR, bore, p.fT, d.z0 + p.tH)),
      spin(A.extrude(upper, p.hT, d.z0 + p.tH + p.fT))];
    for (let k = 0; k < p.N; k++) {
      const a = k * TAU / p.N + PI / 2 + d.phi;
      turret.push(A.cyl(p.stubW / 2, p.stubW / 2, p.stub).rotateY(PI / 2).translate(p.tR, 0, d.z0 + 7).rotateZ(a));
    }
    const body = [
      shell(p.ro, p.axleR + d.c, 0, p.base),
      shell(p.ro, d.ri, p.base, d.holeTop - p.base, 0, d.win0),
      shell(p.ro, d.ri, p.base, d.holeTop - p.base, d.win1, PI),
      shell(d.bRo, d.bRi, d.holeTop, p.bH - p.plugT).translate(p.sR, 0, 0),
      A.cyl(p.axleR, p.axleR, d.axleH, 0, 0, p.base),
      A.cube(7, 8, 6, -3.5, p.ro - 2, d.z0 + 6)];
    return [
      { part: 1, tag: 'sectioned nozzle-body housing / bore and ball barrel', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'indexing turret / seats and nozzles', geos: turret, at: [0, 0, 0], explode: [[0, 0, p.ex], [p.ex, 0, 0]], stage: 1 },
      { part: 3, tag: 'bought index ball', geos: [sphere(p.rB)], at: [p.sR, 0, d.ballZ],
        explode: [[0, 0, p.ex * 0.6], [p.ex * 0.7, 0, 0]], jump: true, stage: 2 },
      { part: 4, tag: 'bought face seal', geos: [A.tube(p.tR + 1.1, p.tR + 0.35, p.sealT, 0, 0, d.z0 + 0.8)],
        at: [0, 0, 0], explode: [[0, 0, -p.ex * 0.45], [p.ex * 0.45, 0, 0]], stage: 1 },
      { part: 5, tag: 'bought compression spring envelope', geos: [A.cyl(p.springR, p.springR, Math.max(0.6, d.slen), p.sR, 0, d.springZ)],
        at: [0, 0, 0], explode: [0, 0, p.ex * 0.75], stage: 2 },
      { part: 6, tag: 'barrel end plug', geos: [A.cyl(d.bRo, d.bRo, p.plugT, p.sR, 0, d.plugZ)],
        at: [0, 0, 0], explode: [0, 0, p.ex], jump: true }];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 150 + x * k, Y = y => 132 - y * k;
    const circ = (r, tok, x = 0, y = 0) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${r * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    let n = '';
    for (let i = 0; i < p.N; i++) {
      const a = i * TAU / p.N + d.phi, b = a + PI / 2;
      n += circ(p.rSeat, '--stage', p.sR * Math.cos(a), p.sR * Math.sin(a));
      n += circ(p.stubW / 2, '--p4', (p.tR + p.stub / 2) * Math.cos(b), (p.tR + p.stub / 2) * Math.sin(b));
    }
    svg.setAttribute('viewBox', '0 0 300 270');
    svg.innerHTML = circ(p.ro, '--p3') + circ(d.ri, '--stage') + circ(p.fR, '--p4') + circ(p.tR, '--p4') + n +
      circ(p.rB, '--p5', p.sR, 0) +
      '<text x="8" y="16" font-size="10" fill="var(--ink)">PLAN · ball at +X · turret turns one pitch</text>' +
      `<text x="8" y="258" font-size="9" fill="var(--ink)">${d.pos} · off-seat ${d.off.toFixed(2)} mm · internals unverified</text>`;
  }
  Atlas.run({
    title: 'Rotary indexing turret', eyebrow: 'design-library / latches / rotary-indexing-turret',
    blurb: 'A turret carrying several nozzles, indexed by a bought ball dropping into seats on a face. Stroke turns one position. Internals are unverified.',
    meta: [['Row', 'L3-17'], ['Exemplar', 'TeeJet-class nozzle body'], ['Force', 'unknown'], ['Internals', 'unverified']],
    how: [
      '<b>What holds.</b> Boom vibration tries to rotate the turret. A bought ball, sprung into a seat on the turret flange, stops that rotation. Holding force is unknown. Internals of a real nozzle body are unverified — this is a coupon.',
      '<b>Stroke.</b> s=0 is position 1, seated. Stroke turns one pitch; s=1 is position 2, seated. Mid-stroke the ball rides the flange and the readout reports how far it is off the seat.',
      '<b>Click.</b> The ball dropping into the next seat. overlapAt is capture of that seat; clickAt is 1, fully down. The ball, spring and seal are bought.',
      '<b>Section.</b> The +Y housing half is omitted so the barrel, ball and seats read at rest. The barrel is a real tube; the seats are holes in the upper flange over a floor. Open roof is a teaching cut, not a tooling claim.',
      '<b>Print.</b> Housing on its section face; turret flange down. Watch elephant foot in the seats. Buy the ball, spring and seal. A moulded carrier is M0 split on the axis; side action N.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; turret --p4 Overture white PETG; ball --p5 Overture green PETG stand-in (use steel); seal --p6 Overture black PETG; spring --p1 Anycubic grey PETG envelope; plug --p7 Anycubic purple PETG.'
    ],
    public: {
      title: 'Rotary indexing turret', eyebrow: 'Moraine Works / latches / rotary indexing turret',
      blurb: 'A turret of nozzles, indexed by a spring-loaded ball dropping into a seat. One stroke is one position.',
      meta: [['Mechanism', 'ball into a face seat'], ['Internals', 'unverified'], ['Force', 'unmeasured']],
      how: [
        '<b>Index.</b> Turning the turret one pitch walks a bought ball out of one seat and into the next. The readout names the position and how far the ball is off the seat.',
        '<b>Click.</b> The ball dropping in. Capture of the new seat precedes the landing, so this detent does not click early.',
        '<b>Bought parts.</b> Ball, spring and seal are purchased. Housing and turret are the moulded carrier. Real nozzle-body internals are unverified.',
        '<b>See inside.</b> The housing is sectioned and the roof is open so the barrel and the seats are visible at rest.',
        '<b>Making it.</b> A production carrier splits on the axis. Keep flash off the ball track. Force is unmeasured.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — index one position', min: 0, max: 1, step: 0.01, note: 'Turns the turret one pitch. Watch the ball leave its seat and drop into the next.', affects: 'all' },
      { key: 'N', label: 'Positions', min: 3, max: 6, step: 1, note: 'Nozzle / seat count. More seats narrow the land between them.', affects: 'all' },
      { key: 'clr', label: 'Running clearance', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Bore, barrel and axle fits. Ball-to-seat contact keeps a 0.05 mm display gap.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 270',
    readouts: (p, d) => [
      ['Position', d.pos, 'ok'],
      ['Ball off-seat', d.off < 0.05 ? '0 mm — in the seat' : d.off.toFixed(2) + ' mm off the seat', 'ok'],
      ['Click vs overlap', 'new seat from ' + d.overlapAt.toFixed(2) + '; click at ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Detent', d.falseClick ? 'FALSE CLICK' : (p.s > 0.98 ? 'CLICK — ball in the next seat' : (d.drop > 0 ? 'dropping in' : 'riding the flange')), d.falseClick ? 'warn' : 'ok'],
      ['Internals', 'unverified — coupon, not a teardown', 'ok'],
      ['Seats', d.seatsHit ? 'seats overlap at this N' : p.N + ' holes on the flange', d.seatsHit ? 'warn' : 'ok'],
      ['Barrel vs wall', d.barrelHit ? 'barrel hits the housing bore' : 'clear', d.barrelHit ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['index ball', 'indexing turret'], ['index ball', 'sectioned nozzle']], moves: ['indexing turret'], stays: ['sectioned nozzle', 'barrel end plug', 'face seal'] },
    parts: [
      { n: 1, name: 'Nozzle-body housing, sectioned', tok: '--p3' },
      { n: 2, name: 'Indexing turret', tok: '--p4' },
      { n: 3, name: 'Index ball — bought', tok: '--p5' },
      { n: 4, name: 'Face seal — bought', tok: '--p6' },
      { n: 5, name: 'Compression spring — bought', tok: '--p1' },
      { n: 6, name: 'Barrel end plug', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [4, 2, 16], span: 72, theta: -1.05, phi: 0.95 }
  });
})();
