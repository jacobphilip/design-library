// A10-19 · Studs at a partition corner. ✅ NLMA, House Framing Details, 7th ed. 1929, plate XVI bottom.
// A 2×4 partition meets a 2×4 wall on a sole. Reading of the three isometrics: (1) two wall studs 2 in
// apart, blocks in the space, the end stud centred against the pair — 2 in is narrower than 3⅝, so it
// bears on them, not in the gap; (2) two wall studs turned flat, the end stud against them; (3) one wall
// stud and a 2×6 nailer across its inside face. The plate's 1×6 is that nailer, thinner; not drawn.
// Sizes typical, not measured, sc=4 mm/in: 2×4=1⅝×3⅝, 2×6=1⅝×5⅝. LOAD −z stops on the sole top.
// Nails fix the end stud; the ears take the wall's lath, the end stud's edges the partition's. No pegs.
// Faces 0.20 apart; nail holes are voids. Explode: lath off, nails +y, end stud +y, blocks up or the
// nailer +y, wall studs up. Sole stays. Choice and clearance rebuild. Lath is ¼×1½, a few strips.
(function () {
  const A = Atlas, P = {sc:4, method:1, t:1.625, w:3.625, w6:5.625, space:2, stud:14, sole:4, run:8,
    lathT:.25, lathW:1.5, nailD:.131, nailL:2.5, head:2.2, embed:.8, clr:.2};
  const add = (g, x, X, y, Y, z, Z) => { if (X > x + .02 && Y > y + .02 && Z > z + .02) g.push(A.cube(X - x, Y - y, Z - z, x, y, z)); };
  const box = (x, X, y, Y, z, Z) => { const g = []; add(g, x, X, y, Y, z, Z); return g[0]; };
  function bands(x0, x1, y0, y1, z0, z1, holes, yA, yB) {
    const g = [], hs = holes.slice().sort((a, b) => a.z - b.z); let z = z0;
    if (yA > y0 + .02) add(g, x0, x1, y0, yA, z0, z1);
    for (const h of hs) {
      const za = h.z - h.r, zb = h.z + h.r;
      add(g, x0, x1, yA, yB, z, za); add(g, x0, h.x - h.r, yA, yB, za, zb); add(g, h.x + h.r, x1, yA, yB, za, zb); z = zb;
    }
    add(g, x0, x1, yA, yB, z, z1); return g;
  }
  function derive(P) {
    const k = P.sc, c = P.clr, T = P.t * k, W = P.w * k, W6 = P.w6 * k, gap = P.space * k, sH = P.stud * k, m = P.sole * k, run = P.run * k;
    const zS = T + c, zTop = zS + sH, lt = P.lathT * k, lw = P.lathW * k, ns = P.nailD * k / 2, r = ns + c, hs = ns * P.head, ht = ns * 2, embed = P.embed * k, mth = P.method | 0;
    let studs, blocks = [], nailer = null, px0, px1, py0, py1, faceY;
    if (mth === 1) {
      studs = [[0, T, 0, W], [T + gap, T + gap + T, 0, W]];
      const bh = W, x0 = T + c, x1 = T + gap - c; blocks = [[x0, x1, 0, W, zS, zS + bh], [x0, x1, 0, W, zTop - bh, zTop]];
      const cx = T + gap / 2; px0 = cx - W / 2; px1 = cx + W / 2; py0 = W + c; py1 = py0 + T; faceY = W;
    } else if (mth === 2) {
      studs = [[0, W, W - T, W], [W + c, 2 * W + c, W - T, W]];
      const cx = W + c / 2; px0 = cx - W / 2; px1 = cx + W / 2; py0 = W + c; py1 = py0 + T; faceY = W;
    } else {
      studs = [[-T / 2, T / 2, 0, W]]; const nz0 = zS + (sH - W6) / 2;
      nailer = {x0:-W6 / 2, x1:W6 / 2, y0:W + c, y1:W + c + T, z0:nz0, z1:nz0 + W6};
      px0 = -W / 2; px1 = W / 2; py0 = nailer.y1 + c; py1 = py0 + T; faceY = nailer.y1;
    }
    const zs = [zS + sH * .38, zS + sH * .62], nails = [];
    const push = (x, z, cheek) => nails.push({x, z, yFace:faceY, cheek});
    if (mth === 3) { push(px0 + (px1 - px0) * .35, zs[0], Math.min((px1 - px0) * .15, W6 / 2 - Math.abs(px0 + (px1 - px0) * .35)) - r); push(px0 + (px1 - px0) * .65, zs[1], Math.min((px1 - px0) * .15, W6 / 2 - Math.abs(px0 + (px1 - px0) * .65)) - r); }
    else studs.forEach((s, i) => { const u = Math.max(s[0], px0), v = Math.min(s[1], px1); push((u + v) / 2, zs[i], (v - u) / 2 - r); });
    nails.forEach(n => { n.r = r; n.si = mth === 3 ? -1 : studs.findIndex(s => n.x > s[0] && n.x < s[1]); });
    const ears = mth === 3 ? [[nailer.x0 + c, px0 - c], [px1 + c, nailer.x1 - c]] : [[studs[0][0] + c, px0 - c], [px1 + c, studs[studs.length - 1][1] - c]];
    const ear = mth === 3 ? (W6 - W) / 2 : Math.min(px0 - studs[0][0], studs[studs.length - 1][1] - px1);
    const xs = studs.flatMap(s => [s[0], s[1]]).concat([px0, px1], nailer ? [nailer.x0, nailer.x1] : []);
    const xMin = Math.min(...xs) - m, xMax = Math.max(...xs) + m, ySole1 = py1 + run, behind = (mth === 1 ? W : T) - embed - c;
    const yTip = faceY - embed, outP = T + W + 8, outN = (py1 + outP) - yTip + ht + 8, outL = outN + (py1 + c + ht - yTip) + 8, outBack = T + 8, outZ = sH * .6;
    const lz = mth === 3 ? [nailer.z0 + 1.2, nailer.z1 - lw - 1.2] : [zS + 8, zTop - lw - 8];
    return {k, c, T, W, W6, sH, zS, zTop, lt, lw, ns, r, hs, ht, embed, mth, studs, blocks, nailer, px0, px1, py0, py1, faceY, nails, ears, ear, xMin, xMax, ySole1, behind, outP, outN, outL, outBack, outZ, lz, run,
      cheek:Math.min(...nails.map(n => n.cheek)), blockGap:blocks.length ? blocks[1][4] - blocks[0][5] : 1, onNailer:mth !== 3 || (zs[0] - r > nailer.z0 && zs[1] + r < nailer.z1)};
  }
  function pieces(P, D) {
    const {T, W, zS, zTop, studs, blocks, nailer, px0, px1, py0, py1, nails, ns, hs, ht, embed, c, xMin, xMax, ySole1, lt, lw, ears, lz, outP, outN, outL, outBack, outZ} = D, out = [];
    const put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0, 0, 0], stage, explode});
    put(1, 'sole', [box(xMin, xMax, 0, W, 0, T), box(px0, px1, W + c, ySole1, 0, T)], 0, [0, 0, 0]);
    const sg = [];
    studs.forEach((s, i) => { const mine = nails.filter(n => n.si === i); sg.push(...(mine.length ? bands(s[0], s[1], s[2], s[3], zS, zTop, mine, s[3] - embed - c, s[3]) : [box(s[0], s[1], s[2], s[3], zS, zTop)])); });
    put(2, 'wall stud', sg, 4, [0, 0, outZ]);
    if (blocks.length) put(3, 'block', blocks.map(b => box(b[0], b[1], b[2], b[3], b[4], b[5])), 3, [0, 0, outZ]);
    if (nailer) put(3, 'nailer', bands(nailer.x0, nailer.x1, nailer.y0, nailer.y1, nailer.z0, nailer.z1, nails, nailer.y1 - embed - c, nailer.y1), 3, [0, outBack, 0]);
    put(4, 'partition end stud', bands(px0, px1, py0, py1, zS, zTop, nails, py0, py1), 2, [0, outP, 0]);
    const face = D.faceY, yL = py0 + 2, yL1 = py1 - c;
    ears.forEach((e, i) => put(5, i ? 'wall lath right' : 'wall lath left', lz.map(z => box(e[0], e[1], face + c, face + c + lt, z, z + lw)), 0, [0, outL, 0]));
    put(5, 'partition lath -x', lz.map(z => box(px0 - c - lt, px0 - c, yL, yL1, z, z + lw)), 0, [-outL, 0, 0]);
    put(5, 'partition lath +x', lz.map(z => box(px1 + c, px1 + c + lt, yL, yL1, z, z + lw)), 0, [outL, 0, 0]);
    put(6, 'nail', nails.flatMap(n => { const yTip = n.yFace - embed, yHead = py1 + c; return [box(n.x - ns, n.x + ns, yTip, yHead, n.z - ns, n.z + ns), box(n.x - hs, n.x + hs, yHead, yHead + ht, n.z - hs, n.z + hs)]; }), 1, [0, outN, 0]);
    return out;
  }
  function elevation(svg, P, D) {
    const {W, T, zS, zTop, studs, blocks, nailer, px0, px1, py0, py1, nails, ns, hs, ht, c, xMin, xMax, ySole1, lt, lw, ears, lz, faceY, embed, mth} = D, o = [];
    const rc = (x, X, y, Y, tok) => { if (X > x + .02 && Y > y + .02) o.push(`<rect x="${x.toFixed(2)}" y="${(-Y).toFixed(2)}" width="${(X - x).toFixed(2)}" height="${(Y - y).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`); };
    rc(xMin, xMax, 0, W, '--p3'); rc(px0, px1, W + c, ySole1, '--p3');
    studs.forEach(s => rc(s[0], s[1], s[2], s[3], '--p4'));
    blocks.forEach(b => rc(b[0], b[1], b[2], b[3], '--p5'));
    if (nailer) rc(nailer.x0, nailer.x1, nailer.y0, nailer.y1, '--p5');
    rc(px0, px1, py0, py1, '--p6');
    ears.forEach(e => lz.forEach(z => rc(e[0], e[1], faceY + c, faceY + c + lt, '--p1')));
    rc(px0 - c - lt, px0 - c, py0 + 2, py1 - c, '--p1'); rc(px1 + c, px1 + c + lt, py0 + 2, py1 - c, '--p1');
    nails.forEach(n => rc(n.x - hs, n.x + hs, py1 + c, py1 + c + ht, '--p7'));
    const ox = xMax + 16, rz = (y, Y, z, Z, tok) => o.push(`<rect x="${(ox + y).toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(Y - y).toFixed(2)}" height="${(Z - z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    rz(0, W, 0, T, '--p3'); rz(W + c, ySole1, 0, T, '--p3');
    const s = studs[0]; rz(s[2], s[3], zS, zTop, '--p4');
    if (nailer) rz(nailer.y0, nailer.y1, nailer.z0, nailer.z1, '--p5');
    rz(py0, py1, zS, zTop, '--p6');
    const n = nails[0], yTip = n.yFace - embed, yHead = py1 + c;
    rz(yTip, yHead, n.z - ns, n.z + ns, '--p7'); rz(yHead, yHead + ht, n.z - hs, n.z + hs, '--p7');
    const ax = ox + (py0 + py1) / 2;
    o.push(`<path d="M${ax.toFixed(1)},${(-zTop - 13).toFixed(1)}v9m-2,-3l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".35"/>`);
    o.push(`<text x="${xMin.toFixed(1)}" y="${(W + 9).toFixed(1)}" font-size="2.6" fill="var(--ink)">Plan ${mth === 1 ? '1 — studs 2 in apart, blocks between, end stud against the pair' : mth === 2 ? '2 — two studs flat, end stud against them' : '3 — one stud, 2×6 nailer across the back'}. Section: load ↓ feet on the sole.</text>`);
    svg.setAttribute('viewBox', `${(xMin - 4).toFixed(1)} ${(-ySole1 - 8).toFixed(1)} ${(ox + ySole1 - xMin + 14).toFixed(1)} ${(ySole1 + zTop + 28).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title:'Studs at a partition corner', eyebrow:'design-library / joinery / partition-corner-studs',
    blurb:'Where a 2×4 partition meets a 2×4 wall, the studs are arranged so both walls have a solid face for the lath, and the partition’s end stud is nailed to the wall. Plate XVI draws three ways.',
    meta:[['Index', 'A10-19'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XVI bottom'], ['Interfaces', 'stud feet on the sole · nails into the backing · lath on the ears and the end stud']],
    how:['For the plaster at a tee. A single stud in the wall gives the partition nothing solid to nail to, and gives the wall’s lath no face beside the tee. Weight comes straight down: every stud’s foot stops on the sole. The nails fix the end stud to the wall. They are not what carries the partition. The ears of backing that stick out past the end stud are what the wall’s lath nails to; the end stud’s edges are what the partition’s lath nails to. Nothing here is a peg.',
      'Three ways, from the bottom of the plate. One: two wall studs with 2 inches clear between them and a block low and a block high in that space; the end stud is centred on the pair and nailed against it. Two: both wall studs turned flat, so the wall is only the thickness of a 2×4 there, and the end stud nailed against their wide face. Three: one ordinary stud with a 2×6 across its inside face, 5⅝ along the wall and 5⅝ tall, and the end stud nailed to that nailer. A 1×6 is the same nailer in a thinner board; this page draws the 2×6.',
      'Raising: the sole, the wall studs, then the blocks dropped in from above or the nailer set on the stud, then the end stud along the partition, then the two nails, then the lath. Explode runs that backwards. Lath comes off, the nails draw out along their shanks, the end stud moves off along the partition, the blocks lift or the nailer comes off, the wall studs lift. The sole stays.',
      '<a href="' + src + '">House Framing Details</a> (1929), plate XVI, is the drawing — three small isometrics and no dimensions. The 2 inch space, the flat pair and the nailer across the back are the reading of those three. Sizes are that book’s dressed sizes and are typical, not a stick that was measured. Studs are a 14 inch coupon, not a story. The nails that would hold the blocks, the nailer to its stud, and the lath are not drawn; the two that fix the end stud are the joint, and each is a real hole.',
      'Print the sole on its bed face, the studs on a side, the blocks and the nailer on a face, the lath flat, the nails lengthwise. The lath is a millimetre thick and the nail shanks are thinner — those are the parts that snap. The half-inch of stud beside each nail in the first method is the thin cheek.',
      'Sole --p3 Overture red PETG; wall studs --p4 Overture white; blocks or nailer --p5 Overture green; end stud --p6 Anycubic translucent clear; lath --p1 Anycubic translucent purple; nails --p7 Anycubic translucent grey. Six colours so the backing that makes the second nailing face stays distinct from the studs it is fixed to.'],
    public:{title:'Studs at a partition corner', eyebrow:'Moraine Works / joinery / Studs at a partition corner',
      blurb:'Where a partition meets a wall, the studs are arranged so the lath of both walls has a solid face, and the partition’s end is nailed to the wall.',
      meta:[['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate XVI'], ['Methods', 'Studs and blocks · two studs flat · stud and nailer']],
      how:['At a tee, one stud in the wall is not enough. The partition needs something solid to nail its end stud to, and each wall needs a face for its lath right up to the corner. These three arrangements, drawn together on one plate, each leave that face on both walls.',
        'One way stands two wall studs two inches apart with a block at the bottom of the space and a block at the top. The partition’s end stud is centred on the pair and nailed against it. Another turns both wall studs flat and nails the end stud to that wide face. The third leaves a single stud and nails a 2×6 across its inside face, wide enough to stick out past the partition on both sides; the end stud nails to the board. A 1×6 is the same board, thinner.',
        'The studs stand on the sole. Their weight stops there. The nails only keep the end stud on the wall. A few strips of lath sit on the ears beside the partition, and on both faces of the end stud, so the nailing surface can be seen.',
        'Drawn from <a href="' + src + '">House Framing Details</a> (1929), plate XVI. The sizes are the dressed sizes of that edition and are typical. The plate is three isometrics and does not dimension the studs; the two-inch space and the nailer are the reading of the drawing. The lath itself is not on the plate — a few strips are added here so the faces show.',
        'Explode takes the lath off, draws the nails out, moves the end stud away along the partition, lifts the blocks or takes the nailer off, then lifts the wall studs. The sole stays. Print the sole on its bed face, the studs on a side, the blocks and the nailer on a face, the lath flat and the nails lengthwise. The page shows the geometry and the fit, not a load rating.']},
    params:P, controls:[
      {type:'choice', key:'form', label:'Method', options:[{label:'1 — studs and blocks', set:{method:1}}, {label:'2 — two studs flat', set:{method:2}}, {label:'3 — stud and 2×6 nailer', set:{method:3}}], note:'Rebuilds. Plate XVI. Blocks in a 2 in space, two studs turned flat, or one stud with a nailer across the back.', affects:'all'},
      {key:'clr', label:'Clearance', min:.05, max:.4, step:.05, unit:' mm', note:'Rebuilds. The gap at the sole, every stud face, the blocks or the nailer, and each nail hole.', affects:'all'}],
    derive, pieces, elevation, elevationBox:'-40 -80 160 150',
    readouts:(P, D) => [['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Nailing ear each side', D.ear.toFixed(1) + ' mm', D.ear < 2 ? 'warn' : 'ok'],
      ['Wood beside the nail', D.cheek.toFixed(1) + ' mm', D.cheek < 1.5 ? 'warn' : 'ok'],
      ['Wood behind the nail', D.behind.toFixed(1) + ' mm', D.behind < 2 ? 'warn' : 'ok'],
      ['Blocks clear of each other', D.mth === 1 ? D.blockGap.toFixed(1) + ' mm' : 'none', D.blockGap > 1 ? 'ok' : 'warn'],
      ['Nails on the nailer', D.onNailer ? 'yes' : 'off the board', D.onNailer ? 'ok' : 'warn'],
      ['Method', D.mth === 1 ? '1 — two studs, 2 in, blocks' : D.mth === 2 ? '2 — two studs flat' : '3 — stud and 2×6 nailer'],
      ['Assembly', 'sole · wall studs · blocks or nailer · end stud · nails · lath']],
    counts:(P, D) => ({2:D.studs.length, 3:D.mth === 1 ? 2 : D.mth === 3 ? 1 : 0, 5:8, 6:D.nails.length}),
    parts:[{n:1, name:'sole', tok:'--p3', qty:1, status:'design'}, {n:2, name:'wall studs', tok:'--p4', qty:2, status:'design'},
      {n:3, name:'blocks or nailer', tok:'--p5', qty:1, status:'design'}, {n:4, name:'partition end stud', tok:'--p6', qty:1, status:'design'},
      {n:5, name:'lath', tok:'--p1', qty:8, status:'design'}, {n:6, name:'nails', tok:'--p7', qty:2, status:'design'}],
    view:(P, D) => ({center:[(D.xMin + D.xMax) / 2, D.W * .9, D.zTop * .38], span:Math.max(D.xMax - D.xMin, D.ySole1, D.zTop) * 1.45, theta:-.75, phi:.95})
  });
})();
