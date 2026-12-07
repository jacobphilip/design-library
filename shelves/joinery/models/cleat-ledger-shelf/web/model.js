// M95 cleat-ledger-shelf — INDEX A2-23. Ledger, not a French cleat. SEED loft.
// Wall stub, 20×20 cleat screwed to it, shelf loose on the cleat top.
// Load −Z of the shelf onto the cleat top (stopping face). Screws take shear
// −Z and the couple that would peel the cleat. Shelf lifts +Z freely.
// Default shelf_l 32: COM at wall+16 sits 4 mm inside the ledger edge.
// Warn when COM passes the edge (shelf_l > 2·cleat_t).
// Explode: screws 0 (+x), shelf 1 (+z), cleat 2 (+x); wall stays.
// Defaults: Ø4.00 in Ø4.40; embed 12.00 in 12.20; COM on the cleat.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    wall_t: 20, wall_w: 70, wall_h: 70, cleat_t: 20, cleat_h: 20, cleat_z: 20,
    shelf_t: 20, shelf_l: 32, screw_d: 4, embed: 12, head_d: 8, head_t: 3,
    clr: 0.20, open: 0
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
    const c = P.clr, holeR = P.screw_d / 2 + c, holeD = P.embed + c;
    const zC = P.cleat_z + P.cleat_h / 2, yS = P.wall_w / 3, zTop = P.cleat_z + P.cleat_h;
    const back = P.wall_t - holeD, cheek = (P.cleat_h - 2 * holeR) / 2;
    const inset = yS - holeR >= 0.05 && cheek >= 0.05 && zC - holeR >= 0.05;
    const xCom = P.wall_t + P.shelf_l / 2, ledger = P.wall_t + P.cleat_t;
    const tips = xCom > ledger + 1e-9;
    const over = back < 0.05 || P.embed < 0.05 || !inset || zTop + P.shelf_t > P.wall_h + 8;
    return {
      holeR, holeD, zC, yS, zTop, back, cheek, inset, xCom, ledger, tips,
      ySs: [yS, P.wall_w - yS], xC: P.wall_t, xHead: P.wall_t + P.cleat_t,
      shank: P.embed + P.cleat_t, glue: P.cleat_t * P.wall_w,
      seat: Math.min(P.shelf_l, P.cleat_t) * P.wall_w,
      thin: back < 3 || cheek < 3, over,
      assembles: 'screws +x out of the wall; shelf +z off the cleat; cleat last'
    };
  }

  function yz(P, D, z0, z1) {
    const s = A.poly([[0, z0], [P.wall_w, z0], [P.wall_w, z1], [0, z1]]);
    for (const y of D.ySs) s.holes.push(A.circ(D.holeR, y, D.zC));
    return s;
  }

  function wallGeos(P, D) {
    const g = [];
    add(g, D.back, P.wall_w, P.wall_h, 0, 0, 0);
    push(g, alongX(yz(P, D, 0, P.wall_h), D.back, D.holeD));
    return g;
  }
  function cleatGeos(P, D) {
    const g = [];
    push(g, alongX(yz(P, D, P.cleat_z, P.cleat_z + P.cleat_h), D.xC, P.cleat_t));
    return g;
  }

  function pieces(P, D) {
    const rs = P.screw_d / 2, rh = P.head_d / 2, xS = P.wall_t - P.embed;
    const screws = D.ySs.map((y, i) => ({
      part: 4, tag: 'screw ' + (i + 1),
      geos: [
        A.cyl(rs, rs, D.shank, 0, 0, 0).rotateY(Math.PI / 2).translate(xS, y, D.zC),
        A.cyl(rh, rh, P.head_t, 0, 0, 0).rotateY(Math.PI / 2).translate(D.xHead, y, D.zC)
      ],
      at: [P.open * 0, 0, 0], stage: 0, explode: [60, 0, 0]
    }));
    const shelf = [];
    add(shelf, P.shelf_l, P.wall_w, P.shelf_t, P.wall_t, 0, D.zTop);
    return [
      { part: 1, tag: 'wall', geos: wallGeos(P, D), at: [0, 0, 0], stage: 2, explode: [0, 0, 0] },
      { part: 2, tag: 'cleat', geos: cleatGeos(P, D), at: [0, 0, 0], stage: 2, explode: [16, 0, 0] },
      { part: 3, tag: 'shelf', geos: shelf, at: [0, 0, P.open], stage: 1, explode: [0, 0, 36] },
      ...screws
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Shank / bore', 'Ø' + P.screw_d.toFixed(2) + ' in Ø' + (2 * D.holeR).toFixed(2), D.over ? 'warn' : 'ok'],
      ['Embed / hole in wall', mm(P.embed) + ' / ' + mm(D.holeD), D.over ? 'warn' : 'ok'],
      ['Wall behind the hole', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Cleat cheeks', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Shelf COM / ledger edge', D.xCom.toFixed(1) + ' / ' + D.ledger.toFixed(1) + ' mm', D.tips ? 'warn' : 'ok'],
      ['Bearing (cleat top)', D.seat.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 176');
    const xMax = P.wall_t + P.shelf_l + 8, k = Math.min(190 / xMax, 120 / (P.wall_h + 8));
    const X = x => 24 + x * k, Zt = z => 152 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return '<rect x="' + X(x) + '" y="' + Zt(z + h) + '" width="' + (w * k) + '" height="' + (h * k) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>';
    };
    const ax = X(P.wall_t + P.cleat_t / 2), a0 = Zt(D.zTop + P.shelf_t + 10), a1 = Zt(D.zTop);
    svg.innerHTML = '<g>' +
      r(0, 0, P.wall_t, P.wall_h, '--p3') +
      r(P.wall_t, P.cleat_z, P.cleat_t, P.cleat_h, '--p4') +
      r(P.wall_t, D.zTop, P.shelf_l, P.shelf_t, '--p5') +
      r(P.wall_t - P.embed, D.zC - P.screw_d / 2, D.shank, P.screw_d, '--p6') +
      '<path d="M' + ax + ' ' + a0 + ' L' + ax + ' ' + a1 + ' m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>' +
      '<text x="' + (ax + 8) + '" y="' + ((a0 + a1) / 2) + '" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>' +
      '<circle cx="' + X(D.xCom) + '" cy="' + Zt(D.zTop + P.shelf_t / 2) + '" r="3" fill="none" stroke="var(--ink)" stroke-width="1"/>' +
      '<path d="M' + X(D.ledger) + ' ' + Zt(D.zTop + 8) + ' L' + X(D.ledger) + ' ' + Zt(D.zTop - 6) + '" fill="none" stroke="var(--ink)" stroke-width=".6" stroke-dasharray="2 2"/>' +
      '<text x="' + (X(D.xCom) + 6) + '" y="' + Zt(D.zTop + P.shelf_t / 2) + '" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">' + (D.tips ? 'COM — TIPS' : 'COM') + '</text>' +
      '<text x="16" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · SHELF ON CLEAT TOP · SCREWS INTO THE WALL</text>' +
      '<text x="10" y="170" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">stopping face = cleat top · COM ' + D.xCom.toFixed(1) + ' / edge ' + D.ledger.toFixed(1) + '</text>' +
      '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / cleat-ledger-shelf',
    title: 'Cleat ledger shelf',
    blurb: 'A <b>shelf sitting on a cleat</b> screwed to a wall stub. The cleat bears; two screws hold the cleat; the shelf is loose and lifts off. Default depth keeps the centre of mass on the cleat — lengthen it past twice the cleat and it tips. Not a French cleat. Wall red, cleat white, shelf green, screws purple.',
    meta: [['Catalogue', 'A2-23'], ['Seed', 'loft tread / bookcase cleats'], ['Coupon', 'cleat 20 × 20 × 70 · shelf 32'], ['Screws', 'Ø4 · two, into the wall']],
    how: [
      '<b>What it takes.</b> Shelf load −Z onto the <b>cleat top</b> — that is the stopping face. The cleat is in compression. Screws take shear (−Z) and the couple that would peel the cleat off the wall. The shelf does not take uplift: it lifts +Z freely. If the shelf’s centre of mass passes the ledger’s front edge it tips — shorten it, or screw the shelf down into the cleat (not on this coupon). Anti-tip of a bookcase is extra screws into studs.',
      '<b>How it goes together.</b> Screw the cleat to the wall (screws −X). Set the shelf on it. Explode: screws out first, then the shelf lifts, then the cleat comes off. Open lifts only the shelf.',
      '<b>Pine.</b> Saw the cleat; drill the wall. SEED: loft tread cleats and bookcase back cleats in ¾″ ACX. Grain of the cleat along the wall. Do not ask the screws to hold a shelf by themselves with no cleat under it.',
      '<b>PETG.</b> Print the wall on its back, the cleat on its wall face, the shelf on its face, the screws on their side. Smooth shanks are stand-ins — a real wood screw wants a pilot. At <code>clr = 0</code> the shank touches the bore.',
      '<b>Colour.</b> Wall <code>--p3</code> → Overture red. Cleat <code>--p4</code> → Overture white. Shelf <code>--p5</code> → Overture green. Screws <code>--p6</code> → Anycubic translucent purple, qty 2. Four colours so the loose shelf is not confused with the fastened cleat.',
      '<b>Watch.</b> This is not M23. A French cleat locks with a bevel; a ledger is a square strip. Cheeks under 3 mm split when you drive. The page warns when the shelf would tip.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / cleat ledger',
      title: 'Cleat ledger shelf',
      blurb: 'A strip of wood screwed to the wall, and a shelf sitting on it. The strip takes the weight. The screws hold the strip. The shelf just rests — lift it and it comes away. Keep the shelf’s centre of mass over the strip or it tips. Turn it, then explode: screws out, shelf up, cleat off.',
      meta: [
        ['Joint', 'Ledger cleat under a loose shelf'],
        ['Takes', 'bearing on the cleat top; screws hold the cleat'],
        ['Does not take', 'uplift of the shelf; a French-cleat lock; a tip past the ledger edge'],
        ['Coupon', '20 × 20 mm cleat · 32 mm shelf · two screws']
      ],
      how: [
        '<b>What it is for.</b> A shelf, a tread, a bookcase back — anything that can sit on a strip and does not have to lock against being lifted. If the shelf sticks out past twice the strip, it tips unless you screw it down. The wall, the cleat, the shelf, the screws.',
        '<b>Putting it together.</b> Screw the cleat to the wall, set the shelf on top. Explode on this page is screws out, then the shelf lifting off, then the cleat.',
        '<b>Cutting and printing.</b> In pine, a square strip and two screws. Printed parts show the seat and the holes; use steel screws in the working joint.',
        '<b>Colour.</b> Wall, cleat, shelf and screws each their own colour, so the loose seat is obvious.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'wall_t', label: 'Wall thickness', min: 16, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'Remaining wall behind the screw is this minus embed minus clr.' },
      { key: 'cleat_h', label: 'Cleat height', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Z of the strip. Cheeks around the shank shrink as this shrinks or the screw grows.' },
      { key: 'shelf_l', label: 'Shelf depth', min: 24, max: 70, step: 1, unit: ' mm', affects: 'all', note: 'X, from the wall face. Centre of mass must stay over the cleat (depth ≤ twice the cleat) or the shelf tips.' },
      { key: 'embed', label: 'Screw embed in wall', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Blind hole depth is this plus clr. Must stay inside the wall.' },
      { key: 'screw_d', label: 'Screw Ø', min: 3, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Smooth shank stand-in. Bore is this plus 2·clr.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Around each shank. At 0 the shank touches the bore. Shelf still sits on the cleat.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the shelf. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'wall', dims: 'stub · two blind screw holes', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'cleat', dims: 'ledger · through holes', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'shelf', dims: 'loose on the cleat top', qty: 1, status: 'design', tok: '--p5' },
      { n: 4, name: 'screws', dims: 'shank + head · into the wall', qty: 2, status: 'design', tok: '--p6' }
    ],
    view: (P) => ({ center: [P.wall_t + P.shelf_l / 2, P.wall_w / 2, P.wall_h / 2], span: Math.max(P.wall_t + P.shelf_l, P.wall_w, P.wall_h) + 36, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 176'
  });
})();
