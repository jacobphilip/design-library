// A6-14 · Splined rafter meeting at the ridge · ☑ descriptive, link A2-10. No plate — coupon 20 × 40
// (shelf rectangle, a rafter on edge, 8/12), not a measured 2x4. Stopped slots, not an open saw kerf,
// so the tongue registers both ways. LOAD: thrust along each rafter stops on the plumb abutment; slip
// along the ridge (±y) and up the cut (±z) stops on the spline faces. The pin only stops withdrawal.
// Not a ridge beam, and not a whole ridge load path.
// Defaults: tongue 6×14 in a 6.4×14.4×12.2 slot; cheeks 6.8; 8.7 mm of wood above the slot floor; gap .20.
// Explode is the raising reversed: pin −y (0), meeting rafter +x (1), spline +x (2). The tongue is trapped
// until that rafter is off. Slide is straight along the tongue, not a swing. Pitch, reach and clearance rebuild.
(function () {
  const A = Atlas;
  const P = { thick: 20, depth: 40, len: 60, rise: 8, tongue: 6, tongueH: 14, engage: 12, peg: 4, proud: 3, clr: .2, open: 0 };
  const area = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length]; s += a * d - c * b; } return s / 2; };
  const ccw = Q => area(Q) < 0 ? Q.slice().reverse() : Q;
  function clip(Q, a, b, c) {
    if (!Q) return null; const o = [];
    for (let i = 0; i < Q.length; i++) {
      const p = Q[i], q = Q[(i + 1) % Q.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 0) o.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return o.length > 2 && Math.abs(area(o)) > .01 ? o : null;
  }
  const outside = (Q, M) => {
    const out = []; let R = ccw(Q); const Mc = ccw(M);
    for (let i = 0; i < Mc.length; i++) {
      const p = Mc[i], q = Mc[(i + 1) % Mc.length], a = q[1] - p[1], b = p[0] - q[0], c = a * p[0] + b * p[1];
      if (!R) break; const o = clip(R, -a, -b, -c); if (o) out.push(o); R = clip(R, a, b, c);
    }
    return out;
  };
  const xz = (pts, y, Y) => A.extrude(A.poly(ccw(pts)), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  const inside = (Q, x, z) => { const G = ccw(Q); for (let i = 0; i < G.length; i++) { const a = G[i], b = G[(i + 1) % G.length]; if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < .15) return false; } return true; };
  function endOf(sgn, D) {
    const xP = sgn < 0 ? D.xL : D.xR, xF = xP + sgn * (D.engage + D.c), xT = xP + sgn * D.len * D.cs;
    const zt = x => D.H - D.m * sgn * (x - xP), zb = x => -D.m * sgn * (x - xP);
    return {
      prof: ccw([[xP, D.H], [xT, zt(xT)], [xT, zb(xT)], [xP, 0]]),
      body: ccw([[xF, zb(xF)], [xT, zb(xT)], [xT, zt(xT)], [xF, zt(xF)]]),
      up: zt(xF) > D.zHi + .3 ? ccw([[xF, D.zHi], [xP, D.zHi], [xP, D.H], [xF, zt(xF)]]) : null,
      lo: 0 < D.zLo - .3 ? ccw([[xF, zb(xF)], [xP, 0], [xP, D.zLo], [xF, D.zLo]]) : null
    };
  }
  function derive(P) {
    const c = P.clr, th = Math.atan2(P.rise, 12), cs = Math.cos(th), sn = Math.sin(th), m = sn / cs, H = P.depth / cs;
    const xL = -c / 2, xR = c / 2, zMid = H / 2, zLo = zMid - P.tongueH / 2 - c, zHi = zMid + P.tongueH / 2 + c;
    const r = P.peg / 2 + c, xPin = xL - P.engage / 2, zPin = zMid;
    const hole = [[xPin - r, zPin - r], [xPin + r, zPin - r], [xPin + r, zPin + r], [xPin - r, zPin + r]];
    const D0 = { c, cs, sn, m, H, xL, xR, zLo, zHi, y0: -(P.tongue / 2 + c), y1: P.tongue / 2 + c, engage: P.engage, len: P.len, thick: P.thick, tongue: P.tongue, peg: P.peg, proud: P.proud, xPin, zPin, r, hole, zs0: zMid - P.tongueH / 2, zs1: zMid + P.tongueH / 2 };
    const L = endOf(-1, D0), R = endOf(1, D0);
    const pull = P.engage + 14;
    return Object.assign(D0, { L, R, pull, apart: P.engage + pull + 16, pinOut: P.thick + P.proud + 8,
      above: H / 2 - P.tongueH / 2 - c - m * (P.engage + c), below: H / 2 - P.tongueH / 2 - c,
      cheek: (P.thick - P.tongue) / 2 - c, pinIn: hole.every(([x, z]) => inside(L.prof, x, z)) });
  }
  function putWood(geos, E, D, hole) {
    const add = (q, y, Y) => { if (q && Math.abs(area(q)) > .5 && Y - y > .05) geos.push(xz(q, y, Y)); };
    if (hole) for (const q of outside(E.prof, hole)) { add(q, -D.thick / 2, D.y0); add(q, D.y1, D.thick / 2); }
    else { add(E.prof, -D.thick / 2, D.y0); add(E.prof, D.y1, D.thick / 2); }
    add(E.body, D.y0, D.y1); add(E.up, D.y0, D.y1); add(E.lo, D.y0, D.y1);
  }
  function pieces(P, D) {
    const set = [], meet = [], spl = [];
    putWood(set, D.L, D, D.hole); putWood(meet, D.R, D, null);
    const x0 = D.xL - D.engage, x1 = D.xR + D.engage, ys = -D.tongue / 2, ye = D.tongue / 2;
    const hx0 = D.xPin - D.r, hx1 = D.xPin + D.r, hz0 = D.zPin - D.r, hz1 = D.zPin + D.r;
    const slab = (x, X, z, Z) => { if (X - x > .05 && Z - z > .05) spl.push(A.cube(X - x, ye - ys, Z - z, x, ys, z)); };
    slab(x0, hx0, D.zs0, D.zs1); slab(hx1, x1, D.zs0, D.zs1); slab(hx0, hx1, D.zs0, hz0); slab(hx0, hx1, hz1, D.zs1);
    const pin = [A.cube(D.peg, D.thick + 2 * D.proud, D.peg, D.xPin - D.peg / 2, -D.thick / 2 - D.proud, D.zPin - D.peg / 2)];
    const pc = (part, tag, geos, stage, explode, at) => ({ part, tag, geos, stage, explode, at });
    return [pc(1, 'set rafter', set, 0, [0, 0, 0], [0, 0, 0]), pc(2, 'meeting rafter', meet, 1, [D.apart, 0, 0], [0, 0, 0]),
      pc(3, 'spline', spl, 2, [D.pull, 0, 0], [0, 0, 0]), pc(4, 'pin', pin, 0, [0, -D.pinOut, 0], [0, -P.open, 0])];
  }
  function elevation(svg, P, D) {
    const o = [], poly = (q, tok) => { if (q) o.push(`<polygon points="${q.map(([x, z]) => x.toFixed(2) + ',' + (-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`); };
    poly(D.L.lo, '--p3'); poly(D.L.body, '--p3'); poly(D.L.up, '--p3');
    poly(D.R.lo, '--p4'); poly(D.R.body, '--p4'); poly(D.R.up, '--p4');
    poly([[D.xL - D.engage, D.zs0], [D.xR + D.engage, D.zs0], [D.xR + D.engage, D.zs1], [D.xL - D.engage, D.zs1]], '--p5');
    poly([[D.xPin - D.peg / 2, D.zPin - D.peg / 2], [D.xPin + D.peg / 2, D.zPin - D.peg / 2], [D.xPin + D.peg / 2, D.zPin + D.peg / 2], [D.xPin - D.peg / 2, D.zPin + D.peg / 2]], '--p6');
    const mark = (tip, dir) => {
      const h = 2.4, a = [tip[0] - dir[0] * 14, tip[1] - dir[1] * 14], px = -dir[1] * h, pz = dir[0] * h;
      const s = (x, z) => x.toFixed(2) + ',' + (-z).toFixed(2);
      o.push('<path d="M' + s(a[0], a[1]) + 'L' + s(tip[0], tip[1]) + 'M' + s(tip[0] - dir[0] * h + px, tip[1] - dir[1] * h + pz) + 'L' + s(tip[0], tip[1]) + 'L' + s(tip[0] - dir[0] * h - px, tip[1] - dir[1] * h - pz) + '" fill="none" stroke="var(--ink)" stroke-width=".35"/>');
    };
    mark([D.xL - D.sn * 5, D.H + D.cs * 5], [D.cs, D.sn]); mark([D.xR + D.sn * 5, D.H + D.cs * 5], [-D.cs, D.sn]);
    const x0 = D.xL - D.len * D.cs - 8, x1 = D.xR + D.len * D.cs + 8, z1 = D.H + 20, z0 = -D.len * D.sn - 16;
    o.push('<text x="' + (x0 + 2).toFixed(1) + '" y="' + (D.len * D.sn + 8).toFixed(1) + '" font-size="3.1">Thrust along each rafter stops on the plumb face. Spline faces stop the slip.</text>');
    svg.setAttribute('viewBox', x0.toFixed(1) + ' ' + (-z1).toFixed(1) + ' ' + (x1 - x0).toFixed(1) + ' ' + (z1 - z0).toFixed(1));
    svg.innerHTML = o.join('');
  }
  Atlas.run({
    title: 'Splined rafter at the ridge', eyebrow: 'design-library / joinery / splined-ridge',
    blurb: 'Two rafter heads butt on plumb cuts at the ridge. The cuts carry the compression; a loose tongue in a stopped slot in each cut keeps the heads from sliding, and a side pin keeps the tongue from coming back out.',
    meta: [['Index', 'A6-14'], ['Name', '☑ descriptive ridge spline — not a ridge beam'], ['Link', 'A2-10 loose tongue, on plumb cuts']],
    how: [
      'For registering a pair of rafter heads while their end cuts carry the compression. The tongue faces bear on the slot walls, so one head cannot slide past the other along the ridge or up the cut. The tongue does not tie the pair, and this is not a ridge beam or a complete ridge.',
      'Raising: seat the tongue in the rafter that is up first, slide the other rafter straight onto it until the plumb cuts meet, then drive the pin in from the side. Explode reverses that — pin, then the second rafter, then the tongue. The tongue cannot leave while both cuts are closed on it.',
      'The slots are stopped on every side, the loose tenon turned up onto the ridge. A saw kerf open through the side would let the tongue slide out along the ridge and would not register the heads. Pitch changes the legs; the cuts stay plumb.',
      'On a 2x the slots are table-saw grooves and the pin is drilled from the side. GAP: framing chisels are not recorded, so this coupon is the stopped slot as printed, not a chopped mortise. Keep wood above the inner end of the slot — the top slopes down onto it.',
      'Print both rafters on a side face, the spline on its broad face and the pin lengthwise. The thin spot is the wood above the slot floor.',
      'Set rafter --p3 Overture red PETG; meeting rafter --p4 Overture white PETG; spline --p5 Overture green PETG; pin --p6 Anycubic translucent purple PETG. Four filaments so the two heads, the tongue and the retainer stay distinct on the bench.'
    ],
    public: {
      title: 'Splined rafter at the ridge', eyebrow: 'Moraine Works / joinery / Splined rafter at the ridge',
      blurb: 'Two rafter heads meet on vertical cuts. The cuts take the push; a loose tongue in a slot in each cut keeps the heads lined up, and a pin keeps the tongue from pulling out.',
      meta: [['Joint', 'Splined ridge'], ['Carries', 'Compression on the plumb cuts; the tongue only registers']],
      how: [
        'Two rafters meet at the ridge on vertical end cuts. Those cuts take the push as the rafters bear against each other. A loose tongue, seated in a slot in each cut, keeps one head from sliding past the other along the ridge or up the cut. The tongue is not a ridge beam, and the pair is not a finished roof.',
        'Seat the tongue in the rafter that goes up first. Slide the other rafter straight onto the tongue until the two cuts meet, then drive the pin in from the side. The pin keeps the tongue from being pulled back out. It does not carry the roof.',
        'Explode takes the pin out, slides the second rafter off, and then draws the tongue out. The tongue cannot leave while both cuts are closed on it, so the withdrawal is shown before the tongue is asked to restrain anything.',
        'The slots are closed on every side, a loose tenon turned onto the ridge, so the tongue bears on its faces. An open cut through the side would let the tongue slide along the ridge. The end cuts stay vertical as the pitch changes.',
        'Leave wood above the inner end of the slot: the top of the rafter slopes down toward that end, and a deep slot breaks out through it. Print the rafters on a side face, the tongue on a broad face and the pin along its length.'
      ]
    },
    params: P,
    controls: [
      { key: 'rise', label: 'Pitch', min: 4, max: 12, step: .5, unit: ' /12', note: 'Rebuilds. Both rafters; the meeting faces stay plumb.', affects: 'all' },
      { key: 'engage', label: 'Tongue reach', min: 8, max: 16, step: .5, unit: ' mm', note: 'Rebuilds. How far the tongue enters each head.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Rebuilds. Gap on the plumb faces, the slot walls and the pin bore.', affects: 'all' },
      { key: 'open', label: 'Ease pin', min: 0, max: 5, step: .5, unit: ' mm', note: 'View only. Slides the pin along its bore; Explode takes it out.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '-70 -70 150 130',
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Plumb gap', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Cheek beside the tongue', D.cheek.toFixed(1) + ' mm', D.cheek < 2 ? 'warn' : 'ok'],
      ['Wood above the slot', D.above.toFixed(1) + ' mm', D.above < 2 ? 'warn' : 'ok'],
      ['Wood under the slot', D.below.toFixed(1) + ' mm', D.below < 2 ? 'warn' : 'ok'],
      ['Pin bore inside the head', D.pinIn ? 'yes' : 'breaks out', D.pinIn ? 'ok' : 'warn'],
      ['Assembly', 'tongue into the set rafter, meeting rafter on, pin in']
    ],
    works: { stroke: 'explode', touch: [['spline', 'set rafter'], ['spline', 'meeting rafter'], ['pin', 'set rafter'], ['pin', 'spline'], ['meeting rafter', 'set rafter']], moves: ['pin', 'meeting rafter', 'spline'], stays: ['set rafter'] },
    parts: [
      { n: 1, name: 'set rafter', tok: '--p3', qty: 1, status: 'design' },
      { n: 2, name: 'meeting rafter', tok: '--p4', qty: 1, status: 'design' },
      { n: 3, name: 'spline', tok: '--p5', qty: 1, status: 'design' },
      { n: 4, name: 'pin', tok: '--p6', qty: 1, status: 'design' }
    ],
    view: (P, D) => ({ center: [0, 0, D.H * .25 - D.len * D.sn * .12], span: 2.2 * (D.len * D.cs + 8), theta: -.8, phi: 1.05 })
  });
})();
