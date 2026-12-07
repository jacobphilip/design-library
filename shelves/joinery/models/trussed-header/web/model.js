// A10-18 · Trussed header over a wide opening. ✅ NLMA, House Framing Details, 7th ed. 1929, plate XVI.
// In-plane reading: doubled 2×4 trimmers, double 2×8 header on their tops (the plate says only “double 2x” — 2×8 is the choice),
// one 2×4 brace each side, a center stud, and a cripple each side cut in two where the brace passes. Plate opening is about 6 ft;
// coupon clear span defaults to 24 in and jambs are 6 in stubs, under a single 2×4 plate. Typical 1929 dressed sizes, not measured
// sticks, at sc = 4 mm/in (2×4 = 1⅝×3⅝, 2×8 = 1⅝×7½). Brace foot level on the header, head plumb on the center stud. Nails omitted
// (bearing is the point); no pegs. Every bearing face 0.20 mm apart; the brace void is two blocks, no CSG.
// LOAD −z: plate → center stud. Its side faces stop the brace heads; feet stop on the header top over the jambs; header ends stop
// on the jamb tops. The header ties the feet. Plate STAYS — cripples cannot rise through it. Explode: braces +y out of the wall;
// studs above the header +y then +z; header +z; jambs ±x. Span, angle, scale and clearance rebuild; Explode is rigid motion.
(function () {
  const A = Atlas, P = {sc:4, span:24, stub:6, bay:16, ang:42, t:1.625, wall:3.625, hd:7.5, clr:.2, open:0};
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const xz = (pts, y, Y) => A.extrude(A.poly(pts), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  function derive(P) {
    const k = P.sc, c = P.clr, t = P.t * k, w = P.wall * k, hd = P.hd * k, bay = P.bay * k, open = P.span * k;
    const xJ = -open / 2, xOuter = xJ - 2 * t - c, x0 = xJ - 2 * t, xHead = -t / 2 - c;
    const zJ = P.stub * k, zH0 = zJ + c, zH = zH0 + hd, z0 = zH + c, zP = zH + c + bay, limit = bay - c - 1.5;
    const rise = a => { const s = Math.sin(a), x1 = x0 + t / s, run = xHead - x1; return run < 4 ? 1e9 : run * Math.tan(a) + t / Math.cos(a); };
    let th = P.ang * Math.PI / 180, eased = false;
    if (rise(th) > limit) { eased = true; let lo = 26 * Math.PI / 180, hi = th; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (rise(m) <= limit) lo = m; else hi = m; } th = lo; }
    const tan = Math.tan(th), x1 = x0 + t / Math.sin(th), run = xHead - x1, zBot = z0 + run * tan, zTop = zBot + t / Math.cos(th);
    const xLo = x1 + (c + 2.4) / tan, xHi = Math.min(xHead - t - c, x0 - t + (zP - z0 - 2 * c - 2.4) / tan);
    const xc = xHi > xLo ? (xLo + xHi) / 2 : x1 + Math.max(0, xHead - x1 - t) * 0.45;
    const zLo = z0 + (xc - x1) * tan - c, zHi = z0 + (xc + t - x0) * tan + c;
    return {k, c, t, w, xJ, xOuter, x0, x1, xHead, zJ, zH0, zH, z0, zP, zBot, zTop, xc, zLo, zHi, y0:-(2 * t + c) / 2,
      yClear:w + 8, yBrace:2 * w + 16, zLift:(zP - zH) * 0.42, zUp:(zP - zH) * 0.55, xPart:3 * t, eased,
      footOn:x1 <= xJ - c + 1e-6 && x0 >= xOuter - 1e-6, lowWood:zLo - (zH + c), upWood:(zP - c) - zHi,
      ang:th * 180 / Math.PI, headGap:(zP - c) - zTop, bear:2 * t + c, inWall:w - (2 * t + c), top:zP + t, wide:-(xOuter - t)};
  }
  function pieces(P, D) {
    const {c, t, w, xJ, xOuter, x0, x1, xHead, zJ, zH0, zH, z0, zP, zBot, zTop, xc, zLo, zHi, y0, yClear, yBrace, zLift, zUp, xPart} = D;
    const out = [], put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0, 0, 0], stage, explode});
    const stay = [0, 0, 0], jamb = (x, X) => box(x, X, -w / 2, w / 2, 0, zJ), stud = (x, X, z, Z) => box(x, X, -w / 2, w / 2, z, Z);
    put(1, 'top plate', [box(xOuter - t, -(xOuter - t), -w / 2, w / 2, zP, zP + t)], 0, stay);
    put(2, 'left jambs', [jamb(xOuter, xOuter + t), jamb(xJ - t, xJ)], 3, [-xPart, 0, 0]);
    put(2, 'right jambs', [jamb(-xJ, -xJ + t), jamb(-xOuter - t, -xOuter)], 3, [xPart, 0, 0]);
    put(3, 'header', [box(xOuter, -xOuter, y0, y0 + t, zH0, zH), box(xOuter, -xOuter, y0 + t + c, y0 + 2 * t + c, zH0, zH)], 2, [0, 0, zLift]);
    const crips = [];
    const addC = (x, X) => { if (zLo > zH + c + 0.4) crips.push(stud(x, X, zH + c, zLo)); if (zP - c > zHi + 0.4) crips.push(stud(x, X, zHi, zP - c)); };
    addC(xc, xc + t); addC(-xc - t, -xc);
    put(4, 'cripples', crips, 1, [[0, yClear, 0], [0, 0, zUp]]);
    put(5, 'center stud', [stud(-t / 2, t / 2, zH + c, zP - c)], 1, [[0, yClear, 0], [0, 0, zUp]]);
    put(6, 'braces', [xz([[x0, z0], [x1, z0], [xHead, zBot], [xHead, zTop]], -w / 2, w / 2), xz([[-x0, z0], [-xHead, zTop], [-xHead, zBot], [-x1, z0]], -w / 2, w / 2)], 0, [0, yBrace, 0]);
    return out;
  }
  function elevation(svg, P, D) {
    const {c, t, xJ, xOuter, x0, x1, xHead, zJ, zH0, zH, z0, zP, zBot, zTop, xc, zLo, zHi, top, wide} = D, o = [];
    const poly = (a, tok) => o.push(`<polygon points="${a.map(([x, z]) => x.toFixed(2) + ',' + (-z).toFixed(2)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    const rc = (x, X, z, Z, tok) => poly([[x, z], [X, z], [X, Z], [x, Z]], tok);
    rc(xOuter - t, wide, zP, top, '--p3');
    rc(xOuter, xOuter + t, 0, zJ, '--p4'); rc(xJ - t, xJ, 0, zJ, '--p4'); rc(-xJ, -xJ + t, 0, zJ, '--p4'); rc(-xOuter - t, -xOuter, 0, zJ, '--p4');
    rc(xOuter, -xOuter, zH0, zH, '--p5');
    poly([[x0, z0], [x1, z0], [xHead, zBot], [xHead, zTop]], '--p7'); poly([[-x0, z0], [-xHead, zTop], [-xHead, zBot], [-x1, z0]], '--p7');
    const crip = (x, X) => { if (zLo > zH + c) rc(x, X, zH + c, zLo, '--p6'); if (zHi < zP - c) rc(x, X, zHi, zP - c, '--p6'); };
    crip(xc, xc + t); crip(-xc - t, -xc); rc(-t / 2, t / 2, zH + c, zP - c, '--p1');
    o.push(`<path d="M0,${(-top - 14).toFixed(2)}v8m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".35"/>`);
    o.push(`<text x="${(xOuter - t).toFixed(1)}" y="8" font-size="2.5">Load ↓ plate → center stud → brace heads → header top → jamb tops</text>`);
    svg.setAttribute('viewBox', `${(xOuter - t - 6).toFixed(1)} ${(-top - 20).toFixed(1)} ${(2 * wide + 12).toFixed(1)} ${(top + 34).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title:'Trussed header for a wide opening', eyebrow:'design-library / joinery / trussed-header',
    blurb:'Over a wide opening in a stud wall, a double header sits on doubled jamb studs and two braces rise from its ends to a stud under the middle of the plate, so the load crosses in the braces and the header does not span alone.',
    meta:[['Index', 'A10-18'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XVI — framing for a wide opening'], ['Sizes', '2×4 wall, double 2×8 header — dressed sizes of that standard, typical']],
    how:[
      'For a wide opening in a bearing wall or partition. Weight comes down the plate into the center stud. The stud’s sides stop the brace heads, the brace feet stop on the header over the doubled jambs, and the header ends stop on the jamb tops. The header also ties the two feet so they do not spread. It still carries bending; the braces are why it need not span the opening alone. Nothing here holds the frame down — nails would, and they are left out.',
      'The doubled jambs stand, the two header plies go on their tops, the center stud and the side studs stand on the header up to the plate, and each brace is cut level at the foot and plumb at the head and set between. A brace fills the wall, so the side stud is two blocks with the brace between them. Explode runs the raising backwards: braces out of the wall, studs clear of the plate and up, header up off the jambs, jambs apart. The plate stays.',
      '<a href="' + src + '">House Framing Details</a> (National Lumber Manufacturers Association, 7th ed., 1929), plate XVI, draws this beside the ordinary double header used for a narrower opening. The book’s opening is about 6 ft; this page shortens the clear span to 24 in, and the jambs are stubs, so the truss can be printed. A 2×4 is 1⅝ by 3⅝ and a 2×8 is 1⅝ by 7½, the dressed sizes then in use, at 4 mm to the inch — typical, not scaled off a stick. The 2×8 depth is the choice; the plate says only “double 2x”.',
      'Keep the brace foot over the doubled studs and the head short of the plate, or the head bears on the plate instead of the stud and the readout says so. The thin spot is the block of cripple above or below the brace when the angle is flat or the bay is short.',
      'Print the plate on its underside, the header plies and the studs on a side face, the braces on a side. The two blocks of a cripple are one role: do not join them across the brace.',
      'Plate --p3 Overture red PETG; jamb studs --p4 Overture white PETG; header plies --p5 Overture green PETG; cripples --p6 Anycubic translucent clear PETG; center stud --p1 Anycubic translucent purple PETG; braces --p7 Anycubic translucent grey PETG.'],
    public:{
      title:'Trussed header for a wide opening', eyebrow:'Moraine Works / joinery / Trussed header',
      blurb:'A double header over a wide opening in a stud wall, with a brace from each end up to a stud under the middle of the plate, so the load crosses in the braces.',
      meta:[['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate XVI'], ['Sizes', 'Typical dressed 2×4 wall and a double 2×8 header']],
      how:[
        'A wide opening takes out the studs that would have carried the wall. A double header spans it and sits on a doubled stud at each jamb. Two braces rise from the ends of that header, over the jamb studs, to a stud standing at the middle under the plate. Together they are a truss: the load does not all bend the header.',
        'Weight on the plate comes down the center stud. The stud’s sides stop the brace heads. Each brace foot stops on top of the header, and the header’s ends stop on top of the jamb studs. Because the header runs from foot to foot, it also keeps the feet from spreading. The page shows that path and the fit, not a span rating.',
        'The braces lie in the wall, the same thickness as the studs. Each side stud is therefore two blocks, one standing on the header and one reaching the plate, with the brace passing between them. The foot of a brace is cut level; the head is cut plumb against the center stud.',
        'Drawn from <a href="' + src + '">House Framing Details</a> (1929), plate XVI, the wide-opening detail. Sections are the dressed sizes of that standard — a 2×4 is 1⅝ by 3⅝, and the header plies are 2×8 — typical, not taken from one measured stick. The printed opening is shortened from the plate’s six feet so the truss stays readable; the jambs are the tops of the opening, not full-height studs.',
        'Explode takes the braces out of the wall, moves the studs above the header clear of the plate and then up, lifts the header off the jambs, and draws the jambs apart. The plate stays. Nails are not shown: they hold the parts together and are not the bearing path. There are no pegs.']},
    params:P, controls:[
      {key:'span', label:'Clear span', min:18, max:28, step:1, unit:' in', note:'Rebuilds. Plate XVI is about 6 ft; this range keeps the brace head under the plate at the default angle.', affects:'all'},
      {key:'ang', label:'Brace angle', min:32, max:60, step:1, unit:'°', note:'Rebuilds. Steeper than the bay allows is eased so the head still stops on the center stud, not the plate.', affects:'all'},
      {key:'sc', label:'Scale', min:3, max:5, step:.25, unit:' mm/in', note:'Rebuilds every dressed section and the span. The clearance stays in millimetres.', affects:'all'},
      {key:'clr', label:'Clearance', min:0, max:.4, step:.05, unit:' mm', note:'Rebuilds. Gap at every bearing face. Zero faces touch.', affects:'all'}],
    derive, pieces, elevation, elevationBox:'-80 -20 160 160',
    readouts:(P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Brace', D.ang.toFixed(1) + '°' + (D.eased ? ' (eased under the plate)' : ''), D.eased ? 'warn' : 'ok'],
      ['Head under the plate', D.headGap.toFixed(1) + ' mm', D.headGap < 1 ? 'warn' : 'ok'],
      ['Foot over the jambs', D.footOn ? 'yes' : 'no — it walks into the opening', D.footOn ? 'ok' : 'warn'],
      ['Header bearing on the jambs', D.bear.toFixed(1) + ' mm', D.bear > 4 ? 'ok' : 'warn'],
      ['Header inside the wall', D.inWall.toFixed(1) + ' mm', D.inWall < 0.3 ? 'warn' : 'ok'],
      ['Cripple below the brace', D.lowWood.toFixed(1) + ' mm', D.lowWood < 2 ? 'warn' : 'ok'],
      ['Cripple above the brace', D.upWood.toFixed(1) + ' mm', D.upWood < 2 ? 'warn' : 'ok'],
      ['Assembly order', 'jambs · header ↓ · studs ↓ · braces in; plate stays']],
    works:{stroke:'explode', touch:[['header', 'left jambs'], ['header', 'right jambs'], ['center stud', 'header'], ['braces', 'header'], ['braces', 'center stud'], ['cripples', 'header'], ['top plate', 'center stud']],
      moves:['braces', 'cripples', 'center stud', 'header', 'left jambs', 'right jambs'], stays:['top plate']},
    parts:[
      {n:1, name:'top plate', tok:'--p3', qty:1, status:'design'}, {n:2, name:'jamb studs', tok:'--p4', qty:4, status:'design'},
      {n:3, name:'header plies', tok:'--p5', qty:2, status:'design'}, {n:4, name:'cripples', tok:'--p6', qty:2, status:'design'},
      {n:5, name:'center stud', tok:'--p1', qty:1, status:'design'}, {n:6, name:'braces', tok:'--p7', qty:2, status:'design'}],
    view:(P, D) => ({center:[0, D.w * 0.2, D.top * 0.42], span:0.95 * Math.hypot(2 * D.wide, 3 * D.w, D.top), theta:-0.6, phi:1.02})
  });
})();
