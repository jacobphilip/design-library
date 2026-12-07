// A10-09 · Cross-bridging between joists. ✅ NLMA, House Framing Details, 7th ed. 1929, plate XI detail K.
// Two 2×10s on edge, 16 in on centre, and a pair of 1×3 strips in an X. Dressed sizes of that standard,
// typical, not scaled off the plate: 2×10 = 1⅝×9½, 1×3 = 25/32×2⅝, drawn at sc = 4 mm per inch.
// Each strip runs from the top of one joist to the foot of the other; ends cut plumb to bear on the sides.
// LOAD −z on the near joist. The diagonal from its top to the far joist’s foot shortens and stops on those
// side faces. The other diagonal and the nails only hold the X and keep the joists from twisting.
// One 8d nail per end (0.131 in square shank, 2½ in) through the joist into the strip; head 2.2× the shank.
// The plate’s 8 ft row spacing is not drawn. Chosen: the 1×3, not the row’s 2×2.
// Explode: nails out along their shanks (stage 0), strips along the joists, one each way (1), far joist +x (2).
// Near joist stays. Bearing faces and nail holes 0.20 mm apart. Spacing and clearance rebuild; Explode is rigid.
(function () {
  const A = Atlas, P = {sc:4, space:16, joistT:1.625, joistD:9.5, stripT:25/32, stripW:2.625, nailD:.131, nailL:2.5, show:16, clr:.2};
  const area = q => { let s = 0; for (let i = 0; i < q.length; i++) { const [a, b] = q[i], [c, d] = q[(i + 1) % q.length]; s += a * d - c * b; } return s / 2; };
  const ccw = q => area(q) < 0 ? q.slice().reverse() : q;
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const xz = (pts, y, Y) => A.extrude(A.poly(ccw(pts)), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  function derive(P) {
    const k = P.sc, c = P.clr, jw = P.joistT * k, jd = P.joistD * k, bt = P.stripT * k, bw = P.stripW * k;
    const S = P.space * k - jw, xL = -S / 2, xR = S / 2, Ly = P.show * k, sp = P.space * k;
    const Aq = (S / bw) ** 2 - 1, Bq = 2 * jd, Cq = -(S * S + jd * jd);
    const hE = (-Bq + Math.sqrt(Bq * Bq - 4 * Aq * Cq)) / (2 * Aq), m = (hE - jd) / S;
    const nail = P.nailD * k, nailL = P.nailL * k, ns = nail / 2, r = ns + c, ht = nail, hs = ns * 2.2;
    const embed = nailL - jw - c, holeD = embed + c;
    const zDown = x => jd + m * (x - xL), zUp = x => hE - m * (x - xL);
    const yDn0 = -(bt + c / 2), yDn1 = -c / 2, yUp0 = c / 2, yUp1 = bt + c / 2;
    const xa = xL + c, xb = xR - c, zc = (zTop, x) => zTop(x) - hE / 2;
    const nailAt = (dir, y, zTop, xEnd) => {
      const xO = dir < 0 ? xL - jw : xR + jw, xTip = xEnd + dir * embed;
      return {dir, y, z:zc(zTop, xEnd), xTip, xHeadIn:xO + dir * c, xHeadOut:xO + dir * (c + ht)};
    };
    const nails = [
      nailAt(-1, (yDn0 + yDn1) / 2, zDown, xa), nailAt(-1, (yUp0 + yUp1) / 2, zUp, xa),
      nailAt(1, (yDn0 + yDn1) / 2, zDown, xb), nailAt(1, (yUp0 + yUp1) / 2, zUp, xb)];
    const margin = hE / 2 - r - Math.abs(m) * holeD, cheek = bt / 2 - r;
    return {k, c, jw, jd, bt, S, xL, xR, Ly, sp, hE, zDown, zUp, yDn0, yDn1, yUp0, yUp1, xa, xb, holeD, ns, r, hs, nails,
      ang:Math.atan((jd - hE) / S) * 180 / Math.PI, margin, cheek, embed, N:sp + nailL + 8, J:sp,
      ok:hE > 0 && hE < jd && embed > 1 && margin > 0.4 && cheek > 0.4 && holeD * 2 < S - 2 * c};
  }
  function pieces(P, D) {
    const {c, jw, jd, xL, xR, Ly, hE, zDown, zUp, yDn0, yDn1, yUp0, yUp1, xa, xb, holeD, ns, r, hs, nails, N, J} = D;
    const out = [], put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0, 0, 0], stage, explode});
    const add = (g, x0, x1, ya, yb, za, zb) => { if (x1 > x0 + .02 && yb > ya + .02 && zb > za + .02) g.push(box(x0, x1, ya, yb, za, zb)); };
    function joistGeos(x0, x1, holes) {
      const g = [], hs = holes.map(h => ({y0:h.y - r, y1:h.y + r, z0:h.z - r, z1:h.z + r})).sort((a, b) => a.y0 - b.y0);
      let y = -Ly / 2;
      for (const h of hs) { add(g, x0, x1, y, h.y0, 0, jd); add(g, x0, x1, h.y0, h.y1, 0, h.z0); add(g, x0, x1, h.y0, h.y1, h.z1, jd); y = h.y1; }
      add(g, x0, x1, y, Ly / 2, 0, jd); return g;
    }
    function stripGeos(zTop, yA, yB, zL, zR) {
      const g = [], yc = (yA + yB) / 2;
      const emit = (x0, x1, ya, yb, poly) => { if (x1 > x0 + .02 && yb > ya + .02) g.push(xz(poly, ya, yb)); };
      const full = (x0, x1, ya, yb) => { const a = zTop(x0), b = zTop(x1); emit(x0, x1, ya, yb, [[x0, a - hE], [x1, b - hE], [x1, b], [x0, a]]); };
      const holed = (x0, x1, zc) => {
        full(x0, x1, yA, yc - r); full(x0, x1, yc + r, yB);
        const a = zTop(x0), b = zTop(x1), z0 = zc - r, z1 = zc + r;
        emit(x0, x1, yc - r, yc + r, [[x0, a - hE], [x1, b - hE], [x1, z0], [x0, z0]]);
        emit(x0, x1, yc - r, yc + r, [[x0, z1], [x1, z1], [x1, b], [x0, a]]);
      };
      holed(xa, xa + holeD, zL); full(xa + holeD, xb - holeD, yA, yB); holed(xb - holeD, xb, zR); return g;
    }
    const zc = (zTop, x) => zTop(x) - hE / 2;
    put(1, 'joist', joistGeos(xL - jw, xL, nails.filter(n => n.dir < 0)), 0, [0, 0, 0]);
    put(2, 'neighbour', joistGeos(xR, xR + jw, nails.filter(n => n.dir > 0)), 2, [J, 0, 0]);
    put(3, 'down strip', stripGeos(zDown, yDn0, yDn1, zc(zDown, xa), zc(zDown, xb)), 1, [0, -Ly, 0]);
    put(3, 'up strip', stripGeos(zUp, yUp0, yUp1, zc(zUp, xa), zc(zUp, xb)), 1, [0, Ly, 0]);
    for (const [i, n] of nails.entries()) {
      const x0 = Math.min(n.xTip, n.xHeadOut), x1 = Math.max(n.xTip, n.xHeadOut);
      const h0 = Math.min(n.xHeadIn, n.xHeadOut), h1 = Math.max(n.xHeadIn, n.xHeadOut);
      put(4, 'nail ' + (i + 1), [box(x0, x1, n.y - ns, n.y + ns, n.z - ns, n.z + ns), box(h0, h1, n.y - hs, n.y + hs, n.z - hs, n.z + hs)], 0, [n.dir * N, 0, 0]);
    }
    return out;
  }
  function elevation(svg, P, D) {
    const {xL, xR, jw, jd, hE, zDown, zUp, xa, xb, ns, hs, nails} = D, o = [];
    const poly = (a, tok) => o.push(`<polygon points="${a.map(([x, z]) => x.toFixed(2) + ',' + (-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rc = (x, X, z, Z, tok) => poly([[x, z], [X, z], [X, Z], [x, Z]], tok);
    const arm = zTop => { const a = zTop(xa), b = zTop(xb); poly([[xa, a - hE], [xb, b - hE], [xb, b], [xa, a]], '--p5'); };
    rc(xL - jw, xL, 0, jd, '--p3'); rc(xR, xR + jw, 0, jd, '--p4'); arm(zUp); arm(zDown);
    for (const n of nails) {
      rc(Math.min(n.xTip, n.xHeadOut), Math.max(n.xTip, n.xHeadOut), n.z - ns, n.z + ns, '--p6');
      rc(Math.min(n.xHeadIn, n.xHeadOut), Math.max(n.xHeadIn, n.xHeadOut), n.z - hs, n.z + hs, '--p6');
    }
    const ax = xL - jw / 2;
    o.push(`<path d="M${ax.toFixed(2)},${(-jd - 14).toFixed(2)}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".35"/>`);
    o.push(`<text x="${(xL - jw).toFixed(1)}" y="7" font-size="2.6">Load ↓ on the near joist · the falling diagonal bears on the joist sides</text>`);
    svg.setAttribute('viewBox', `${(xL - jw - 6).toFixed(1)} ${(-jd - 20).toFixed(1)} ${(xR + jw - (xL - jw) + 14).toFixed(1)} ${(jd + 32).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  Atlas.run({
    title:'Cross-bridging between joists', eyebrow:'design-library / joinery / cross-bridging',
    blurb:'Two floor joists with a pair of light strips nailed between them in an X, each from the top of one to the foot of the other. A point load on one joist reaches its neighbour through the diagonal that shortens.',
    meta:[['Index', 'A10-09'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XI detail K'], ['Sizes', '2×10 at 16 in, 1×3 strips — dressed sizes of that standard, typical']],
    how:[
      'For a joisted floor. A point load pushes one joist down. The strip from that joist’s top to the next joist’s foot shortens, and its cut ends bear on the joists’ sides — that is the load path. The crossing strip and the nails keep the pair in place and hold both joists upright against twisting. The nails do not carry the load.',
      'The joists are already up. Each strip is cut with plumb ends, one end at a top edge and the other at a foot, and the two sit side by side along the joist so they cross without cutting each other. One nail at each end goes through the joist into the end of the strip. Explode reverses it: nails draw out, the strips slide out along the joists, the far joist moves aside.',
      'Plate XI detail K of the National Lumber Manufacturers Association’s <i>House Framing Details</i> (7th ed., 1929) draws this among the joist details. The row allows 1×3 or 2×2; this page is the 1×3. A 2×10 is 1⅝ by 9½ and a 1×3 is 25/32 by 2⅝, the dressed sizes of that standard, at 4 mm to the inch — typical, not scaled off the plate. Rows no more than 8 ft apart are the rule; one crossing is drawn.',
      'Cut the ends plumb to the joist, not square to the strip, or the end bears on a corner. Keep the nail off the edges of the strip: the wood beside it is about a millimetre at this scale, and the readout warns. That is where a nail splits the end of a 1×.',
      'Print both joists on a side face, both strips on the broad face, and the nails lengthwise. The strip is the thin part. Each nail hole is a real square tunnel, open at the end of the strip and through the joist.',
      'Near joist --p3 Overture red PETG; far joist --p4 Overture white PETG; strips --p5 Overture green PETG; nails --p6 Anycubic translucent purple PETG. Four colours: the loaded joist, its neighbour, the pair of strips, the nails.'],
    public:{
      title:'Cross-bridging between joists', eyebrow:'Moraine Works / joinery / Cross-bridging',
      blurb:'A pair of light strips nailed in an X between two floor joists, each running from the top of one joist to the foot of the other, so a load on one joist is shared with the next.',
      meta:[['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate XI detail K'], ['Sizes', '2×10 joists at 16 in, 1×3 strips, dressed sizes of that standard']],
      how:[
        'Cross-bridging is a pair of light strips nailed in an X between two floor joists. Each strip runs from the top edge of one joist to the bottom edge of the other, and the ends are cut to lie flat against the joists’ sides.',
        'A load on one joist is shared with the joist beside it. The strip that runs down from the loaded joist’s top to the neighbour’s foot is squeezed, and it stops against those two side faces. The other strip, and a nail through each end, hold the X in place and keep the joists from twisting.',
        'The two strips sit side by side along the joists, so they cross without cutting each other and without notching the joists. The ends simply bear. One nail at each end is driven through the joist into the end of the strip.',
        'National Lumber Manufacturers Association, House Framing Details, 7th edition, 1929, plate XI detail K. Drawn here as 1×3 strips between 2×10 joists at 16 in on centre, at the dressed sizes then in use. One crossing is shown; the rows repeat along the joists.',
        'Explode draws the nails out, slides the two strips off along the joists, then moves one joist aside. The other stays. Print the joists on a side face, the strips on the broad face, and the nails lengthwise.']},
    params:P, controls:[
      {key:'space', label:'Spacing', min:12, max:24, step:1, unit:' in', note:'Rebuilds. Centre to centre of the joists. Wider flattens the X; both ends still meet a top and a foot.', affects:'all'},
      {key:'clr', label:'Clearance', min:.05, max:.4, step:.05, unit:' mm', note:'Rebuilds. Gap at each end bearing and around every nail.', affects:'all'}],
    derive, pieces, elevation, elevationBox:'-46 -62 100 100',
    readouts:(P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Strip from horizontal', D.ang.toFixed(1) + '°', D.ok ? 'ok' : 'warn'],
      ['End bearing', D.hE.toFixed(1) + ' mm of ' + D.jd.toFixed(1), D.hE < D.jd ? 'ok' : 'warn'],
      ['Nail embed in the strip', D.embed.toFixed(1) + ' mm', D.embed > 2 ? 'ok' : 'warn'],
      ['Wood beside the nail', D.cheek.toFixed(1) + ' mm', D.cheek < 2 ? 'warn' : 'ok'],
      ['Hole stays inside the strip', D.margin.toFixed(1) + ' mm', D.margin > .5 ? 'ok' : 'warn'],
      ['Assembly order', 'joists set · strips along them · nails driven']],
    works:{stroke:'explode', touch:[['down strip', 'joist'], ['down strip', 'neighbour'], ['up strip', 'joist'], ['up strip', 'neighbour'], ['nail 1', 'joist'], ['nail 1', 'down strip'], ['nail 4', 'neighbour'], ['nail 4', 'up strip']],
      moves:['down strip', 'up strip', 'neighbour', 'nail 1', 'nail 2', 'nail 3', 'nail 4'], stays:['joist']},
    parts:[
      {n:1, name:'joist', tok:'--p3', qty:1, status:'design'}, {n:2, name:'neighbour joist', tok:'--p4', qty:1, status:'design'},
      {n:3, name:'bridging strips', tok:'--p5', qty:2, status:'design'}, {n:4, name:'nails', tok:'--p6', qty:4, status:'design'}],
    view:(P, D) => ({center:[0, 0, D.jd * .42], span:1.2 * Math.hypot(D.sp + D.jw, D.Ly, D.jd), theta:-.75, phi:1.05})
  });
})();
