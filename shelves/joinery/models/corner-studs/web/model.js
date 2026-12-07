// A10-10 · Corner studs. ✅ NLMA, House Framing Details, 7th ed. 1929, plate XII, M and N.
// Two 4×6 sills halved on a masonry corner; 2×4s so both interior walls have a nailing face.
// Reading of the isometric (no dimensions on the plate): M — two studs of one wall, face to face,
// and a third of the other wall turned flat so its wide face takes that wall’s lath, set against the inner stud.
// N — a corner stud and one stud each way, spaced by 2 in blocks (chosen so all three still sit on the lap).
// Dressed sizes, typical, at 4 mm/in: 2×4 = 1⅝×3⅝, 4×6 = 3⅝×5⅝; sheathing a typical 1×6, three courses.
// LOAD −z: stud feet stop on the upper sill’s top; the lap seat stops the upper sill; masonry stops the lower sill.
// Every bearing face 0.20 mm; the lap is the void between the two halves. No nails, no pegs — the faces are the point.
// Anchor bolt on the plate is the sill detail, not repeated. Studs are a 20 in coupon, not a story.
// Explode: sheathing outward, then studs and the turned stud or the blocks up. Sills and masonry stay.
// Choice and clearance rebuild the geometry. Blocks are two short pieces in each space, as the plate draws them.
(function () {
  const A = Atlas, P = {sc:4, arr:0, t:1.625, w:3.625, sillW:5.625, sillH:3.625, len:14, stud:20,
    block:2, sheathT:25/32, board:5.5, courses:3, wallH:4, margin:1.25, clr:.2};
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  function derive(P) {
    const k = P.sc, c = P.clr, T = P.t * k, W = P.w * k, H = P.sillH * k, sW = P.sillW * k, L = P.len * k;
    const sh = P.sheathT * k, bw = P.board * k, BL = P.block * k, studH = P.stud * k, m = P.margin * k, zM = P.wallH * k;
    const zBed = zM + c, half = (H - c) / 2, zMid = zBed + half, zTop = zBed + H, zS = zTop + c, arr = P.arr ? 1 : 0;
    const studs = arr ? [[0, W, 0, T], [0, W, T + c + BL + c, T + c + BL + c + T], [W + c + BL + c, W + c + BL + c + T, 0, W]]
      : [[0, W, 0, T], [0, W, T + c, T + c + T]];
    const extra = arr ? [[0, W, T + c, T + c + BL], [W + c, W + c + BL, 0, W]] : [[W + c, W + c + W, T + c, T + c + T]];
    const bz = arr ? [[zS, zS + W], [zS + studH - 2 * W, zS + studH - W]] : [[zS, zS + studH]];
    const yEnd = Math.max(...studs.map(s => s[3]), ...extra.map(s => s[3]));
    return {k, c, T, W, H, sW, L, sh, bw, BL, studH, m, zM, zBed, zMid, zTop, zS, arr, studs, extra, bz, half, yEnd,
      courses: P.courses, onLap: yEnd < sW - .05, blocksClear: !arr || bz[0][1] < bz[1][0] - .5};
  }
  function pieces(P, D) {
    const {c, sW, L, sh, bw, m, zM, zBed, zMid, zTop, zS, studH, studs, extra, bz, arr, courses} = D, out = [];
    const put = (part, tag, geos, stage, explode) => out.push({part, tag, geos, at:[0, 0, 0], stage, explode});
    const up = [0, 0, studH * .85], outX = [-28, 0, 0], outY = [0, -28, 0], stay = [0, 0, 0];
    put(1, 'masonry', [box(-m, L, -m, sW + m, 0, zM), box(-m, sW + m, sW + m, L, 0, zM)], 0, stay);
    put(2, 'lower sill', [box(0, sW, 0, L, zBed, zMid), box(0, sW, sW + c, L, zMid, zTop)], 0, stay);
    put(3, 'upper sill', [box(0, sW + c, 0, sW, zMid + c, zTop), box(sW + c, L, 0, sW, zBed, zTop)], 0, stay);
    const sn = arr ? ['corner stud', 'return stud', 'long-wall stud'] : ['corner stud', 'inner stud'];
    studs.forEach((s, i) => put(4, sn[i], [box(s[0], s[1], s[2], s[3], zS, zS + studH)], 1, up));
    extra.forEach(s => bz.forEach(z => put(5, arr ? 'blocking' : 'turned stud', [box(s[0], s[1], s[2], s[3], z[0], z[1])], 1, up)));
    for (let i = 0; i < courses; i++) {
      const z = zS + i * (bw + c);
      put(6, 'long-wall sheathing', [box(-sh - c, L, -sh - c, -c, z, z + bw)], 0, outY);
      put(6, 'return sheathing', [box(-sh - c, -c, 0, L, z, z + bw)], 0, outX);
    }
    return out;
  }
  function elevation(svg, P, D) {
    const {c, sW, L, sh, m, zM, zBed, zMid, zTop, zS, studH, studs, extra, bz, arr, T, W} = D, o = [];
    const rc = (x, X, y, Y, tok) => { if (X > x + .02 && Y > y + .02) o.push(`<rect x="${x.toFixed(2)}" y="${(-Y).toFixed(2)}" width="${(X - x).toFixed(2)}" height="${(Y - y).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`); };
    rc(-m, L, -m, sW + m, '--p3'); rc(-m, sW + m, sW + m, L, '--p3');
    rc(0, sW, 0, L, '--p4'); rc(0, L, 0, sW, '--p5');
    studs.forEach(s => rc(s[0], s[1], s[2], s[3], '--p6'));
    extra.forEach(s => rc(s[0], s[1], s[2], s[3], '--p1'));
    rc(-sh - c, L, -sh - c, -c, '--p7'); rc(-sh - c, -c, 0, L, '--p7');
    const ox = L + m + 16, yCut = T / 2;
    const rz = (x, X, z, Z, tok) => o.push(`<rect x="${(ox + x).toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(X - x).toFixed(2)}" height="${(Z - z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    rz(-m, L, 0, zM, '--p3'); rz(0, sW, zBed, zMid, '--p4'); rz(sW + c, L, zBed, zTop, '--p5'); rz(0, sW + c, zMid + c, zTop, '--p5');
    const hit = s => s[2] - .01 <= yCut && s[3] + .01 >= yCut;
    studs.forEach(s => { if (hit(s)) rz(s[0], s[1], zS, zS + studH, '--p6'); });
    extra.forEach(s => { if (hit(s)) bz.forEach(z => rz(s[0], s[1], z[0], z[1], '--p1')); });
    const top = zS + studH, ax = ox + W / 2;
    o.push(`<path d="M${ax.toFixed(1)},${(-top - 12).toFixed(1)} v9 m-2,-3 l2,3 2,-3" fill="none" stroke="var(--ink)" stroke-width=".35"/>`);
    o.push(`<text x="${(-m).toFixed(1)}" y="${(m + 8).toFixed(1)}" font-size="2.7" fill="var(--ink)">Plan ${arr ? 'N — three studs, blocks between' : 'M — turned stud against the inner one'}. Section: load ↓ feet on the upper sill, lap on the lower, sill on the wall.</text>`);
    svg.setAttribute('viewBox', `${(-m - sh - 6).toFixed(1)} ${(-top - 18).toFixed(1)} ${(ox + L + m + 12).toFixed(1)} ${(top + m + 32).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title: 'Corner studs', eyebrow: 'design-library / joinery / corner-studs',
    blurb: 'An outside corner of a stick-framed wall: two halved sills on masonry, and studs arranged so the lath of both walls has a solid face to nail to. Plate XII draws two ways.',
    meta: [['Index', 'A10-10'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XII, M and N'], ['Interfaces', 'stud feet on the sill · lap seat · nailing faces inside · sheathing on the outside']],
    how: ['For the plaster at an outside corner. One stud gives only one wall an edge to nail lath to. M puts two studs face to face in one wall and turns a third flat against the inner one, so the other wall gets a wide face. N stands a corner stud and one stud on each wall, with blocks in the gaps, and those faces are the nailers. Weight comes straight down: stud feet on the upper sill, that sill on the lap, the lower sill on the masonry. The lap shoulders stop the sills pulling apart. Nothing here is a peg.',
      'Raising: the lower sill on the wall, the upper sill on the half-lap, the studs on the upper sill — the turned stud set against the inner one, or the blocks dropped into the gaps — then the sheathing on the outside. Explode runs that backwards. Sheathing comes off outward, then the studs and the turned stud or the blocks lift. The sills and the wall stay.',
      'The plate is an isometric and does not dimension the studs, so the plan above is a reading: the pair in M belong to the wall whose outside face is the return, and the turned stud is the wide face for the other wall. The blocks in N are 2 in long so the three studs still stand on the lap, and two high in each space, the way the drawing shows short horizontal blocks rather than a solid filler. Sizes are the dressed sizes of that edition and are typical. The anchor bolt drawn through the lap belongs to the sill and is not repeated. Lath is left off so the faces stay visible; the nails that would hold it are not the point.',
      'Three courses of horizontal sheathing, a typical 1×6, sit on the outside of both walls. Print the sills on the bed face, the studs on a side, the turned stud flat (it is only the thickness of a 2×4), the blocks on a face, the sheathing flat. The half of each sill at the lap is the thin part.',
      'Wall --p3 Overture red PETG; lower sill --p4 Overture white; upper sill --p5 Overture green; studs --p6 Anycubic translucent clear; turned stud or blocking --p1 Anycubic translucent purple; sheathing --p7 Anycubic translucent grey. Six colours so the two sills, the studs and the piece that makes the second nailing face stay distinct.'],
    public: {title: 'Corner studs', eyebrow: 'Moraine Works / joinery / Corner studs',
      blurb: 'Where two stud walls meet on a masonry corner, the studs are arranged so the inside of each wall has a solid face for the lath.',
      meta: [['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate XII, M and N'], ['Arrangements', 'M — two studs and one turned · N — three studs spaced by blocking']],
      how: ['At an outside corner a single stud gives only one wall an edge to nail the lath to. The other wall would end on nothing. These two arrangements, drawn on the same plate, each leave a solid face on both walls.',
        'One way stands two studs face to face in one wall and sets a third, turned flat, against the inner of them. The wide face of that turned stud is what the other wall nails to. The other way stands a stud at the corner and one stud along each wall, with short blocks in the gaps. The blocks space the studs and add face between them.',
        'The studs stand on two sills halved together on the masonry. Weight goes down through the stud feet onto the upper sill, through the lap into the lower sill, and into the wall. The shoulders of the lap stop the sills pulling apart. There is no peg.',
        '<a href="' + src + '">House Framing Details</a> (1929), plate XII, details M and N, is the drawing, including a few courses of horizontal sheathing on the outside. The sizes are the dressed sizes of that edition and are typical. The plate also shows an anchor through the lap; that bolt belongs to the sill, and it is not repeated here. The lath itself is left off so the faces can be seen.',
        'Explode takes the sheathing off outward, then lifts the studs and the turned stud or the blocks. The sills and the masonry stay. Print the sills on the bed face, the studs on a side, the turned stud flat, the blocks on a face and the sheathing flat. The page shows the geometry and the fit, not a load rating.']},
    params: P, controls: [
      {type: 'choice', key: 'form', label: 'Arrangement', options: [{label: 'M — two studs and one turned', set: {arr: 0}}, {label: 'N — three studs and blocking', set: {arr: 1}}], note: 'Rebuilds. Plate XII. M is the pair plus a turned stud; N spaces three studs with blocks.', affects: 'all'},
      {key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Rebuilds. The gap at the bed, the lap, every stud face, the blocks and the sheathing.', affects: 'all'}],
    derive, pieces, elevation, elevationBox: '-20 -130 200 150',
    readouts: (P, D) => [['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Half sill', D.half.toFixed(1) + ' mm', D.half < 2 ? 'warn' : 'ok'],
      ['Wide nailing face', (D.arr ? D.BL : D.W).toFixed(1) + ' mm', 'ok'],
      ['Return studs on the lap', D.onLap ? 'yes' : 'past the sill', D.onLap ? 'ok' : 'warn'],
      ['Block bands', D.arr ? (D.blocksClear ? 'clear' : 'they meet') : 'none — one turned stud', D.blocksClear ? 'ok' : 'warn'],
      ['Arrangement', D.arr ? 'N — corner stud, one each side, blocks' : 'M — two studs and one turned'],
      ['Assembly', 'sheathing outward · studs and nailer up · sills and wall stay']],
    works: {stroke: 'explode', touch: [['lower sill', 'masonry'], ['upper sill', 'lower sill'], ['upper sill', 'masonry'], ['corner stud', 'upper sill'], ['long-wall sheathing', 'corner stud'], ['return sheathing', 'corner stud']],
      moves: ['corner stud', 'long-wall sheathing', 'return sheathing'], stays: ['masonry', 'lower sill', 'upper sill']},
    parts: [{n: 1, name: 'masonry wall', tok: '--p3', qty: 1, status: 'design'}, {n: 2, name: 'lower sill', tok: '--p4', qty: 1, status: 'design'},
      {n: 3, name: 'upper sill', tok: '--p5', qty: 1, status: 'design'}, {n: 4, name: 'studs', tok: '--p6', qty: 3, status: 'design'},
      {n: 5, name: 'turned stud or blocking', tok: '--p1', qty: 1, status: 'design'}, {n: 6, name: 'sheathing', tok: '--p7', qty: 6, status: 'design'}],
    view: (P, D) => ({center: [D.sW * .4, D.sW * .35, (D.zS + D.studH) * .32], span: D.L * 2.15, theta: -.85, phi: .95})
  });
})();
