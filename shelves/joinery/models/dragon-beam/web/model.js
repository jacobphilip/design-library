// A6-07 · Dragon-beam corner connection. ☑ dragon beam; INDEX leaves the dragon-tie arrangement unselected.
// Choice: one diagonal housed into both plates and pegged — no separate dragon tie. Hip foot only (A6-40 is the hip).
// Typical, not from a plate: 6×6 plates, 5×6 beam, 4×8 hip foot, ¾ pegs, 2 in housings, at 2.5 mm/in.
// Load: thrust down the hip, toward the corner and −z. The beam top (seat) stops −z. The beam's corner-side
// face stops the outward slide. Outer housing cheeks — the cheeks nearer the corner — carry that push into both plates.
// Pegs retain uplift only. Defaults: 0.20 mm on cheeks, floor, heel, seat and bores; ~4 mm of plate outside each end.
// Explode reverses the raising: pegs +z, hip +z, beam +z, end plate +z; side plate stays.
// Pitch, housing depth and clearance rebuild; withdrawing the pegs is rigid motion.
(function () {
  const A = Atlas, P = { sc: 2.5, pw: 6, ph: 6, pl: 28, dw: 5, dh: 6, hd: 2, hw: 4, hh: 8, rise: 8, toe: 3, stub: 11, peg: .75, proud: 1.5, bite: 2.4, rel: 1.6, clr: .2, open: 0 };
  const R2 = Math.SQRT2, box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const area = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length]; s += a * d - c * b; } return s / 2; };
  const ccw = Q => area(Q) < 0 ? Q.slice().reverse() : Q;
  function clip(Q, a, b, c) {
    if (!Q) return null; const o = [];
    for (let i = 0; i < Q.length; i++) {
      const p = Q[i], q = Q[(i + 1) % Q.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 1e-9) o.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return o.length > 2 && Math.abs(area(o)) > .02 ? o : null;
  }
  const outside = (Q, M) => { const out = []; let R = ccw(Q); const Mc = ccw(M); for (let i = 0; i < Mc.length; i++) { const p = Mc[i], q = Mc[(i + 1) % Mc.length], a = q[1] - p[1], b = p[0] - q[0], c0 = a * p[0] + b * p[1]; if (!R) break; const o = clip(R, -a, -b, -c0); if (o) out.push(o); R = clip(R, a, b, c0); } return out; };
  const xy = (q, z, Z, hs) => { const s = A.poly(ccw(q)); (hs || []).forEach(h => s.holes.push(A.poly(ccw(h)))); return A.extrude(s, Z - z, z); };
  const xz = (pts, y, Y) => A.extrude(A.poly(ccw(pts)), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  function derive(P) {
    const k = P.sc, c = P.clr, w = P.pw * k, H = P.ph * k, L = P.pl * k, bw = P.dw * k, bh = P.dh * k, hd = P.hd * k, hw = P.hw * k, hh = P.hh * k;
    const Hf = H - hd, S = 2 * w + bw / R2 + 6 * R2, rel = P.rel * k, Y0 = bw / 2 - S / R2 + rel * R2, Y1 = -Y0;
    const W = (X, Y) => [S / 2 + (X - Y) / R2, S / 2 + (X + Y) / R2], quad = (X0, X1, Ya, Yb) => [W(X0, Ya), W(X1, Ya), W(X1, Yb), W(X0, Yb)];
    const Yin = (w - S / 2) * R2, Yp = (Y0 + Yin) / 2, pegS = W(0, Yp), pegE = W(0, -Yp), p = P.peg * k, r = p / 2 + c, proud = P.proud * k;
    const zB = Hf + c, zT = zB + bh, t = (P.rise / 12) / R2, Xh = -bw / 2 - c, Xs = bw / 2, Xt = Xh - P.toe * k, Xe = Xs + P.stub * k;
    const zS = zT - P.bite * k, zSeat = zT + c, sec = Math.hypot(1, t), zE = zSeat + (Xe - Xs) * t, zTopE = zE + hh * sec, zTopT = zTopE - t * (Xe - Xt);
    const hip = [[Xt, zS], [Xh, zS], [Xh, zSeat], [Xs, zSeat], [Xe, zE], [Xe, zTopE], [Xt, zTopT]];
    const along = r * R2, wall = rel - c * R2;
    return { k, c, w, H, L, bw, bh, hd, hw, Hf, S, Y0, Y1, pegS, pegE, p, r, proud, zB, zT, zS, zSeat, t, Xh, Xs, Xt, Xe, zE, zTopE, zTopT, hip, W, quad,
      under: Hf, wall, toeNeck: zTopT - zS, heelClear: zS - H, pegOk: Yp - Y0 > along + .3 && bw / 2 > along + .3 && wall > 2,
      liftP: zT + proud + H, liftH: hh + H, liftB: bh + H, liftE: H + hd + 10 };
  }
  function pieces(P, D) {
    const { c, w, H, L, bw, Hf, Y0, Y1, pegS, pegE, p, r, proud, zB, zT, hw, hip, quad, S } = D, out = [];
    const put = (part, tag, geos, stage, explode, at = [0, 0, 0]) => out.push({ part, tag, geos, at, stage, explode });
    const hole = (x, y) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
    const side = [[w + c, 0], [L, 0], [L, w], [w + c, w]], end = [[0, w + c], [w, w + c], [w, L], [0, L]], hous = quad(-bw / 2 - c, bw / 2 + c, Y0 - c, Y1 + c);
    put(1, 'side plate', [box(0, w + c, 0, w, 0, H / 2), xy(side, 0, Hf, [hole(pegS[0], pegS[1])]), ...outside(side, hous).map(q => xy(q, Hf, H))], 0, [0, 0, 0]);
    put(2, 'end plate', [box(0, w, 0, w + c, H / 2 + c, H), xy(end, 0, Hf, [hole(pegE[0], pegE[1])]), ...outside(end, hous).map(q => xy(q, Hf, H))], 3, [0, 0, D.liftE]);
    put(3, 'dragon beam', [xy(quad(-bw / 2, bw / 2, Y0, Y1), zB, zT, [hole(pegS[0], pegS[1]), hole(pegE[0], pegE[1])])], 2, [0, 0, D.liftB]);
    put(4, 'hip foot', [xz(hip, -hw / 2, hw / 2).rotateZ(Math.PI / 4).translate(S / 2, S / 2, 0)], 1, [0, 0, D.liftH]);
    put(5, 'side peg', [box(pegS[0] - p / 2, pegS[0] + p / 2, pegS[1] - p / 2, pegS[1] + p / 2, -proud, zT + proud)], 0, [0, 0, D.liftP], [0, 0, P.open]);
    put(5, 'end peg', [box(pegE[0] - p / 2, pegE[0] + p / 2, pegE[1] - p / 2, pegE[1] + p / 2, -proud, zT + proud)], 0, [0, 0, D.liftP], [0, 0, P.open]);
    return out;
  }
  function elevation(svg, P, D) {
    const { w, H, L, bw, Y0, Y1, pegS, pegE, p, zB, zT, hip, quad, Xt, Xe, zTopE } = D, o = [], poly = (q, tok, n) => o.push(`<polygon points="${q.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".2"${n || ''}/>`);
    poly([[0, 0], [L, 0], [L, w], [0, w]], '--p3'); poly([[0, w], [w, w], [w, L], [0, L]], '--p4');
    poly(quad(-bw / 2, bw / 2, Y0, Y1), '--p5'); poly(quad(Xt, Xe, -D.hw / 2, D.hw / 2), '--p6', ' opacity=".85"');
    poly([[pegS[0] - p / 2, pegS[1] - p / 2], [pegS[0] + p / 2, pegS[1] - p / 2], [pegS[0] + p / 2, pegS[1] + p / 2], [pegS[0] - p / 2, pegS[1] + p / 2]], '--p1');
    poly([[pegE[0] - p / 2, pegE[1] - p / 2], [pegE[0] + p / 2, pegE[1] - p / 2], [pegE[0] + p / 2, pegE[1] + p / 2], [pegE[0] - p / 2, pegE[1] + p / 2]], '--p1');
    const sx = X => ox + X - Xt, ox = L + 16;
    poly([[sx(-bw / 2), zB], [sx(bw / 2), zB], [sx(bw / 2), zT], [sx(-bw / 2), zT]], '--p5');
    poly(hip.map(([x, z]) => [sx(x), z]), '--p6');
    const n = Math.hypot(1, D.t), ux = 1 / n, uz = D.t / n, Bx = sx((D.Xh + D.Xs) / 2), Bz = D.zSeat, Fx = Bx + ux * 16, Fz = Bz + uz * 16, h = 3;
    o.push(`<path d="M${Fx},${-Fz} L${Bx},${-Bz} M${Bx + h * ux - .6 * h * uz},${-(Bz + h * uz + .6 * h * ux)} L${Bx},${-Bz} L${Bx + h * ux + .6 * h * uz},${-(Bz + h * uz - .6 * h * ux)}" fill="none" stroke="var(--ink)" stroke-width=".4"/>`);
    o.push(`<text x="0" y="8" font-size="3.1">Plan. Section along the hip: seat stops ↓, heel bears on the beam’s corner face.</text>`);
    svg.setAttribute('viewBox', `-6 ${(-Math.max(L, zTopE) - 8).toFixed(1)} ${(ox + Xe - Xt + 14).toFixed(1)} ${(Math.max(L, zTopE) + 22).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  Atlas.run({
    title: 'Dragon-beam corner connection', eyebrow: 'design-library / joinery / dragon-beam',
    blurb: 'A diagonal beam housed into both wall plates at a hipped corner and pegged at each end, with the hip rafter’s foot seated on it.',
    meta: [['Index', 'A6-07'], ['Name', '☑ dragon beam — the separate dragon tie is a regional variant, not drawn'], ['Stock', 'Typical 6×6 plates, 5×6 beam, 4×8 hip foot']],
    how: ['The hip pushes down and out toward the corner. The level seat on the dragon beam takes the downward part; the heel bears on the beam’s corner-side face and stops the outward slide. The beam delivers that push into both wall plates through the outer cheek of each housing — the cheek nearer the corner. The pegs only keep the ends from lifting.',
      'Raising: the end plate sits on the side plate’s corner lap, the beam drops into the two housings, the hip foot drops onto the beam, and a peg is driven down through each end. Explode runs that backwards. The side plate stays.',
      'A dragon tie spanning the plates, with the beam framed into the tie, is the other common arrangement and is not drawn — which one a region used is left open. The member rising from the beam is only the hip’s foot; the rafter, the jacks and the ridge belong to the hip rafter.',
      'Sizes are typical, not taken from a named plate: 6×6 plates, a 5×6 diagonal, a 4×8 foot, ¾ inch pegs, housings 2 inches into the plate, at 2.5 mm to the inch. Leave wood outside each beam end. The printed coupon is the point; framing chisels are not part of this drawing.',
      'Print the plates on their bottoms with the housings up, the beam on its bottom, the hip foot on a side, and the pegs lengthwise. The wood outside each housing and the hip’s toe are the thin spots.',
      'Side plate --p3 Overture red PETG; end plate --p4 Overture white; dragon beam --p5 Overture green; hip foot --p6 Anycubic translucent clear; pegs --p1 Anycubic translucent purple.'],
    public: {
      title: 'Dragon-beam corner connection', eyebrow: 'Moraine Works / joinery / Dragon beam',
      blurb: 'A diagonal beam let into both wall plates at a hipped corner, pegged, with the hip rafter’s foot seated on it.',
      meta: [['Name', 'Dragon beam — a separate dragon tie is a regional variant and is not shown'], ['Stock', 'Typical 6×6 plates, 5×6 beam, 4×8 hip foot']],
      how: ['A hip pushes down and outward toward the corner of the plates. Its foot sits on a diagonal beam: the level seat carries the weight, and the heel bears on the beam’s corner-side face so the foot cannot slide toward the corner.',
        'Each end of the beam is housed into a wall plate. The cheek of the housing nearer the corner takes the outward push, so the reaction splits into the two walls. A peg through each end keeps the beam from lifting; the pegs are not the load path.',
        'One reading is drawn: the beam itself spans from plate to plate. The other common reading — a dragon tie between the plates, and the beam framed into that tie — varies by region and is not shown. Only the hip’s foot is here.',
        'Sections are typical, not taken from one named building: 6×6 plates, a 5×6 beam, a 4×8 foot, pegs three-quarters of an inch. Explode pulls the pegs, lifts the foot, lifts the beam, then lifts the end plate.',
        'Print the plates on their bottoms, the beam on its bottom, the foot on a side and the pegs lengthwise. Wood left outside each housing, and the toe of the foot, are the thin parts.']
    },
    params: P, controls: [
      { key: 'rise', label: 'Common pitch', min: 4, max: 12, step: .5, unit: ' /12', note: 'Rebuilds the hip foot. The hip rises at this pitch divided by √2.', affects: 'all' },
      { key: 'hd', label: 'Housing depth', min: 1.2, max: 2.8, step: .1, unit: ' in', note: 'Rebuilds how far the beam is let into each plate. Deeper leaves less wood under the floor.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Rebuilds every cheek, floor, heel, seat and peg-bore gap.', affects: 'all' },
      { key: 'open', label: 'Withdraw pegs', min: 0, max: 6, step: .5, unit: ' mm', note: 'View only. The beam and the hip foot stay seated.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '-8 -80 200 100',
    readouts: (P, D) => [['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Wood under housing', D.under.toFixed(1) + ' mm', D.under < 3 ? 'warn' : 'ok'],
      ['Plate outside the housing', D.wall.toFixed(1) + ' mm', D.wall < 2 ? 'warn' : 'ok'],
      ['Heel above the plates', D.heelClear.toFixed(1) + ' mm', D.heelClear < 1 ? 'warn' : 'ok'],
      ['Hip toe thickness', D.toeNeck.toFixed(1) + ' mm', D.toeNeck < 2 ? 'warn' : 'ok'],
      ['Pegs inside beam and plates', D.pegOk ? 'yes' : 'no', D.pegOk ? 'ok' : 'warn'],
      ['Assembly', 'end plate ↓ · beam ↓ into both housings · hip foot ↓ · pegs ↓']],
    parts: [{ n: 1, name: 'side plate', tok: '--p3', qty: 1, status: 'design' }, { n: 2, name: 'end plate', tok: '--p4', qty: 1, status: 'design' },
      { n: 3, name: 'dragon beam', tok: '--p5', qty: 1, status: 'design' }, { n: 4, name: 'hip foot', tok: '--p6', qty: 1, status: 'design' },
      { n: 5, name: 'pegs', tok: '--p1', qty: 2, status: 'design' }],
    view: (P, D) => ({ center: [D.S / 2, D.S / 2, D.zT * .45], span: D.L * 1.45, theta: -.75, phi: .9 })
  });
})();
