// A10-06 · Joists hung on a girder in iron stirrups. ✅ NLMA, House Framing Details, 7th ed. 1929, plate XI detail G.
// Solid 6×8 (the spiked girder is detail H), two 2×8 joists opposed on one line, tops flush. 1929 dressed sizes,
// typical of that table, at sc = 4 mm/in: 6×8 = 5⅝×7½, 2×8 = 1⅝×7½, strap ¼×2. Bends drawn square. Lip not housed.
// LOAD −z stops on the stirrup seat; the leg hangs from the lip, which stops on the girder top. The joist end does
// not bear on the girder. Uplift is free. No nails, no pegs — the iron is the joint. No outer toe: it would cut the joist.
// Explode brief said the joists move down; a seat cannot pass them down, so they rise +z out, then the stirrups rise
// +z off the girder. The girder stays. Bearing faces 0.20 apart. Lip, seat and clr rebuild; open only lifts the joists.
(function () {
  const A = Atlas;
  const P = {sc:4, clr:.2, open:0, gw:5.625, gd:7.5, glen:14, jt:1.625, jd:7.5, jlen:10, strapT:.25, strapW:2, lip:1.5, seat:3};
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const span = (a, b) => a < b ? [a, b] : [b, a];
  function derive(P) {
    const k = P.sc, c = P.clr, gw = P.gw * k, gd = P.gd * k, gl = P.glen * k, jt = P.jt * k, jl = P.jlen * k;
    const t = P.strapT * k, sw = P.strapW * k, lipL = P.lip * k, seatL = P.seat * k, zS = gd - P.jd * k;
    const hook = s => {
      const legIn = s * (gw / 2 + c), legOut = legIn + s * t, lipIn = legOut - s * lipL, seatOut = legOut + s * seatL;
      const jIn = legOut + s * c, jOut = jIn + s * jl;
      return {leg: span(legIn, legOut), lip: span(lipIn, legOut), seat: span(legOut, seatOut), joist: span(jIn, jOut)};
    };
    const plus = hook(1), minus = hook(-1), z1 = zS - c, z0 = z1 - t, zL = gd + c, zT = zL + t;
    const lipBear = lipL - c - t, seatBear = Math.min(seatL, jl + c) - c, lipClear = gw / 2 + c + t - lipL;
    const upS = 18, upJ = zT + upS + 8;
    return {k, c, gw, gd, gl, jt, jl, t, sw, lipL, seatL, zS, plus, minus, z0, z1, zL, zT, lipBear, seatBear, lipClear, upS, upJ,
      ok: lipBear >= 2 && seatBear >= 3 && lipClear >= 1 && upJ > zT + upS};
  }
  function pieces(P, D) {
    const {gw, gd, gl, jt, sw, zS, plus, minus, z0, z1, zL, zT, upJ, upS} = D, out = [], y0 = -sw / 2, y1 = sw / 2;
    const pc = (part, tag, geos, stage, explode, at) => out.push({part, tag, geos, at: at || [0, 0, 0], stage, explode});
    const iron = h => [box(h.lip[0], h.lip[1], y0, y1, zL, zT), box(h.leg[0], h.leg[1], y0, y1, z0, zL), box(h.seat[0], h.seat[1], y0, y1, z0, z1)];
    pc(1, 'girder', [box(-gw / 2, gw / 2, -gl / 2, gl / 2, 0, gd)], 0, [0, 0, 0]);
    pc(2, 'joist +x', [box(plus.joist[0], plus.joist[1], -jt / 2, jt / 2, zS, gd)], 0, [0, 0, upJ], [0, 0, P.open]);
    pc(2, 'joist -x', [box(minus.joist[0], minus.joist[1], -jt / 2, jt / 2, zS, gd)], 0, [0, 0, upJ], [0, 0, P.open]);
    pc(3, 'stirrup +x', iron(plus), 1, [0, 0, upS]);
    pc(3, 'stirrup -x', iron(minus), 1, [0, 0, upS]);
    return out;
  }
  function elevation(svg, P, D) {
    const {gw, gd, plus, minus, zS, z0, z1, zL, zT} = D, o = [];
    const rc = (x, X, z, Z, tok) => o.push(`<rect x="${x.toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(X - x).toFixed(2)}" height="${(Z - z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    rc(-gw / 2, gw / 2, 0, gd, '--p3');
    for (const h of [plus, minus]) {
      rc(h.joist[0], h.joist[1], zS, gd, '--p4');
      rc(h.lip[0], h.lip[1], zL, zT, '--p5');
      rc(h.leg[0], h.leg[1], z0, zL, '--p5');
      rc(h.seat[0], h.seat[1], z0, z1, '--p5');
    }
    const ax = (Math.max(plus.seat[0], plus.joist[0]) + Math.min(plus.seat[1], plus.joist[1])) / 2;
    o.push(`<path d="M${ax.toFixed(2)},${(-zT - 14).toFixed(2)}v9m-2,-3l2,3 2,-3" stroke="var(--ink)" fill="none" stroke-width=".35"/>`);
    o.push(`<text x="${minus.joist[0].toFixed(1)}" y="${(-z0 + 7).toFixed(1)}" font-size="3" fill="var(--ink)">Load ↓ onto the seat · the lip stops on the girder top · the joist end does not bear</text>`);
    const x0 = minus.joist[0] - 6, x1 = plus.joist[1] + 6;
    svg.setAttribute('viewBox', `${x0.toFixed(1)} ${(-zT - 20).toFixed(1)} ${(x1 - x0).toFixed(1)} ${(zT - z0 + 34).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title: 'Joists hung on a girder in iron stirrups',
    eyebrow: 'design-library / joinery / joist-stirrup',
    blurb: 'Two joists meet a girder from opposite sides, tops flush with it, each end carried in a bent-strap stirrup hooked over the girder — no notch in the joist.',
    meta: [['Index', 'A10-06'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate XI detail G'], ['Interfaces', 'seat under the joist · lip on the girder top · leg between']],
    how: [
      'For a floor that has to come flush over its girder without cutting the joists. Weight on the joist goes down onto the stirrup’s seat. The upright leg carries that load up to the bent lip, and the lip bears on the girder’s top. The joist end does not touch the girder. Nothing holds the joist down — uplift is free.',
      'Together: set each stirrup down over the girder so the lip hooks the top, then lower the joist onto the seat. Explode runs the raising backwards. The joists lift out of the stirrups first, then the stirrups lift off the girder. The girder stays.',
      '<a href="' + src + '">House Framing Details</a> (National Lumber Manufacturers Association, 1929), plate XI detail G, draws and labels the iron stirrup. This page uses a solid 6×8; three 2×8s spiked together is the built-up girder beside it on the same plate. The strap is ¼ by 2 inches, the 2 inches along the girder, so the iron is a little wider than the 1-5/8 joist. The seat under the joist is 3 inches. Sizes are that book’s dressed sizes — a 2×8 is 1-5/8 by 7-1/2 — typical, not a stick that was measured.',
      'The lip is not let into the girder, so it stands proud of the flush tops by the strap and the gap. A floor laid over this would want a shallow gain; leaving the lip proud keeps the hook readable. Bends are square, not radiused. No nails: spikes that would stop the stirrup walking along the girder are not this joint, and there are no pegs.',
      'The coupon is the point. Print the girder and the joists on a side face. Print each stirrup on its side, the broad face of the strap down, so the 1 mm thickness is flat layers. Stood on the lip, the seat is a one-millimetre bridge and will snap.',
      'Girder --p3 Overture red PETG; joists --p4 Overture white PETG; stirrups --p5 Anycubic translucent grey PETG. Three colours: the beam, the joists, and the iron.'
    ],
    public: {
      title: 'Joists hung on a girder in iron stirrups',
      eyebrow: 'Moraine Works / joinery / Joists hung in iron stirrups',
      blurb: 'Two joists meet a girder from opposite sides with their tops flush, each end sitting in an iron stirrup hooked over the girder, so neither joist is cut.',
      meta: [['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 1929, plate XI detail G'], ['Interfaces', 'seat under the joist · lip on the girder top']],
      how: [
        'Where floor joists have to come level with the top of a girder, each joist end can hang in an iron stirrup instead of being notched or lapped on top. The joist is not cut. Two joists are shown, one each side of a solid girder.',
        'The stirrup is a flat strap bent into a hook: a lip over the girder’s top, a leg down the girder’s face, and a seat under the joist. Weight on the joist stops on that seat. The lip stops on the girder’s top. The end of the joist does not bear against the girder, and nothing holds the joist down.',
        'Each stirrup is set down over the girder, then the joist is lowered onto the seat. Explode lifts the joists out of the stirrups, then lifts the stirrups off the girder. The girder stays.',
        'Drawn from <a href="' + src + '">House Framing Details</a> (1929), plate XI, detail G. The girder is a solid 6 by 8 and the joists are 2 by 8, at that book’s dressed sizes, which are typical. The strap is a quarter-inch by two inches. The lip is left standing proud of the tops so the hook can be seen; a finished floor would let it into a shallow gain.',
        'The page shows the geometry and the fit, not a capacity. Print the girder and the joists on a side, and each stirrup on its side so the thin strap lies flat. The three parts are the girder, the joists and the stirrups.'
      ]
    },
    params: P,
    controls: [
      {key: 'lip', label: 'Lip on the girder', min: .75, max: 2.5, step: .05, unit: ' in', note: 'Rebuilds. How far the bent lip reaches across the girder top. Too short and it slips off the corner.', affects: 'all'},
      {key: 'seat', label: 'Seat under the joist', min: 1, max: 5, step: .25, unit: ' in', note: 'Rebuilds. Bearing length of the stirrup under the joist end.', affects: 'all'},
      {key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Rebuilds. Gap at the lip, the leg, the seat and the joist end. Zero is not offered; faces stay apart.', affects: 'all'},
      {key: 'open', label: 'Lift joists', min: 0, max: 30, step: 1, unit: ' mm', note: 'View only. Raises both joists off the seats; the stirrups stay hooked.', affects: 'all'}
    ],
    derive, pieces, elevation, elevationBox: '-60 -55 125 80',
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Lip bearing on the girder', D.lipBear.toFixed(1) + ' mm', D.lipBear >= 2 ? 'ok' : 'warn'],
      ['Seat under the joist', D.seatBear.toFixed(1) + ' mm', D.seatBear >= 3 ? 'ok' : 'warn'],
      ['Gap between the lips', (2 * D.lipClear).toFixed(1) + ' mm', D.lipClear >= 1 ? 'ok' : 'warn'],
      ['Joist end off the girder', (D.t + 2 * D.c).toFixed(2) + ' mm', 'ok'],
      ['Strap', '1/4 × 2 in (' + D.t.toFixed(2) + ' × ' + D.sw.toFixed(1) + ' mm)', 'ok'],
      ['Assembly order', 'stirrups ↓ onto the girder · joists ↓ onto the seats', 'ok']
    ],
    works: {stroke: 'explode', touch: [['joist +x', 'stirrup +x'], ['joist -x', 'stirrup -x'], ['stirrup +x', 'girder'], ['stirrup -x', 'girder']], moves: ['joist +x', 'joist -x', 'stirrup +x', 'stirrup -x'], stays: ['girder']},
    parts: [
      {n: 1, name: 'girder', tok: '--p3', qty: 1, status: 'design'},
      {n: 2, name: 'joists', tok: '--p4', qty: 2, status: 'design'},
      {n: 3, name: 'stirrups', tok: '--p5', qty: 2, status: 'design'}
    ],
    view: (P, D) => ({center: [0, 0, D.gd * .42], span: 1.25 * (D.plus.joist[1] - D.minus.joist[0]), theta: -.75, phi: 1.0})
  });
})();
