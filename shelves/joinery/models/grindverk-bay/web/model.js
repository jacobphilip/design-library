// M57 grindverk-bay — INDEX A4-23. no. grind = 2 staur + 1 bete. No seed.
// Posts 20×20×80 at 60 c/c; bete tenoned 8 and pegged Ø4; knees with stub
// tenons into post (inner/+Y notch, floored) and bete (underside, open +Y).
// Load −Z through the posts. Racking stopped by the knees (compression into
// the stubs) and the pegged tenons. No out-of-plane. Knees withdraw +Y.
// Explode: pegs 0 (±Y), knees 1 (+Y off stubs), posts 2 (±x off tenons),
// bete 3 (+z). Posts must clear the tenons before the bete can lift.
// Defaults: tenon 8.00 in 8.40; peg 4.00 in 4.40; stub 4×6; cheek 5.80.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 80, bay: 60, peg_d: 4, knee: 16, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }
  function aroundHole(g, x0, x1, y0, y1, z0, z1, hx, hz, hr) {
    add(g, hx - hr - x0, y1 - y0, z1 - z0, x0, y0, z0);
    add(g, x1 - (hx + hr), y1 - y0, z1 - z0, hx + hr, y0, z0);
    add(g, 2 * hr, y1 - y0, hz - hr - z0, hx - hr, y0, z0);
    add(g, 2 * hr, y1 - y0, z1 - (hz + hr), hx - hr, y0, hz + hr);
  }

  function derive(P) {
    const c = P.clr, s = P.s, h = s / 2, tenL = s * 0.4, tenY = s * 0.4, tenZ = s * 0.6;
    const horn = 8, beteZ0 = P.post_h - horn - s, xIL = -P.bay / 2 + h, xIR = P.bay / 2 - h;
    const tZ0 = beteZ0 + (s - tenZ) / 2, tZ1 = tZ0 + tenZ;
    const mY0 = -tenY / 2 - c, mY1 = tenY / 2 + c, mZ0 = tZ0 - c, mZ1 = tZ1 + c;
    const hr = P.peg_d / 2 + c, pegZ = (tZ0 + tZ1) / 2, cheek = h - mY1;
    const back = s - tenL, stubL = 4, stubW = 6, stubH = 6;
    const zb = beteZ0 - c, knPz0 = zb - stubH - c, knPz1 = zb + c;
    const knPy0 = -stubW / 2 - c, knPy1 = stubW / 2 + c;
    const over = tenL < 0.05 || cheek < 0.05 || back < 0.05 || beteZ0 < 0.05 ||
      horn < 0.05 || mZ1 - mZ0 < 0.05 || hr * 2 >= tenL - 0.1 || hr * 2 >= tenZ - 0.1 ||
      P.knee < 0.05 || xIR - xIL < 0.05 || knPz0 < 0.05 || knPz1 > mZ0 - 0.05 ||
      stubW + 2 * c >= s - 0.05 || 2 * P.knee + 2 * c >= xIR - xIL;
    return {
      tenL, tenY, tenZ, horn, beteZ0, xIL, xIR, tZ0, tZ1, mY0, mY1, mZ0, mZ1,
      hr, pegZ, cheek, back, pegH: s + 6, pegY0: -h - 3,
      stubL, stubW, stubH, zb, knPz0, knPz1, knPy0, knPy1,
      glue: 2 * tenL * tenY + 2 * stubL * stubW + 2 * stubL * stubH,
      fit: tenY <= tenY + 2 * c - 2 * c + 1e-9,
      thin: cheek < 3 || back < 3 || horn < 6 || s - stubL - c < 3,
      over, assembles: 'pegs −Y; knees +Y off stubs; posts ±x off tenons; bete +z'
    };
  }

  function postGeos(P, D, side) {
    const g = [], s = P.s, h = s / 2, y0 = -h, y1 = h, c = P.clr;
    const xc = side * P.bay / 2, x0 = xc - h, x1 = xc + h;
    const xInner = side < 0 ? x1 : x0;
    const xM0 = side < 0 ? xInner - D.tenL : xInner;
    const xM1 = side < 0 ? xInner : xInner + D.tenL;
    const hx = (xM0 + xM1) / 2;
    const px = side < 0 ? x1 - D.stubL - c : x0 + D.stubL + c;
    add(g, s, s, D.knPz0, x0, y0, 0);
    add(g, s, s, D.mZ0 - D.knPz1, x0, y0, D.knPz1);
    add(g, s, D.knPy0 - y0, D.knPz1 - D.knPz0, x0, y0, D.knPz0);
    if (side < 0) add(g, px - x0, y1 - D.knPy0, D.knPz1 - D.knPz0, x0, D.knPy0, D.knPz0);
    else add(g, x1 - px, y1 - D.knPy0, D.knPz1 - D.knPz0, px, D.knPy0, D.knPz0);
    add(g, s, s, P.post_h - D.mZ1, x0, y0, D.mZ1);
    add(g, xM0 - x0, s, D.mZ1 - D.mZ0, x0, y0, D.mZ0);
    if (side > 0) add(g, x1 - xM1, s, D.mZ1 - D.mZ0, xM1, y0, D.mZ0);
    aroundHole(g, xM0, xM1, D.mY1, y1, D.mZ0, D.mZ1, hx, D.pegZ, D.hr);
    aroundHole(g, xM0, xM1, y0, D.mY0, D.mZ0, D.mZ1, hx, D.pegZ, D.hr);
    return g;
  }
  function beteGeos(P, D) {
    const g = [], s = P.s, h = s / 2, c = P.clr, yT0 = -D.tenY / 2, yT1 = D.tenY / 2;
    const pd = D.stubL + c;
    add(g, D.xIR - D.xIL, s, s - pd, D.xIL, -h, D.beteZ0 + pd);
    const py0 = D.knPy0, lx0 = D.xIL, lx1 = D.xIL + D.stubW + 2 * c;
    const rx1 = D.xIR, rx0 = D.xIR - D.stubW - 2 * c;
    add(g, D.xIR - D.xIL, py0 - (-h), pd, D.xIL, -h, D.beteZ0);
    add(g, lx0 - D.xIL, h - py0, pd, D.xIL, py0, D.beteZ0);
    add(g, rx0 - lx1, h - py0, pd, lx1, py0, D.beteZ0);
    add(g, D.xIR - rx1, h - py0, pd, rx1, py0, D.beteZ0);
    const ten = (x0, x1, hx) => {
      aroundHole(g, x0, x1, yT0, yT1, D.tZ0, D.tZ1, hx, D.pegZ, D.hr);
    };
    ten(D.xIL - D.tenL + P.clr, D.xIL, D.xIL - D.tenL / 2);
    ten(D.xIR, D.xIR + D.tenL - P.clr, D.xIR + D.tenL / 2);
    return g;
  }
  function kneeGeo(P, D, side) {
    const c = P.clr, k = P.knee, zb = D.zb, h = P.s / 2;
    const xi = side < 0 ? D.xIL + c : D.xIR - c;
    const pts = side < 0 ? [[xi, zb], [xi, zb - k], [xi + k, zb]] : [[xi, zb], [xi - k, zb], [xi, zb - k]];
    const g = [];
    const tri = xz(pts, -h / 2, h / 2);
    if (tri) g.push(tri);
    const y0 = -D.stubW / 2, sl = D.stubL;
    const bx0 = side < 0 ? xi : xi - D.stubW;
    add(g, D.stubW, D.stubW, sl + c, bx0, y0, zb);
    const px0 = side < 0 ? xi - sl - c : xi;
    add(g, sl + c, D.stubW, D.stubH, px0, y0, zb - D.stubH);
    return g;
  }
  function pegGeo(P, D, x) {
    return [A.cyl(P.peg_d / 2, P.peg_d / 2, D.pegH, 0, 0, 0).rotateX(-Math.PI / 2).translate(x, D.pegY0, D.pegZ)];
  }

  function pieces(P, D) {
    const hxL = D.xIL - D.tenL / 2, hxR = D.xIR + D.tenL / 2, e = Math.max(22, D.tenL + 12);
    return [
      { part: 1, tag: 'staur −x', geos: postGeos(P, D, -1), at: [0, 0, 0], stage: 2, explode: [-e, 0, 0] },
      { part: 1, tag: 'staur +x', geos: postGeos(P, D, 1), at: [0, 0, 0], stage: 2, explode: [e, 0, 0] },
      { part: 2, tag: 'bete', geos: beteGeos(P, D), at: [0, 0, 0], stage: 3, explode: [0, 0, 32] },
      { part: 3, tag: 'nagle −x', geos: pegGeo(P, D, hxL), at: [0, P.open, 0], stage: 0, explode: [0, 32, 0] },
      { part: 3, tag: 'nagle +x', geos: pegGeo(P, D, hxR), at: [0, -P.open, 0], stage: 0, explode: [0, -32, 0] },
      { part: 4, tag: 'kne −x', geos: kneeGeo(P, D, -1), at: [0, 0, 0], stage: 1, explode: [0, 28, 0] },
      { part: 4, tag: 'kne +x', geos: kneeGeo(P, D, 1), at: [0, 0, 0], stage: 1, explode: [0, 28, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Y', D.tenY.toFixed(2) + ' / ' + (D.tenY + 2 * P.clr).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Tenon / mortise, Z', D.tenZ.toFixed(2) + ' / ' + (D.tenZ + 2 * P.clr).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Peg / square hole', P.peg_d.toFixed(2) + ' / ' + (2 * D.hr).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Knee stubs', D.stubL.toFixed(2) + ' × ' + D.stubW.toFixed(2) + ' into post & bete', D.over ? 'warn' : 'ok'],
      ['Remaining cheek (Y)', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Wall behind mortise', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Horn above the bete', mm(D.horn), D.horn < 6 || D.over ? 'warn' : 'ok'],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const xMin = -P.bay / 2 - P.s / 2 - 8, xMax = P.bay / 2 + P.s / 2 + 8;
    const k = Math.min(290 / (xMax - xMin), 128 / (P.post_h + 8));
    const X = x => 16 + (x - xMin) * k, Z = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const h = P.s / 2, xL = -P.bay / 2 - h, xR = P.bay / 2 - h;
    const c = P.clr, kN = P.knee, zb = D.zb;
    const ax = X(0), a0 = Z(P.post_h + 6), a1 = Z(0);
    svg.innerHTML = `<g>
      ${r(xL, 0, P.s, P.post_h, '--p3')}
      ${r(xR, 0, P.s, P.post_h, '--p3')}
      ${r(D.xIL - D.tenL + P.clr, D.tZ0, D.xIR - D.xIL + 2 * D.tenL - 2 * P.clr, D.tenZ, '--p4')}
      ${r(D.xIL, D.beteZ0, D.xIR - D.xIL, P.s, '--p4')}
      ${poly([[D.xIL + c, zb], [D.xIL + c, zb - kN], [D.xIL + c + kN, zb]], '--p6')}
      ${poly([[D.xIR - c, zb], [D.xIR - c - kN, zb], [D.xIR - c, zb - kN]], '--p6')}
      ${r(D.xIL + c, zb, D.stubW, D.stubL + c, '--p6')}
      ${r(D.xIR - c - D.stubW, zb, D.stubW, D.stubL + c, '--p6')}
      ${r(D.xIL - D.stubL, zb - D.stubH, D.stubL + c, D.stubH, '--p6')}
      ${r(D.xIR - c, zb - D.stubH, D.stubL + c, D.stubH, '--p6')}
      <circle cx="${X(D.xIL - D.tenL / 2)}" cy="${Z(D.pegZ)}" r="${Math.max(P.peg_d * k / 2, 1.6)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".35"/>
      <circle cx="${X(D.xIR + D.tenL / 2)}" cy="${Z(D.pegZ)}" r="${Math.max(P.peg_d * k / 2, 1.6)}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".35"/>
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${Z(P.post_h / 2)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="14" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · grind · knee stubs into post and bete</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">bay ${P.bay.toFixed(0)} · tenon ${D.tenL.toFixed(1)} · stub ${D.stubL.toFixed(1)}×${D.stubW.toFixed(1)} · cheek ${D.cheek.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / grindverk-bay',
    title: 'Grindverk bay',
    blurb: 'One <b>grind</b>: two <b>staur</b> (posts), a <b>bete</b> (beam) tenoned into them and pegged, two knees stub-tenoned into post and bete. The modular Norwegian bay. Posts red, bete white, pegs green, knees black. The names are the traditional trade terms as used in the catalogue.',
    meta: [['Catalogue', 'A4-23'], ['Coupon', 'posts 20 × 20 × 80 · bay 60'], ['Tenon / peg / stub', '8 × 8 × 12 · Ø4 nagle · 4×6 stubs'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Gravity −Z through the posts — the ground is the stopping face. Racking in the plane of the grind: the knees take compression along the hypotenuse into the stubs (post notch floor stops the knee dropping; bete pocket locates the top). The pegged tenons stop the bete walking out. A floating triangle cannot brace. A row of grinds makes the building. It does not take racking out of plane — that wants a wall or a second bay.',
      '<b>How it goes together.</b> Stand the staur. Tenon the bete into both. Slide each knee in along +Y: a stub into the post’s inner notch, a stub up into the bete. Drive a nagle through each tenon along Y. Explode: pegs out, knees +Y off the stubs, posts pull ±x off the tenons, bete lifts. Peg holes are square stand-ins (the peg is round).',
      '<b>Pine.</b> Mortise the posts (drill + GAP chisels). Bete can be pine; pegs octagonal pine in a round hole on a real grind — this coupon uses clr so volumes never cross. Knees are the printed part (INDEX: 2x4 + printed knees); a shop knee is also pegged against walking off in Y.',
      '<b>PETG.</b> 0.20 mm/face. Print the posts on a cheek so the mortise walls are walls. Bete on a side, grain along X. Pegs on their side. Knees on the triangle face so the hypotenuse is a wall, not a layer to peel; stubs stand up from the bed.',
      '<b>Colour.</b> Posts <code>--p3</code> → Overture red PETG × 2. Bete <code>--p4</code> → Overture white. Pegs <code>--p5</code> → Overture green × 2. Knees <code>--p6</code> → Overture black × 2.',
      '<b>Name.</b> no. grindverk / grindbygg; one grind = two staur (posts) + one bete (beam); nagle the peg; kne the knee. Traditional trade terms as used in the catalogue; not read off a byggeskikk page in this file. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / grindverk-bay',
      title: 'Grindverk — one bay',
      blurb: 'Two posts, a beam tenoned into both and pegged, and a knee in each corner stubbed into post and beam. That unit is a <b>grind</b>. Stand a row of them and you have the building. Norwegian <b>staur</b> (the posts), <b>bete</b> (the beam), <b>nagle</b> (the pegs), <b>kne</b> (the knees). The names are the traditional trade terms as used in the catalogue. Turn it, then explode — pegs out, knees slide off, posts pull away, the beam lifts.',
      meta: [['Joint', 'grindverk · one grind = 2 staur + 1 bete'], ['Takes', 'gravity down the posts; racking in the plane of the grind'], ['Does not take', 'racking out of plane — that wants a wall or another bay'], ['Coupon', '20 mm posts · 60 mm bay · pegged tenons · stubbed knees']],
      how: [
        '<b>What it is for.</b> The modular bay of a south-west Norwegian barn. Prove the joint small, then scale it. The knees are why the rectangle does not parallelogram — they need stubs into post and beam, not a floating triangle. The pegs are why the beam stays in the posts.',
        '<b>The name.</b> Norwegian grindverk (the system), grind (one bay), staur (post), bete (beam), nagle (wooden nail), kne (knee). Traditional trade terms as used in the catalogue; not verified here against a particular source page.',
        '<b>Putting it together.</b> Stand the posts, slide the beam in, slide the knees on from the side, peg both tenons. Explode on this page is that path run backwards: pegs, knees, posts, beam.',
        '<b>Cutting and printing.</b> In pine the mortises want a chisel. Printed knees are the part the catalogue already calls out. Pegs through the cheeks, not down from the top. The knee stubs withdraw sideways so they do not have to drop through the beam.',
        '<b>Colour.</b> Posts, beam, pegs and knees each in their own colour so the tenon, the peg and the knee are the three seams you can read. The arrow on the drawing is gravity, down the posts.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square posts and bete. Tenon is 0.4 · stock in X and Y, 0.6 · stock in Z. Cheeks share the leftover.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Standing staur. Bete sits 8 mm below the top. Shorter eats the horn above.' },
      { key: 'bay', label: 'Bay (centres)', min: 48, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Post centre to centre. Inner span is this minus stock. Knees sit in that opening.' },
      { key: 'peg_d', label: 'Peg diameter', min: 3, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Round nagle in a square hole of this plus 2·clr. Must stay inside the tenon.' },
      { key: 'knee', label: 'Knee', min: 10, max: 22, step: 1, unit: ' mm', affects: 'all', note: 'Right-triangle legs along the post and the bete underside. Stubs are 4 × 6 into each. Larger is more strut.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Mortise, peg hole, knee stubs. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 24, step: 1, unit: ' mm', affects: 'all', note: 'Withdraws the pegs on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'One grind',
    parts: [
      { n: 1, name: 'posts (staur)', dims: 'standing · mortise + peg hole + knee notch', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'bete', dims: 'beam · tenon each end · knee pockets', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'pegs (nagle)', dims: 'through the tenon, along Y', qty: 2, status: 'design', tok: '--p5' },
      { n: 4, name: 'knees (kne)', dims: 'right triangle · stub into post and bete', qty: 2, status: 'design', tok: '--p6' }
    ],
    view: (P) => ({ center: [0, 0, P.post_h / 2], span: P.bay + P.post_h * 0.4, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
