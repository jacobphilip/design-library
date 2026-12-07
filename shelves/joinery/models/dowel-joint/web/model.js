// M94 dowel-joint — INDEX A1-12 / A2-10. Glue-line dowels, not drawbored. No seed.
// Side face (A) 20×60×60; shelf edge (B) 20×60×50 into that face; two Ø8×30
// dowels, blind in both. Load: B −X onto A's +X face (stopping face); shear
// ±Y/±Z through the dowels. No mechanical tension — glue + withdrawal.
// Defaults: Ø8.00 in Ø8.40; embed 14.90; hole 15.10; back 4.90; cheeks 5.80.
// Gap 0.20. At clr=0 walls and floors touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    t: 20, w: 60, h: 60, shelf_t: 20, shelf_l: 50, shelf_z: 20,
    dowel_d: 8, dowel_l: 30, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  const alongX = (shape, x0, len) => {
    if (len < 0.05) return null;
    return A.extrude(shape, len, 0).rotateY(Math.PI / 2).rotateX(Math.PI / 2).translate(x0, 0, 0);
  };
  const push = (g, geo) => { if (geo) g.push(geo); };

  function derive(P) {
    const c = P.clr, gap = c, holeR = P.dowel_d / 2 + c;
    const embed = (P.dowel_l - gap) / 2, holeD = embed + c, zC = P.shelf_z + P.shelf_t / 2;
    const yPeg = P.w / 3, backA = P.t - holeD, backB = P.shelf_l - holeD;
    const cheek = (P.shelf_t - 2 * holeR) / 2, cheekA = Math.min(zC - holeR, P.h - zC - holeR);
    const inset = yPeg - holeR >= 0.05 && P.w - yPeg - holeR >= 0.05 && cheek >= 0.05 && cheekA >= 0.05;
    const over = embed < 0.05 || backA < 0.05 || backB < 0.05 || !inset || P.dowel_d < 0.05;
    return {
      gap, holeR, embed, holeD, zC, yPeg, backA, backB, cheek, cheekA, inset,
      yPegs: [yPeg, P.w - yPeg], glue: 2 * Math.PI * (P.dowel_d / 2) * P.dowel_l,
      thin: backA < 3 || cheek < 3, over,
      assembles: '+x — dowels into A, then B onto the dowels'
    };
  }

  function plate(P, D, z0, z1) {
    const s = A.poly([[0, z0], [P.w, z0], [P.w, z1], [0, z1]]);
    for (const y of D.yPegs) s.holes.push(A.circ(D.holeR, y, D.zC));
    return s;
  }

  function sideGeos(P, D) {
    const g = [];
    add(g, D.backA, P.w, P.h, 0, 0, 0);
    push(g, alongX(plate(P, D, 0, P.h), D.backA, D.holeD));
    return g;
  }
  function shelfGeos(P, D) {
    const g = [], x1 = P.t + D.gap + D.holeD;
    push(g, alongX(plate(P, D, P.shelf_z, P.shelf_z + P.shelf_t), P.t + D.gap, D.holeD));
    add(g, P.shelf_l - D.holeD, P.w, P.shelf_t, x1, 0, P.shelf_z);
    return g;
  }

  function pieces(P, D) {
    const r = P.dowel_d / 2, x0 = P.t - D.embed;
    const dowels = D.yPegs.map((y, i) => ({
      part: 3, tag: 'dowel ' + (i + 1),
      geos: [A.cyl(r, r, P.dowel_l, 0, 0, 0).rotateY(Math.PI / 2).translate(x0, y, D.zC)],
      at: [0, 0, 0], explode: [0, 0, 0]
    }));
    return [
      { part: 1, tag: 'face board', geos: sideGeos(P, D), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'edge board', geos: shelfGeos(P, D), at: [P.open, 0, 0], explode: [40, 0, 0] },
      ...dowels
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Dowel / hole', 'Ø' + P.dowel_d.toFixed(2) + ' in Ø' + (2 * D.holeR).toFixed(2), D.over ? 'warn' : 'ok'],
      ['Embed / hole depth each', mm(D.embed) + ' / ' + mm(D.holeD), D.over ? 'warn' : 'ok'],
      ['Glue line', mm(D.gap), D.over ? 'warn' : 'ok'],
      ['Back wall in face board', mm(D.backA), D.backA < 3 || D.over ? 'warn' : 'ok'],
      ['Cheeks in edge board', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Glue (two cylinders)', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 176');
    const xMax = P.t + D.gap + P.shelf_l + 8, k = Math.min(200 / xMax, 120 / (P.h + 8));
    const X = x => 18 + x * k, Zt = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return '<rect x="' + X(x) + '" y="' + Zt(z + h) + '" width="' + (w * k) + '" height="' + (h * k) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>';
    };
    const x0 = P.t - D.embed, ax = X(P.t), a0 = Zt(P.h + 6), a1 = Zt(D.zC);
    svg.innerHTML = '<g>' +
      r(0, 0, D.backA, P.h, '--p3') +
      r(D.backA, 0, D.holeD, P.h, '--p3') +
      r(P.t + D.gap, P.shelf_z, P.shelf_l, P.shelf_t, '--p4') +
      r(x0, D.zC - P.dowel_d / 2, P.dowel_l, P.dowel_d, '--p5') +
      '<path d="M' + ax + ' ' + a0 + ' L' + ax + ' ' + a1 + ' m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>' +
      '<text x="' + (ax + 6) + '" y="' + ((a0 + a1) / 2) + '" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">load −X of B</text>' +
      '<text x="16" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ THROUGH A DOWEL · BLIND BOTH SIDES</text>' +
      '<text x="10" y="170" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">Ø' + P.dowel_d.toFixed(1) + '/' + (2 * D.holeR).toFixed(2) + ' · embed ' + D.embed.toFixed(2) + ' · back ' + D.backA.toFixed(2) + '</text>' +
      '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / dowel-joint',
    title: 'Dowel joint',
    blurb: 'A shelf <b>edge into a side face</b>, two Ø8 × 30 glue-line dowels in blind holes. Not drawbored — the dowels take shear and locate; glue takes any tension. Face board red, edge board white, dowels green. Explode: shelf off the pins.',
    meta: [['Catalogue', 'A1-12 / A2-10'], ['Coupon', 'side 20 × 60 × 60 · shelf 20 × 50'], ['Dowels', 'Ø8 × 30 · two, blind'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression of the edge board −X onto the face board\'s +X face — that face is the stopping face. Shear ±Y/±Z through the two dowels. Alignment (two pins kill rotation). <b>Not tension</b> unless the glue holds: these are not drawbored.',
      '<b>How it goes together.</b> Dowels into the face board along −X, then the edge board slides −X onto them. Explode pulls the edge board +X off the pins; the pins stay. Holes are male + 2·clr, a hair deeper than the embed.',
      '<b>Pine.</b> Drill press (recorded). GAP: dowel jig — print one (A5-35). Grain of both boards in their long direction; dowel grain along X. Two Ø8 in 20 mm cheeks is tight — do not crowd the edge.',
      '<b>PETG.</b> 0.20 mm/face. Print the boards on a broad face so the holes are pockets from above, not tunnels through layers. Print dowels on their side so shear is in-plane. At <code>clr = 0</code> the cylinder touches the bore.',
      '<b>Colour.</b> Face board <code>--p3</code> → Overture red. Edge board <code>--p4</code> → Overture white. Dowels <code>--p5</code> → Overture green, qty 2. The third spool is the fastener.',
      '<b>Watch.</b> Back wall under 3 mm blows out. Cheeks under 3 mm split. A single dowel lets the shelf spin — two is the point.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / dowel joint',
      title: 'Dowel joint',
      blurb: 'A board\'s edge against another board\'s face, pinned by two hidden wooden pegs. The face takes the push; the pegs take the slide and keep the boards from twisting. They are not locked against a pull — glue does that. Turn it, then explode: the edge board slides off the pegs.',
      meta: [
        ['Joint', 'Glue-line dowels, edge to face'],
        ['Takes', 'bearing on the face; shear through the pegs; alignment'],
        ['Does not take', 'a pull without glue; a single peg against twist'],
        ['Coupon', 'Ø8 × 30 mm · two blind pegs']
      ],
      how: [
        '<b>What it is for.</b> Cabinets, face frames, a shelf into a side — the no-chisel mortise and tenon. The face board receives the edge board; two dowels share the shear.',
        '<b>Putting it together.</b> Set the dowels in the face board, slide the edge board onto them. Explode on this page is that slide run backwards. The pegs stay in the face board.',
        '<b>Cutting and printing.</b> In pine, a drill press and a jig keep the holes in line. Printed: boards on a face so the holes are pockets, pegs on their side.',
        '<b>Colour.</b> Face board, edge board and dowels each their own colour, so the hidden pins are the ones you can pick up.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 't', label: 'Face-board thickness', min: 16, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'X of A. Back wall is this minus hole depth.' },
      { key: 'w', label: 'Depth (Y)', min: 48, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Both boards. Dowels sit at ⅓ and ⅔ of this.' },
      { key: 'shelf_t', label: 'Edge-board thickness', min: 14, max: 24, step: 0.5, unit: ' mm', affects: 'all', note: 'Z of B. Cheeks are (this − hole Ø) / 2.' },
      { key: 'shelf_z', label: 'Edge-board underside', min: 8, max: 36, step: 1, unit: ' mm', affects: 'all', note: 'Height of the glue patch on the face board.' },
      { key: 'dowel_d', label: 'Dowel Ø', min: 6, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Hole is this plus 2·clr. Two of them.' },
      { key: 'dowel_l', label: 'Dowel length', min: 20, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Split across the glue line. Hole is a hair deeper than the embed.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Bore and glue line. At 0 the dowel touches the hole and the boards touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the edge board off the dowels. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'face board', dims: 'side · two blind holes', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'edge board', dims: 'shelf · matching blind holes', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'dowels', dims: 'Ø8 × 30 · glue-line, not drawbored', qty: 2, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.t + P.shelf_l / 2, P.w / 2, P.h / 2], span: Math.max(P.t + P.shelf_l, P.w, P.h) + 36, theta: -0.9, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 176'
  });
})();
