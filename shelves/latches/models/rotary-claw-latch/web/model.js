// L3-16 — automotive rotary claw latch (fork bolt + pawl); Codex R3-10 vocabulary, inert coupon of a bought steel load path.
// Load: door pull is +Y on the striker → leading tine → claw about its pin → primary seat's SQUARE flank → pawl nose → pawl pin → shell.
// Click: L5-08 pawl over a seat, TWICE — the nose dropping into the secondary seat, then the primary. Two-stage capture is the row.
// No flexure: claw and pawl are rigid on real pins. The pawl angle is SOLVED as the nose riding the claw's profile with clr per face,
// so the drops and the ramp-outs come from the geometry, not a script. The claw angle follows the striker on the radial slot.
// Stroke −1→0 CLOSES: striker in, claw turns CW, pawl drops twice. 0→1 RELEASES: pawl lifted 0→.3, claw springs open .3→.8, striker clear by 1.
// Defaults: clickAt −.38 (secondary), primary at 0; overlapAt −.55 (leading tine past the striker centre). clr .20 per face.
// Choices: front cover sectioned off; claw return spring omitted (its work is the stroke); pawl spring is a cylinder whose length tracks the lift.
// Moulding: shells only — claw, pawl, pins, springs are bought steel. Shell PL in the plate plane; fish-mouth and lever window open-shut, side action N.
(function () {
  const A = Atlas, D2R = Math.PI / 180;
  const P = { s: 0, clr: .2, R: 18, Ri: 11.5, lobe0: 58, lobe1: 262, T: 6, sx: 6.5, sr: 2.5, throat: 7.4, sec: 22, nd: 3, nw: 3, ramp: 60, relief: .5,
    aw: 8, La: 14, ab: 4, tailW: 4, pinR: 2, base: 2, wallT: 2, wallH: 12, gap: 2, springR: 1.6, springL: 8, springY: 7, out: 3, bar: 14 };
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const seatRamp = (p, d) => { const k = 1 / Math.tan(p.ramp * D2R), b = p.R - p.nd, x0 = -(d.h + p.relief), qa = k * k + 1, qb = 2 * (b - x0 * k), qc = x0 * x0 + b * b - p.R * p.R;
    const t = (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa); return { k, b, x0, t }; };
  // claw outline, claw frame: full radius R over the tines and the pawl lobe, a heel at Ri elsewhere; radial fork slot at 90°;
  // two sawtooth seats on the lobe (square flank on the CW side, ramp on the CCW side)
  function clawPts(p, d) {
    const loc = (phi, pts) => pts.map(([x, y]) => [x * Math.sin(phi) + y * Math.cos(phi), -x * Math.cos(phi) + y * Math.sin(phi)]);
    const yR = h => Math.sqrt(p.R * p.R - h * h), w = d.w, sl = [[w, yR(w)], [w, p.throat]];
    for (let i = 1; i < 8; i++) { const a = -i * Math.PI / 8; sl.push([w * Math.cos(a), p.throat + w * Math.sin(a)]); }
    sl.push([-w, p.throat], [-w, yR(w)]);
    const { k, b, x0, t } = seatRamp(p, d), seat = [[d.h, yR(d.h)], [d.h, b], [x0, b], [x0 - t * k, b + t]];
    const unwrap = (a, ref) => a - 2 * Math.PI * Math.round((a - ref) / (2 * Math.PI)), ang = q => Math.atan2(q[1], q[0]);
    const F = [[Math.PI / 2, sl], [d.phiS, seat], [d.phiP, seat]].sort((u, v) => u[0] - v[0])
      .map(([phi, pts]) => { const g = loc(phi, pts); return { g, ae: unwrap(ang(g[0]), phi), ax: unwrap(ang(g[g.length - 1]), phi) }; });
    const out = [], rOf = a => { const m = ((a / D2R) % 360 + 360) % 360; return m >= p.lobe0 && m <= p.lobe1 ? p.R : p.Ri; }, pt = (r, a) => out.push([r * Math.cos(a), r * Math.sin(a)]);
    F.forEach((f, i) => { const from = i ? F[i - 1].ax : F[F.length - 1].ax - 2 * Math.PI, n = Math.max(1, Math.ceil((f.ae - from) / (4 * D2R)));
      for (let j = 1; j < n; j++) { const a = from + (f.ae - from) * j / n, b = from + (f.ae - from) * (j - 1) / n;
        for (const lb of [p.lobe0, p.lobe1]) { const ab = lb * D2R + 2 * Math.PI * Math.round((a - lb * D2R) / (2 * Math.PI)); if (ab > b && ab < a) { pt(rOf(ab - 1e-4), ab); pt(rOf(ab + 1e-4), ab); } }
        pt(rOf(a), a); } out.push(...f.g); });
    return out;
  }
  // pawl outline, origin at its pin: arm up to a hook nose (flat face on the holding flank, angled face parallel to the ramp), tail out to the lever
  function pawlPts(p, d) {
    const k = 1 / Math.tan(p.ramp * D2R), a = p.aw / 2, top = p.La + p.nw / 2, tw = p.tailW / 2;
    return [[-a, -p.ab], [a, -p.ab], [a, p.La - p.nw / 2 - (d.dx - a) * k], [d.dx, p.La - p.nw / 2], [d.dx, top], [-a, top],
      [-a, tw], [-a - d.tail, tw], [-a - d.tail, -tw], [-a, -tw]];
  }
  const inside = (q, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > q[1]) !== (yj > q[1]) && q[0] < (xj - xi) * (q[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const segD = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
  const edgeD = (q, poly) => { let m = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) m = Math.min(m, segD(q, poly[j], poly[i])); return m; };
  const clash = (qs, poly, c) => qs.some(q => inside(q, poly) || edgeD(q, poly) < c);
  const samples = poly => { const out = []; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[j], b = poly[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7);
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; };
  const pawlAt = (p, d, psi) => pawlPts(p, d).map(([x, y]) => { const r = rot(x, y, psi); return [r[0] + d.Qx, r[1] + d.Qy]; });
  const clawAt = (p, d, th) => clawPts(p, d).map(([x, y]) => rot(x, y, -th));
  function solvePsi(p, d, th) {                          // smallest pawl lift at which the nose clears the claw by clr — the spring holds it there
    const claw = clawAt(p, d, th), cS = samples(claw).filter(q => q[0] < -(p.R - p.nd - 4) && Math.abs(q[1]) < 12);
    const ok = psi => { const pw = pawlAt(p, d, psi), pS = samples(pw).filter(q => Math.hypot(q[0], q[1]) < p.R + 6); return !clash(pS, claw, d.c) && !clash(cS, pw, d.c); };
    if (ok(0)) return 0;
    let lo = 0, hi = .6; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    return hi;
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), w = p.sr + c, h = p.nw / 2 + c, dx = p.nd + c + p.aw / 2;
    const yR = Math.sqrt(p.R * p.R - p.sx * p.sx), yF = Math.sqrt(p.throat * p.throat - p.sx * p.sx);
    const thO = Math.atan2(p.sx, yR), thL = Math.atan2(p.sx, yF), thS = thL - p.sec * D2R;
    const d = { c, w, h, dx, yR, yF, thO, thL, thS, phiS: Math.PI + thS, phiP: Math.PI + thL, Qx: -(p.R - p.nd + c) - dx, Qy: -p.La };
    d.wallIn = d.Qx - p.aw / 2 - p.springL; d.X0 = d.wallIn - p.wallT; d.tail = p.aw / 2 + p.springL + p.wallT + 6;
    d.yOut = p.R + p.gap + p.wallT + p.sr + p.out;
    const { k, t, x0 } = seatRamp(p, d);
    d.seatSpan = (Math.asin(h / p.R) + Math.atan2(-(x0 - t * k), p.R - p.nd + t)) / D2R;
    d.psiLift = solvePsi(p, d, thO); d.psiRel = d.psiLift + 4 * D2R;
    const sOf = th => -.7 + .7 * (th - thO) / (thL - thO);
    if (p.s < 0) { const u = p.s + 1;
      if (u < .3) { d.th = thO; d.ys = d.yOut + (yR - d.yOut) * u / .3; } else { d.th = thO + (thL - thO) * (u - .3) / .7; d.ys = p.sx / Math.tan(d.th); }
      d.psi = solvePsi(p, d, d.th);
    } else {
      d.th = p.s < .3 ? thL : p.s < .8 ? thL - (thL - thO) * (p.s - .3) / .5 : thO;
      d.ys = p.s < .8 ? p.sx / Math.tan(d.th) : yR + (d.yOut - yR) * (p.s - .8) / .2;
      d.psi = d.psiRel * Math.min(1, p.s / .3);
    }
    const yRw = Math.sqrt(p.R * p.R - w * w), tineX = th => -w * Math.cos(th) + yRw * Math.sin(th);
    d.thOv = Math.atan2(w, yRw) + Math.asin(Math.min(1, p.sx / p.R));           // leading tine's inner corner reaches the striker centre line
    d.overlapAt = sOf(d.thOv); d.clickAt = sOf(thS); d.falseClick = d.clickAt < d.overlapAt;
    d.cover = tineX(d.th) - p.sx;                                             // + means the tine is past the striker centre
    const yr = (p.springY + p.springR + p.aw / 2 * Math.sin(d.psi)) / Math.cos(d.psi), ax = -p.aw / 2 * Math.cos(d.psi) - yr * Math.sin(d.psi);   // arm's outer face where the spring's top edge meets it, after the lift
    d.springLen = (d.Qx + ax) - (d.wallIn + c) - c;
    const sr = Math.sin(d.psiRel), cr = Math.cos(d.psiRel), yTail = ((d.X0 - d.Qx) - p.tailW / 2 * sr) / cr * sr - p.tailW / 2 * cr;   // tail's lower edge where it crosses the outer wall face
    d.winLo = d.Qy + yTail - c; d.winHi = d.Qy + p.tailW / 2 + c; d.Y0 = Math.min(-(p.R + p.gap), d.winLo - 4) - p.wallT;
    d.pinWall = p.throat - w - (p.pinR + c);
    return d;
  }
  function pieces(p, d) {
    const z0 = p.base + d.c, zT = z0 + p.T, X0 = d.X0, X1 = p.R + p.gap + p.wallT, Y0 = d.Y0, Y1 = p.R + p.gap + p.wallT, wt = p.wallT, yw = Y1 - wt;
    const floor = A.poly([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]); floor.holes.push(A.circ(p.pinR + d.c, 0, 0), A.circ(p.pinR + d.c, d.Qx, d.Qy));
    const wl = (x, y, sx, sy) => A.cube(sx, sy, p.wallH, x, y, 0), fm = p.sr + d.c;
    const housing = [A.extrude(floor, p.base, 0), wl(X1 - wt, Y0, wt, Y1 - Y0), wl(X0, Y0, X1 - X0 - wt, wt),
      wl(X0, Y0 + wt, wt, d.winLo - (Y0 + wt)), wl(X0, d.winHi, wt, yw - d.winHi),
      wl(X0, yw, p.sx - fm - X0, wt), wl(p.sx + fm, yw, X1 - wt - (p.sx + fm), wt)];
    const cs = A.poly(clawPts(p, d)); cs.holes.push(A.circ(p.pinR + d.c));
    const ps = A.poly(pawlPts(p, d)); ps.holes.push(A.circ(p.pinR + d.c));
    const zb = p.wallH + d.c;
    const striker = [A.cyl(p.sr, p.sr, zb + 3 - z0, p.sx, d.ys, z0), A.cube(3, p.bar, 3, p.sx - 1.5, d.ys, zb), A.cube(12, 3, 4, p.sx - 6, d.ys + p.bar, zb)];
    const spring = A.cyl(p.springR, p.springR, d.springLen, 0, 0, 0).rotateY(Math.PI / 2).translate(d.wallIn + d.c, d.Qy + p.springY, z0 + p.T / 2);
    const pin = (x, y) => A.cyl(p.pinR, p.pinR, p.wallH + 2, x, y, -2);
    return [
      { part: 1, tag: 'latch housing / sectioned shell', geos: housing, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'pawl + release lever (actuator)', geos: [A.extrude(ps, p.T, 0).rotateZ(d.psi).translate(d.Qx, d.Qy, z0)], at: [0, 0, 0], stage: 1, explode: [0, 0, 24] },
      { part: 3, tag: 'claw / fork bolt (catch)', geos: [A.extrude(cs, p.T, 0).rotateZ(-d.th).translate(0, 0, z0)], at: [0, 0, 0], stage: 1, explode: [0, 0, 32] },
      { part: 4, tag: 'striker pin / keeper', geos: striker, at: [0, 0, 0], jump: true, explode: [[0, 0, 12], [0, 30, 0]] },
      { part: 5, tag: 'pawl spring', geos: [spring], at: [0, 0, 0], explode: [0, 0, 18] },
      { part: 6, tag: 'pivot pins (bought)', geos: [pin(0, 0), pin(d.Qx, d.Qy)], at: [0, 0, 0], stage: 1, explode: [0, 0, 44] }];
  }
  function elevation(svg, p, d) {
    const k = 3.6, X = x => 170 + x * k, Y = y => 150 - y * k, pl = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const X0 = d.X0, X1 = p.R + p.gap + p.wallT, Y0 = d.Y0, Y1 = p.R + p.gap + p.wallT, wt = p.wallT, fm = p.sr + d.c;
    const rect = (x0, y0, x1, y1, tok) => pl([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], tok);
    svg.innerHTML = rect(X0, Y0, X1, Y1, '--p3') + rect(X0 + wt, Y0 + wt, X1 - wt, Y1 - wt, '--stage') +
      rect(p.sx - fm, Y1 - wt - .1, p.sx + fm, Y1 + .1, '--stage') + rect(X0 - .1, d.winLo, X0 + wt + .1, d.winHi, '--stage') +
      pl(clawAt(p, d, d.th), '--p5') + pl(pawlAt(p, d, d.psi), '--p4') +
      `<circle cx="${X(p.sx)}" cy="${Y(d.ys)}" r="${p.sr * k}" fill="var(--p6)"/><rect x="${X(p.sx - 1.5)}" y="${Y(d.ys + p.bar)}" width="${3 * k}" height="${p.bar * k}" fill="var(--p6)" opacity=".5"/>` +
      `<circle cx="${X(0)}" cy="${Y(0)}" r="${p.pinR * k}" fill="var(--p7)"/><circle cx="${X(d.Qx)}" cy="${Y(d.Qy)}" r="${p.pinR * k}" fill="var(--p7)"/>` +
      `<line x1="${X(d.wallIn + d.c)}" y1="${Y(d.Qy + p.springY)}" x2="${X(d.wallIn + d.c + d.springLen)}" y2="${Y(d.Qy + p.springY)}" stroke="var(--p1)" stroke-width="${2 * p.springR * k}"/>` +
      `<path d="M${X(p.sx + 9)} ${Y(8)} v${-8 * k} m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>` +
      `<text x="8" y="14" font-size="9" fill="var(--ink)">PLAN · cover off · door pull +Y ↑ · claw ${(d.th / D2R).toFixed(0)}°</text>` +
      `<text x="8" y="292" font-size="9" fill="var(--ink)">${stateText(p, d)}</text>`;
  }
  const stateText = (p, d) => p.s < -.7 ? 'closing · striker approaching' : Math.abs(p.s - d.clickAt) < .02 ? 'CLICK 1 · secondary seat' : p.s < d.clickAt ? 'closing · pawl riding the rim'
    : p.s < 0 ? 'closing · pawl on the ramp to the primary' : p.s === 0 ? 'CLICK 2 · primary seat — HELD' : p.s < .3 ? 'release · pawl lifting clear' : p.s < .8 ? 'release · claw springing open' : 'RELEASED · striker clear';
  Atlas.run({
    title: 'Rotary claw latch', eyebrow: 'design-library / latches / rotary-claw-latch',
    blurb: 'A car-door latch, cover off: a forked claw turns to wrap the striker, and a sprung pawl drops into a secondary seat and then the primary — so a door that is not slammed home is still held.',
    meta: [['Row', 'L3-16'], ['Exemplar', 'automotive door latch'], ['Load path', 'bought steel'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> The striker is a pin on the body; the latch is on the door. Closing pushes the striker into the fish-mouth, it hits the claw\'s fork and turns it, and the leading tine swings across the striker\'s path. The pawl nose rides the claw\'s rim and drops into each seat as it passes — twice.',
      '<b>Stroke.</b> −1 to 0 is the door closing: the striker enters, the claw turns, the nose drops into the secondary seat (CLICK 1) and then the primary (CLICK 2). 0 to 1 is the handle: the pawl lifts clear, the claw springs open and pushes the striker out.',
      '<b>Load.</b> A pull on the door turns the claw back toward open; the seat\'s square flank bears on the pawl nose and the pawl pin takes it into the shell. The ramp on the other side of each seat is what lets the nose climb out as closing continues.',
      '<b>What is real here.</b> The pawl angle is solved from the claw profile with the clearance per face, so the drops and ramp-outs are geometry. The claw return spring is omitted; the pawl spring is a cylinder whose length tracks the lift. Rates unknown.',
      '<b>Print.</b> Shell on its floor, claw and pawl flat on the bed — both are plates with the profile in the layer plane. Shell --p3 Overture red PETG; pawl --p4 Overture white PETG; claw --p5 Overture green PETG; striker --p6 Overture black PETG; spring --p1 Anycubic grey PETG; pins --p7 Anycubic purple PETG. In service every one of these but the shell is steel.'],
    public: {
      title: 'Rotary claw latch', eyebrow: 'Moraine Works / latches / rotary claw latch',
      blurb: 'The latch in a car door, cover off: a forked claw wraps the striker and a sprung pawl holds it — at a safety seat first, then fully home.',
      meta: [['Mechanism', 'claw + pawl, two seats'], ['Force', 'unmeasured']],
      how: [
        '<b>Two-stage capture.</b> As the door closes the pawl nose drops into a secondary seat before the primary. A door that is not slammed home is still caught — that is the reason the second seat exists.',
        '<b>Stroke.</b> −1 to 0 closes the door and you see both drops; 0 to 1 pulls the handle, lifts the pawl and lets the claw spring open.',
        '<b>Load.</b> A pull on the door turns the claw toward open; the seat\'s square flank bears on the pawl nose and the pawl pin carries it into the shell. Each seat has a ramp on its far side so the nose can climb out as closing continues.',
        '<b>What you are looking at.</b> The cover is sectioned off. The pawl\'s position is solved from the claw profile, so the drops are geometry, not animation. Springs are drawn as envelopes; rates are unknown.',
        '<b>Making it.</b> In service the claw, pawl, pins and springs are bought steel; only the shell moulds. The fish-mouth and the lever window are open-shut features with no side action.']
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — −1 open door; 0 held; 1 released', min: -1, max: 1, step: .01, note: '−1→0 closes (two drops), 0→1 pulls the handle. Fractions are sequence, not distance.', affects: 'all' },
      { key: 'sec', label: 'Secondary seat — degrees before primary', min: 18, max: 32, step: 1, unit: '°', note: 'Move it early enough and the nose drops before the tine covers the striker — a false click.', affects: 'all' },
      { key: 'nd', label: 'Seat depth', min: 2, max: 4, step: .25, unit: ' mm', note: 'Nose bite. Deeper holds more and needs more lift to release.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Nose in seat, striker in slot, pins in bores.', affects: 'all' }],
    derive,
    readouts: (p, d) => [
      ['Click vs overlap', `secondary click ${d.clickAt.toFixed(2)}, tine covers from ${d.overlapAt.toFixed(2)}, primary click 0.00`, d.falseClick ? 'warn' : 'ok'],
      ['Detent', d.falseClick ? 'FALSE CLICK — secondary drops before the tine covers the striker' : stateText(p, d), d.falseClick ? 'warn' : 'ok'],
      ['Claw turn', `${(d.th / D2R).toFixed(1)}° of ${((d.thL - d.thO) / D2R).toFixed(1)}° · seats at ${(d.thS / D2R).toFixed(0)}° and ${(d.thL / D2R).toFixed(0)}°`, d.thS <= d.thO ? 'warn' : 'ok'],
      ['Seat spacing', `${p.sec}° apart, each ${d.seatSpan.toFixed(1)}° wide`, p.sec < d.seatSpan + .5 ? 'warn' : 'ok'],
      ['Striker cover', d.cover > p.sr ? `tine ${d.cover.toFixed(1)} mm past the striker centre — held` : d.cover > -p.sr ? `tine ${d.cover.toFixed(1)} mm — partial` : 'tine clear of the striker', p.s === 0 && d.cover < p.sr ? 'warn' : 'ok'],
      ['Pawl lift', `${(d.psi / D2R).toFixed(1)}° · rides the rim at ${(d.psiLift / D2R).toFixed(1)}°`, 'ok'],
      ['Pawl spring', `${d.springLen.toFixed(1)} mm · rate unknown`, d.springLen < 3 ? 'warn' : 'ok'],
      ['Claw wall at the pin', `${d.pinWall.toFixed(1)} mm between bore and throat`, d.pinWall < 1.5 ? 'warn' : 'ok'],
      ['Fit per face', `${d.c.toFixed(2)} mm`, 'ok']],
    works: { touch: [['claw', 'striker pin'], ['pawl + release', 'claw']], moves: ['pawl + release', 'claw', 'striker pin'], stays: ['latch housing', 'pivot pins'] },
    parts: [
      { n: 1, name: 'Latch shell — floor and walls, cover off', tok: '--p3' },
      { n: 2, name: 'Pawl with release lever', tok: '--p4' },
      { n: 3, name: 'Claw / fork bolt', tok: '--p5' },
      { n: 4, name: 'Striker pin on its foot', tok: '--p6' },
      { n: 5, name: 'Pawl spring', tok: '--p1' },
      { n: 6, name: 'Pivot pins', tok: '--p7', qty: 2 }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    pieces, view: { center: [-4, 1, 4], span: 62, theta: -1.15, phi: .42 }, elevation, elevationBox: '0 0 340 300'
  });
})();
