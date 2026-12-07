// M11 drawbored-tenon — INDEX A2-09 / A4-10 / A4-24; no seed; mm, Z up.
// Real round tenon hole offset 1.5 mm toward shoulder from the stile bores.
// Default UNDRIVEN: tapered octagonal tip just enters the tenon from above.
// Open drives only to first rigid contact; real bending/crushing is not drawn.
// Shoulder bears compression; peg bearing would restrain withdrawal when driven.
// Defaults: tenon 6.50 in 6.90; peg Ø6 across points, bores Ø6.40; gaps .20.
// Stages: peg 0 (+z), rail 1 (−x); stile stays fixed.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    stock: 20, len: 70, tenon_t: 6.5, tenon_l: 20,
    peg_d: 6, offset: 1.5, peg_proud: 4, tip_r: .4, tip_l: 4, tip_entry: .25, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const mortH = P.tenon_t + 2 * P.clr, mortW = P.stock + 2 * P.clr;
    const zLo = (P.stock - mortH) / 2, zHi = zLo + mortH, tenonZ = (P.stock - P.tenon_t) / 2;
    const y0 = (P.len - P.stock) / 2, y1 = y0 + P.stock;
    const yM0 = y0 - P.clr, yM1 = y1 + P.clr;
    const horn = yM0, cheek = zLo, through = P.tenon_l >= P.stock - 0.05;
    const pegX = P.stock / 2, pegY = (y0 + y1) / 2, holeR = P.peg_d / 2 + P.clr;
    const holeD = 2 * holeR, pegH = P.stock + 2 * P.peg_proud;
    const maxEntry=Math.max(0,Math.min(P.tip_l,(holeR-P.offset-P.tip_r-.05)*P.tip_l/(P.peg_d/2-P.tip_r)));
    const entry=Math.min(P.tip_entry,maxEntry), drive=Math.min(P.open,Math.max(0,maxEntry-entry));
    const pegZ=tenonZ+P.tenon_t-entry-drive;
    const xL = pegX - P.offset - holeR, xR = pegX - P.offset + holeR;
    const holeInset = xL >= 0.05 && xR <= P.tenon_l - 0.05 &&
      (pegY - holeR) >= y0 + 0.05 && (pegY + holeR) <= y1 - 0.05;
    const frac = P.tenon_t / P.stock;
    const wallOk = cheek >= 2 && horn >= 2 && (pegX - P.offset - holeR) >= 2;
    const coherent = cheek > 0 && mortW > 0 && P.tenon_t > 0 && holeInset &&
      (through || P.tenon_l + P.clr < P.stock);
    const glue = 2 * P.tenon_l * P.stock + 2 * P.tenon_l * P.tenon_t;
    return {
      mortH, mortW, zLo, zHi, tenonZ, y0, y1, yM0, yM1, horn, cheek, through,
      pegX, pegY, holeR, holeD, pegH, pegZ, maxEntry, drive, xL, xR, holeInset, frac, wallOk, coherent, glue,
      railBody: P.len - P.tenon_l, flats: P.peg_d * Math.cos(Math.PI / 8)
    };
  }

  function tenonPiece(P, D) {
    const g = [];
    add(g, D.railBody, P.stock, P.stock, -D.railBody, D.y0, 0);
    const shape=A.poly([[0,D.y0],[P.tenon_l,D.y0],[P.tenon_l,D.y1],[0,D.y1]]);
    shape.holes.push(A.circ(D.holeR,D.pegX-P.offset,D.pegY));
    g.push(A.extrude(shape,P.tenon_t,D.tenonZ));
    return g;
  }
  function pos(n) { return Math.max(n, 0); }

  function mortisePiece(P, D) {
    const g = [];
    const plate = (z, h) => {
      const s = A.poly([[0, 0], [P.stock, 0], [P.stock, P.len], [0, P.len]]);
      s.holes.push(A.circ(D.holeR, D.pegX, D.pegY));
      g.push(A.extrude(s, pos(h) || 0.05, z));
    };
    plate(0, D.zLo);
    plate(D.zHi, P.stock - D.zHi);
    add(g, P.stock, pos(D.yM0), pos(D.mortH), 0, 0, D.zLo);
    add(g, P.stock, pos(P.len - D.yM1), pos(D.mortH), 0, D.yM1, D.zLo);
    if (!D.through) add(g, pos(P.stock - P.tenon_l - P.clr), pos(D.mortW), pos(D.mortH),
      P.tenon_l + P.clr, D.yM0, D.zLo);
    return g;
  }

  function pegGeo(P, D) {
    const r=P.peg_d/2;
    return [A.cyl(P.tip_r,r,P.tip_l,D.pegX,D.pegY,D.pegZ,8),
      A.cyl(r,r,D.pegH-P.tip_l,D.pegX,D.pegY,D.pegZ+P.tip_l,8)];
  }

  function pieces(P, D) {
    const ex = Math.max(D.railBody * 0.7, 32);
    return [
      { part: 1, tag: 'tenon piece', geos: tenonPiece(P, D), at: [0, 0, 0], stage: 1, explode: [-ex, 0, 0] },
      { part: 2, tag: 'mortise piece', geos: mortisePiece(P, D), at: [0, 0, 0], stage: 1, explode: [0, 0, 0] },
      { part: 3, tag: 'peg', geos: pegGeo(P, D), at: [0, 0, 0], stage: 0, explode: [0, 0, P.stock + P.peg_proud] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    const fracWarn = D.frac < 0.25 || D.frac > 0.4;
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.coherent ? 'ok' : 'warn'],
      ['Tenon / mortise, thickness', `${P.tenon_t.toFixed(2)} / ${D.mortH.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Tenon / mortise, width', `${P.stock.toFixed(2)} / ${D.mortW.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Tenon fraction', (D.frac * 100).toFixed(1) + '% of stock', fracWarn ? 'warn' : 'ok'],
      ['Remaining wall (cheeks)', mm(D.cheek), D.cheek < 3 ? 'warn' : 'ok'],
      ['Horn past the mortise', mm(D.horn), D.horn < 8 ? 'warn' : 'ok'],
      ['Peg', 'octagon ' + P.peg_d.toFixed(2) + ' across points in Ø' + D.holeD.toFixed(2) +
        ' · flats ' + D.flats.toFixed(2), D.holeInset ? 'ok' : 'warn'],
      ['Drawbore offset', mm(P.offset) + ' toward the shoulder', P.offset > 2.5 || !D.holeInset ? 'warn' : 'ok'],
      ['Rigid drive shown', mm(D.drive) + ' · capped before wood contact', 'ok'],
      ['Glue area (tenon faces)', `${D.glue.toFixed(0)} mm²`],
      ['Assembles along', '+x (tenon through the mortise), then −z (peg)', D.coherent ? 'ok' : 'warn']
    ];
  }

  function elevation(svg,P,D) {
    const o=[],r=(x,z,w,h,t)=>o.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${t})" stroke="var(--ink)" stroke-width=".15"/>`);
    const top=D.pegZ+D.pegH;
    svg.setAttribute('viewBox',`${-D.railBody-5} ${-top-10} ${D.railBody+P.stock+42} ${top+30}`);
    r(-D.railBody,0,D.railBody,P.stock,'--p3');
    r(0,D.tenonZ,D.xL,P.tenon_t,'--p3');r(D.xR,D.tenonZ,P.tenon_l-D.xR,P.tenon_t,'--p3');
    for(const [z,h] of [[0,D.zLo],[D.zHi,P.stock-D.zHi]]) {
      r(0,z,D.pegX-D.holeR,h,'--p4');r(D.pegX+D.holeR,z,P.stock-D.pegX-D.holeR,h,'--p4');
    }
    r(D.pegX-P.peg_d/2,D.pegZ+P.tip_l,P.peg_d,D.pegH-P.tip_l,'--p5');
    o.push(`<polygon points="${D.pegX-P.tip_r},${-D.pegZ} ${D.pegX+P.tip_r},${-D.pegZ} ${D.pegX+P.peg_d/2},${-D.pegZ-P.tip_l} ${D.pegX-P.peg_d/2},${-D.pegZ-P.tip_l}" fill="var(--p5)"/>`);
    const px=P.stock+20,pz=15;
    o.push(`<circle cx="${px}" cy="${-pz}" r="${D.holeR}" fill="none" stroke="var(--p4)" stroke-width=".5"/>`);
    o.push(`<circle cx="${px-P.offset}" cy="${-pz}" r="${D.holeR}" fill="none" stroke="var(--p3)" stroke-width=".5"/>`);
    o.push(`<path d="M${-D.railBody+5},-10h15 m-3,-2 l3,2 l-3,2" fill="none" stroke="var(--ink)"/>`);
    o.push(`<text x="${-D.railBody}" y="8" font-size="2.5" fill="var(--ink)">XZ through bore centres · undriven peg · shoulder load →</text>`);
    o.push(`<text x="${P.stock+5}" y="-3" font-size="2.2" fill="var(--ink)">XY: offset ${P.offset} mm</text>`);svg.innerHTML=o.join('');
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / drawbored-tenon',
    title: 'Drawbored mortise & tenon',
    blurb: 'A through tenon in a stile, locked with an <b>octagonal peg</b>. The hole in the tenon is offset toward the shoulder — driving the peg <b>pulls the shoulder home</b> and replaces a clamp. German <i>Zapfen</i> with <i>Holznagel</i>; Norwegian/Swedish <i>tapp</i> with <i>nagle</i> / <i>tränagel</i>. Shown undriven; Explode withdraws the peg first, then the rail.',
    meta: [
      ['Index', 'A2-09 / A4-10 / A4-24'],
      ['Stock', '20 mm square · 70 mm members'],
      ['Tenon', '6.5 mm · through · ~⅓'],
      ['Peg', 'octagon 6.0 across points · 1.5 mm offset'],
      ['Fit', '0.20 mm per face']
    ],
    how: [
      '<b>What it takes.</b> Shoulders bear (compression). The tenon takes shear and some racking. The peg takes withdrawal; the <b>drawbore offset</b> turns that into tension and closes the glue line. Without the peg this is only a stub-or-through M&T — it will walk out.',
      '<b>How it goes together.</b> Tenon slides +x through the mortise until the shoulder hits. Peg then drives −z through the stile cheeks and the tenon. The stile holes are on the centreline; the tenon was drilled 1.5 mm toward the shoulder, so the peg bends and hauls the rail in. The default shows only the tapered tip entering the offset tenon hole. Open drives to first rigid contact and stops. A driven peg bends and crushes to pull the shoulder tight; this display geometry does not show that deformation. Explode removes peg in stage 0, rail in stage 1.',
      '<b>Pine and PETG.</b> Drill press for both holes; chisels for the mortise are a GAP in this shop — a printed mortising saddle is the route. Offset 1–2 mm in 20 mm stock; greedy offset splits the cheek. Pine peg for a real joint; a printed peg is a fit coupon only (PETG creeps). Print the rail on its side so the tenon is roads along its length, the stile on its face, the peg on its side so shear at the tenon is across roads — a standing peg shears on a layer.',
      '<b>Colour.</b> Tenon piece Overture red (<code>--p3</code>), mortise piece Overture white (<code>--p4</code>), peg Overture green (<code>--p5</code>). The peg is the third spool because it is the fastener. Two-colour without it is just an unlocked tenon.',
      '<b>The octagon.</b> Shop practice for a Holznagel: slightly octagonal peg in a round hole. Corners crush and lock; flats leave a path for air or glue. This page models a clearance fit (male across-points + 2·clr) so the volumes do not cross. Real oak in a 0.5 mm-undersize hole is interference — do not read a press-fit off this coupon.',
      '<b>Watch.</b> Horn under 8 mm and a 6 mm peg will blow out the end of a pine stile. Tenon thicker than ~40 % of stock leaves no cheek. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / drawbored tenon',
      title: 'Drawbored mortise and tenon',
      blurb: 'A rail tenon through a stile, pinned with a wooden nail. The hole in the tenon is bored a little closer to the shoulder than the holes in the stile, so driving the peg <b>pulls the joint tight</b> — that offset is the drawbore. The same joint is the German <i>Zapfen</i> with a <i>Holznagel</i>, and the Norwegian/Swedish <i>tapp</i> with a <i>nagle</i> or <i>tränagel</i>; those are the usual trade names. Shown undriven; Explode withdraws the peg before the rail.',
      meta: [
        ['Family', 'A2-09 · A4-10 Zapfen + Holznagel · A4-24 wooden nail'],
        ['Takes', 'shear, shoulder bearing, withdrawal (the peg), closed shoulder (the offset)'],
        ['Does not take', 'racking like a braced frame; a peg is not a brace'],
        ['Coupon', '20 mm square · octagon peg · 1.5 mm offset']
      ],
      how: [
        '<b>What it is for.</b> Frame corners and rail-to-stile joints that have to stay closed without waiting on a clamp: doors, timber frames, the Fachwerk / grindverk post-and-beam joint. The tenon locates; the peg keeps it from walking out; the offset does the clamping.',
        '<b>The peg.</b> A slightly octagonal peg in a round hole — German <i>Holznagel</i>, Norwegian <i>nagle</i>, Swedish <i>tränagel</i>. The corners crush and lock; the flats leave a path for air. Names are the ordinary trade terms, not a reconstruction.',
        '<b>Putting it together.</b> Slide the tenon in until the shoulder hits, then drive the peg through the face of the stile. Because the tenon hole is offset toward the shoulder, the peg cannot go straight through without drawing the rail in. The default is undriven, exposing the offset. Open stops the rigid tip at first contact. A driven peg bends and crushes to pull the shoulder tight; that deformation is not shown. Explode removes the peg before the rail.',
        '<b>Cutting and printing.</b> In pine, keep the tenon about a third of the stock and the peg a few millimetres from every edge. A 2 mm offset in 20 mm stock is plenty; more splits the cheek. Printed parts: lay the peg on its side so it does not shear on a layer, and treat a printed peg as a fit piece, not the oak nail.',
        '<b>Colour.</b> Tenon rail, mortise stile and peg each in their own colour. The third colour is the fastener, so you can see the offset land.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'stock', label: 'Stock (square)', min: 14, max: 30, step: 0.5, unit: ' mm', affects: 'all', note: 'Stile and rail section. Mortise cheeks are (stock − tenon − 2·clr) / 2.' },
      { key: 'len', label: 'Member length', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Both pieces. Horn past the mortise is (length − rail) / 2; short horns split in pine.' },
      { key: 'tenon_t', label: 'Tenon thickness', min: 4, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'The ⅓-thickness rule. Thicker eats the stile cheeks; thinner shears.' },
      { key: 'tenon_l', label: 'Tenon length', min: 14, max: 30, step: 0.5, unit: ' mm', affects: 'all', note: 'Through when this meets the stock. Shorter is a stub — a back wall appears in the mortise.' },
      { key: 'peg_d', label: 'Peg across points', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Circumscribed diameter of the octagon. Hole is this plus 2·clearance.' },
      { key: 'offset', label: 'Drawbore offset', min: 0, max: 2.5, step: 0.1, unit: ' mm', affects: 'all', note: 'How far the tenon hole sits toward the shoulder. 1–2 mm in this stock; more splits the cheek.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr. At 0 the faces touch. Display fit, not the oak interference of a real Holznagel.' },
      { key: 'open', label: 'Drive peg — view only', min: 0, max: 4, step: 1, unit: ' mm', affects: 'all', note: 'Drives the tapered tip toward −z, capped before it enters tenon wood. Bending and crushing are not displayed.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'tenon piece', dims: 'rail · through tenon', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'mortise piece', dims: 'stile · through mortise', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'peg', dims: 'octagonal Holznagel', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P, D) => ({ center: [P.stock / 2 - 8, P.len / 2, P.stock / 2], span: Math.max(P.len, D.railBody + P.stock, D.pegZ+D.pegH) + 30, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
