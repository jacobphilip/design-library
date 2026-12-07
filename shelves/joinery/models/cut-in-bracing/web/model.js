// A10-14 · Bracing between studs (cut-in bracing). ✅ NLMA, House Framing Details, 7th ed. 1929, plate XII detail R.
// Three 2×4 studs, 16 in on centre, on a 2×4 sole; two 2×4 braces between them on one line, stepping up.
// Dressed sizes of that standard, typical, not scaled off the plate: 2×4 = 1⅝ × 3⅝, at sc = 4 mm per inch.
// Ends cut PLUMB so the whole end bears on the stud face — a cut square to the brace would meet on a corner.
// LOAD −x: the top racks toward the low end, the braces shorten, and each end stops on the stud face it meets.
// The other way pulls those faces apart. One 8d nail per end only keeps the brace on; it is not the load path.
// On the middle stud each nail sits in the z the other brace does not cover, so it drives from that face.
// Braces are the full 3⅝ wall depth: cut in between the studs, not let into the face (that is A6-04). No pegs.
// Explode: nails out along their shanks (0), both braces out of the wall +y (1), studs up (2). The sole stays.
// Angle and clearance rebuild the geometry; Explode is a rigid motion. Every bearing face and nail hole 0.20 apart.
(function () {
  const A = Atlas, P = {sc:4, space:16, ang:30, t:1.625, d:3.625, nailD:.131, nailL:2.5, head:2.2, below:2, above:2, clr:.2};
  const area = q => { let s = 0; for (let i = 0; i < q.length; i++) { const [a, b] = q[i], [c, d] = q[(i + 1) % q.length]; s += a * d - c * b; } return s / 2; };
  const ccw = q => area(q) < 0 ? q.slice().reverse() : q;
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const xz = (pts, y, Y) => A.extrude(A.poly(ccw(pts)), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  function derive(P) {
    const k = P.sc, c = P.clr, th = P.ang * Math.PI / 180, m = Math.tan(th), co = Math.cos(th);
    const sw = P.t * k, sd = P.d * k, soleH = P.t * k, oc = P.space * k, bt = sw, hE = bt / co;
    const nail = P.nailD * k, nailL = P.nailL * k, ns = nail / 2, r = ns + c, hs = ns * P.head, ht = nail;
    const embed = nailL - sw - c, holeD = embed + c, xRef = sw / 2, zBase = soleH + P.below * k;
    const zBot = x => zBase + m * (x - xRef), zTop = x => zBot(x) + hE;
    const studs = [0, 1, 2].map(i => ({i, x0:i * oc - sw / 2, x1:i * oc + sw / 2}));
    const bays = [0, 1].map(i => ({i, xA:studs[i].x1 + c, xB:studs[i + 1].x0 - c, xFL:studs[i].x1, xFR:studs[i + 1].x0}));
    const zStud0 = soleH + c, zStud1 = zTop(bays[1].xB) + P.above * k, nails = [];
    let cheek = Infinity, fit = embed > 1 && holeD * 2 + 1 < (oc - sw);
    const addNail = (bay, side) => {
      const dir = side === 'L' ? 1 : -1, xF = side === 'L' ? bay.xFL : bay.xFR, xO = xF - dir * sw, xE = xF + dir * c;
      const opp = (side === 'L' && bay.i === 1) || (side === 'R' && bay.i === 0);
      let lo = dir > 0 ? zBot(xE) + m * holeD + r : zBot(xE) + r;
      let hi = dir > 0 ? zTop(xE) - r : zTop(xE) - m * holeD - r;
      if (opp && dir > 0) lo = Math.max(lo, zTop(xO - c) + hs + c);
      if (opp && dir < 0) hi = Math.min(hi, zBot(xO + c) - hs - c);
      lo = Math.max(lo, zStud0 + r + c); hi = Math.min(hi, zStud1 - r - c);
      const zN = hi > lo ? Math.min(hi, Math.max(lo, zBot(xE) + hE / 2)) : (lo + hi) / 2;
      if (!(hi - lo > .05)) fit = false;
      const xIn = xE + dir * embed;
      cheek = Math.min(cheek, (Math.min(zN - ns - zBot(xE), zN - ns - zBot(xIn))) * co, (Math.min(zTop(xE) - zN - ns, zTop(xIn) - zN - ns)) * co);
      nails.push({bay:bay.i, stud:side === 'L' ? bay.i : bay.i + 1, dir, z:zN, xTip:xIn,
        xHeadIn:xO - dir * c, xHeadOut:xO - dir * (c + ht), xHole0:Math.min(xE, xE + dir * holeD), xHole1:Math.max(xE, xE + dir * holeD)});
    };
    for (const bay of bays) { addNail(bay, 'L'); addNail(bay, 'R'); }
    const mid = nails.filter(n => n.stud === 1).sort((a, b) => a.z - b.z);
    if (mid.length === 2 && mid[0].z + r > mid[1].z - r - c) fit = false;
    return {k, c, m, co, sw, sd, soleH, oc, hE, embed, ns, r, hs, zBot, zTop, studs, bays, nails, zStud0, zStud1, cheek, fit,
      soleL:studs[0].x0 - k, soleR:studs[2].x1 + k, outN:nailL + sw + 8, outB:sd + 10, outS:28};
  }
  function pieces(P, D) {
    const {sd, soleH, studs, bays, nails, soleL, soleR, zStud0, zStud1, ns, r, hs, zBot, zTop, outN, outB, outS} = D, out = [];
    const put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0, 0, 0], stage, explode});
    const y0 = -sd / 2, y1 = sd / 2;
    put(1, 'sole plate', [box(soleL, soleR, y0, y1, 0, soleH)], 0, [0, 0, 0]);
    const studG = (s, holes) => {
      const g = [], add = (ya, yb, za, zb) => { if (yb > ya + .02 && zb > za + .02) g.push(box(s.x0, s.x1, ya, yb, za, zb)); };
      let z = zStud0;
      for (const h of holes) { add(y0, y1, z, h.z - r); add(y0, -r, h.z - r, h.z + r); add(r, y1, h.z - r, h.z + r); z = h.z + r; }
      add(y0, y1, z, zStud1); return g;
    };
    for (const s of studs) put(2, 'stud ' + (s.i + 1), studG(s, nails.filter(n => n.stud === s.i).sort((a, b) => a.z - b.z)), 2, [0, 0, outS]);
    const braceG = bay => {
      const g = [], ends = nails.filter(n => n.bay === bay.i).sort((a, b) => a.xHole0 - b.xHole0);
      const emit = (xa, xb, ya, yb, poly) => { if (xb > xa + .02 && yb > ya + .02 && Math.abs(area(poly)) > .02) g.push(xz(poly, ya, yb)); };
      const band = (xa, xb, ya, yb) => emit(xa, xb, ya, yb, [[xa, zBot(xa)], [xb, zBot(xb)], [xb, zTop(xb)], [xa, zTop(xa)]]);
      const holed = h => {
        const xa = h.xHole0, xb = h.xHole1, z0 = h.z - r, z1 = h.z + r, a = zBot(xa), b = zBot(xb);
        band(xa, xb, y0, -r); band(xa, xb, r, y1);
        if (a < z0 - .02 && b < z0 - .02) emit(xa, xb, -r, r, [[xa, a], [xb, b], [xb, z0], [xa, z0]]);
        if (a + D.hE > z1 + .02 && b + D.hE > z1 + .02) emit(xa, xb, -r, r, [[xa, z1], [xb, z1], [xb, b + D.hE], [xa, a + D.hE]]);
      };
      holed(ends[0]); band(ends[0].xHole1, ends[1].xHole0, y0, y1); holed(ends[1]); return g;
    };
    put(3, 'lower brace', braceG(bays[0]), 1, [0, outB, 0]);
    put(3, 'upper brace', braceG(bays[1]), 1, [0, outB, 0]);
    nails.forEach((n, i) => put(4, 'nail ' + (i + 1), [
      box(Math.min(n.xTip, n.xHeadOut), Math.max(n.xTip, n.xHeadOut), -ns, ns, n.z - ns, n.z + ns),
      box(Math.min(n.xHeadIn, n.xHeadOut), Math.max(n.xHeadIn, n.xHeadOut), -hs, hs, n.z - hs, n.z + hs)
    ], 0, [-n.dir * outN, 0, 0]));
    return out;
  }
  function elevation(svg, P, D) {
    const {studs, bays, nails, soleL, soleR, soleH, zStud0, zStud1, zBot, zTop, ns, hs} = D, o = [];
    const poly = (a, tok) => o.push(`<polygon points="${a.map(([x, z]) => x.toFixed(2) + ',' + (-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rc = (x, X, z, Z, tok) => poly([[x, z], [X, z], [X, Z], [x, Z]], tok);
    rc(soleL, soleR, 0, soleH, '--p3');
    for (const s of studs) rc(s.x0, s.x1, zStud0, zStud1, '--p4');
    for (const b of bays) poly([[b.xA, zBot(b.xA)], [b.xB, zBot(b.xB)], [b.xB, zTop(b.xB)], [b.xA, zTop(b.xA)]], '--p5');
    for (const n of nails) {
      rc(Math.min(n.xTip, n.xHeadOut), Math.max(n.xTip, n.xHeadOut), n.z - ns, n.z + ns, '--p6');
      rc(Math.min(n.xHeadIn, n.xHeadOut), Math.max(n.xHeadIn, n.xHeadOut), n.z - hs, n.z + hs, '--p6');
    }
    const zA = zStud1 + 7, xR = studs[2].x1, xL = studs[0].x0;
    o.push(`<path d="M${xR.toFixed(2)},${(-zA).toFixed(2)}H${xL.toFixed(2)}m3.2,-1.6l-3.2,1.6 3.2,1.6" stroke="var(--ink)" fill="none" stroke-width=".35"/>`);
    o.push(`<text x="${soleL.toFixed(1)}" y="8" font-size="2.7" fill="var(--ink)">Racking toward the low end shortens the braces; each end stops on the stud face</text>`);
    svg.setAttribute('viewBox', `${(soleL - 4).toFixed(1)} ${(-zA - 8).toFixed(1)} ${(soleR - soleL + 8).toFixed(1)} ${(zA + 22).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title:'Bracing between studs', eyebrow:'design-library / joinery / cut-in-bracing',
    blurb:'Three studs on a sole plate, with a short piece of the same 2×4 cut in diagonally between each pair and nailed through the stud. The two braces step up in one line and hold the wall against racking.',
    meta:[['Index', 'A10-14'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XII detail R'], ['Sizes', '2×4 at 16 in — dressed size of that standard, typical']],
    how:[
      'For a stud wall sheathed with horizontal boards, which do not themselves keep the wall square. Racking that moves the top toward the low end of the braces shortens them, and each cut end stops on the stud face it bears against. Racking the other way pulls those faces apart. The nails only keep the braces from falling out; they are not the load path. There is no peg.',
      'The studs stand on the sole. Each brace is the full depth of the wall and is set in between the studs, ends cut plumb so the whole end bears — a cut square to the brace would touch on a corner. One nail at each end is driven through the stud into the end grain. On the middle stud the two braces are at different heights, and each nail sits in the part of the end the other brace does not cover, so it can be driven from that face. Explode reverses the order: nails draw out along their shanks, both braces come out of the wall, the studs lift off the sole.',
      'Plate XII detail R of the National Lumber Manufacturers Association’s <a href="' + src + '">House Framing Details</a> (7th ed., 1929) draws three studs and the braces stepping up, and notes that the angle should be not less than 15 nor more than 30 degrees from the horizontal. A 2×4 is 1⅝ by 3⅝, the dressed size of that standard, at 4 mm to the inch — typical, not scaled off the plate. The catalogue’s print line says two studs and one brace; the plate draws the step, so this page has three studs and both braces. Let-in bracing, a board let into the face of the studs, is a different joint.',
      'Cut the ends plumb to the stud, not square to the brace. Keep the nail off the edges of the end: the wood beside it is thin at this scale, and the readout gives the number. One nail per end is drawn; a second would not fit the clear part of the middle stud at 15 degrees. The bearing is the end grain of the brace against the face of the stud.',
      'Print the sole on its bed face, the studs and the braces on a side face, and the nails lengthwise. The brace is the part the nail can split. Each nail hole is a real square tunnel through the stud and into the end of the brace.',
      'Sole --p3 Overture red PETG; studs --p4 Overture white PETG; braces --p5 Overture green PETG; nails --p6 Anycubic translucent purple PETG. Four colours: the plate, the studs, the braces, the nails.'],
    public:{
      title:'Bracing between studs', eyebrow:'Moraine Works / joinery / Bracing between studs',
      blurb:'Short blocks of stud stock set diagonally between the studs of a wall, each end cut to lie flat on the stud and nailed through it, so a wall with horizontal sheathing stays square.',
      meta:[['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate XII detail R'], ['Sizes', '2×4 studs at 16 in on centre, dressed size of that standard']],
      how:[
        'Cut-in bracing is a short piece of the same stock as the studs, set diagonally between two studs. The end is cut to lie flat against the stud, and a nail is driven through the stud into that end. Here three studs stand on a sole plate and the two braces step up in one line, the way the plate draws them.',
        'It is there because horizontal sheathing does not keep a stud wall square. Racking that moves the top of the wall toward the low end of the braces shortens them, and each end stops against the stud face. Racking the other way pulls the ends off those faces. The nails hold the braces in place; they are not what takes the racking.',
        'The braces are the full depth of the studs, so they fill the space between the studs rather than being let into the face. On the middle stud the two ends are at different heights, and each nail is placed where the other brace is not, so it can be driven through from that side. One nail is shown at each end.',
        'National Lumber Manufacturers Association, House Framing Details, 7th edition, 1929, plate XII detail R. The plate says the angle should be not less than 15 nor more than 30 degrees from the horizontal. Studs, sole and braces are 2 by 4 at that book’s dressed size, 1-5/8 by 3-5/8, 16 in on centre — typical sizes, not a particular stick. The page shows the geometry and the fit, not a capacity.',
        'Explode draws the nails out, pulls both braces out of the wall, then lifts the studs off the sole. The sole stays. Print the sole on its bed face, the studs and the braces on a side face, and the nails lengthwise.']},
    params:P, controls:[
      {key:'ang', label:'From horizontal', min:15, max:30, step:1, unit:'°', note:'Rebuilds. The plate allows 15 to 30. Steeper shortens the rise between the two braces and crowds the middle nails.', affects:'all'},
      {key:'clr', label:'Clearance', min:.05, max:.4, step:.05, unit:' mm', note:'Rebuilds. Gap at each end bearing, under each stud, and around every nail.', affects:'all'}],
    derive, pieces, elevation, elevationBox:'-16 -120 160 150',
    readouts:(P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['From horizontal', P.ang.toFixed(0) + '°', 'ok'],
      ['End bearing', D.hE.toFixed(1) + ' mm tall', 'ok'],
      ['Nail embed in the brace', D.embed.toFixed(1) + ' mm', D.embed > 2 ? 'ok' : 'warn'],
      ['Wood beside the nail', D.cheek.toFixed(1) + ' mm', D.cheek < .5 ? 'warn' : 'ok'],
      ['Nails miss the other brace', D.fit ? 'yes' : 'no', D.fit ? 'ok' : 'warn'],
      ['Assembly order', 'sole · studs down · braces in from the side · nails through the studs']],
    works:{stroke:'explode', touch:[['stud 1', 'sole plate'], ['stud 2', 'sole plate'], ['stud 3', 'sole plate'],
      ['lower brace', 'stud 1'], ['lower brace', 'stud 2'], ['upper brace', 'stud 2'], ['upper brace', 'stud 3'],
      ['nail 1', 'stud 1'], ['nail 1', 'lower brace'], ['nail 2', 'stud 2'], ['nail 2', 'lower brace'],
      ['nail 3', 'stud 2'], ['nail 3', 'upper brace'], ['nail 4', 'stud 3'], ['nail 4', 'upper brace']],
      moves:['lower brace', 'upper brace', 'stud 1', 'stud 2', 'stud 3', 'nail 1', 'nail 2', 'nail 3', 'nail 4'], stays:['sole plate']},
    parts:[
      {n:1, name:'sole plate', tok:'--p3', qty:1, status:'design'}, {n:2, name:'studs', tok:'--p4', qty:3, status:'design'},
      {n:3, name:'cut-in braces', tok:'--p5', qty:2, status:'design'}, {n:4, name:'nails', tok:'--p6', qty:4, status:'design'}],
    view:(P, D) => ({center:[(D.soleL + D.soleR) / 2, 0, D.zStud1 * .42], span:1.15 * Math.hypot(D.soleR - D.soleL, D.sd, D.zStud1), theta:-.7, phi:1.05})
  });
})();
