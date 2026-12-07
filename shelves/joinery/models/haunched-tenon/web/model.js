// M32 haunched-tenon — INDEX A2-07. Atlas display, mm, Z up. No seed.
// Door-frame: rail tenon + haunch filling the stile’s panel groove; stile has
// groove + stub mortise and a top horn. Choices: 20 square, 70 members, tenon
// 6.5 × 14 (~⅓, stub), groove 6 (= haunch), horn 8. clr 0.20/face.
// Self-check defaults: tenon 6.50 in 6.90 Y, 14.00 in 14.20 X; haunch 6.00 in
// 6.40 Y, 6.00 in 6.20 X; groove cheeks 6.80; mortise back 5.80; tenon H 14.00.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    stock: 20, len: 70, tenon_t: 6.5, tenon_l: 14,
    groove: 6, horn: 8, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, S = P.stock, L = P.len, G = P.groove;
    const tZ0 = L - P.horn - S, tZ1 = L - P.horn;
    const hZ0 = tZ0, hZ1 = tZ0 + G, tenZ0 = hZ1, tenZ1 = tZ1, tenH = tenZ1 - tenZ0;
    const mW = P.tenon_t + 2 * c, mD = P.tenon_l + c, gW = G + 2 * c, gD = G + c;
    const cheek = (S - gW) / 2, back = S - mD, body = L - P.tenon_l;
    const over = tZ0 < 0.05 || tenH < 0.05 || P.tenon_t < 0.05 || back < 0.05 ||
      cheek < 0.05 || gW >= S || mW >= S || body < 0.05 || P.horn < 0 ||
      G > P.tenon_t + 1e-9;   // a haunch wider than the tenon is not a haunch — the groove cuts into the mortise cheeks (session, 2026-09-17)
    return {
      tZ0, tZ1, hZ0, hZ1, tenZ0, tenZ1, tenH, mW, mD, gW, gD, cheek, back, body,
      haunchY: G, haunchX: G,
      mY0: -mW / 2, mY1: mW / 2, gY0: -gW / 2, gY1: gW / 2,
      mZ0: tenZ0 - c, mZ1: tenZ1 + c,
      glue: 2 * P.tenon_l * tenH + 2 * G * G,
      fit: P.tenon_t <= mW - 2 * c + 1e-9,
      thin: cheek < 3 || back < 3 || tenH < 3,
      over, assembles: '+x — tenon into the mortise, haunch into the groove'
    };
  }

  function railGeos(P, D) {
    const g = [], S = P.stock, y0 = -S / 2, y1 = S / 2;
    add(g, D.body, S, D.tenH, -D.body, y0, D.tenZ0);
    add(g, P.tenon_l, P.tenon_t, D.tenH, 0, -P.tenon_t / 2, D.tenZ0);
    add(g, D.body, D.gY0 - y0, P.groove, -D.body, y0, D.hZ0);
    add(g, D.body, y1 - D.gY1, P.groove, -D.body, D.gY1, D.hZ0);
    add(g, D.haunchX, D.haunchY, P.groove, 0, -D.haunchY / 2, D.hZ0);
    return g;
  }
  function stileGeos(P, D) {
    const g = [], S = P.stock, L = P.len, y0 = -S / 2, y1 = S / 2;
    add(g, S, D.gY0 - y0, D.mZ0, 0, y0, 0);
    add(g, S, y1 - D.gY1, D.mZ0, 0, D.gY1, 0);
    add(g, S - D.gD, D.gW, D.mZ0, D.gD, D.gY0, 0);
    add(g, S, D.mY0 - y0, D.mZ1 - D.mZ0, 0, y0, D.mZ0);
    add(g, S, y1 - D.mY1, D.mZ1 - D.mZ0, 0, D.mY1, D.mZ0);
    add(g, S - D.mD, D.mW, D.mZ1 - D.mZ0, D.mD, D.mY0, D.mZ0);
    add(g, S, D.gY0 - y0, L - D.mZ1, 0, y0, D.mZ1);
    add(g, S, y1 - D.gY1, L - D.mZ1, 0, D.gY1, D.mZ1);
    add(g, S - D.gD, D.gW, L - D.mZ1, D.gD, D.gY0, D.mZ1);
    return g;
  }

  function pieces(P, D) {
    const ex = Math.max(D.body * 0.7, 28);
    return [
      { part: 1, tag: 'rail', geos: railGeos(P, D), at: [-P.open, 0, 0], explode: [-ex, 0, 0] },
      { part: 2, tag: 'stile', geos: stileGeos(P, D), at: [0, 0, 0], explode: [18, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    const frac = P.tenon_t / P.stock;
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, thickness', P.tenon_t.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, length', P.tenon_l.toFixed(2) + ' / ' + D.mD.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Tenon fraction', (frac * 100).toFixed(1) + '% of stock', frac < 0.25 || frac > 0.4 ? 'warn' : 'ok'],
      ['Haunch / groove, Y', D.haunchY.toFixed(2) + ' / ' + D.gW.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Haunch / groove, depth', D.haunchX.toFixed(2) + ' / ' + D.gD.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Groove cheeks / mortise back', mm(D.cheek) + ' / ' + mm(D.back), D.thin || D.over ? 'warn' : 'ok'],
      ['Glue area (tenon + haunch)', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 180;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -D.body - 6, xMax = P.stock + 8, zMax = P.len + 4;
    const k = Math.min(290 / (xMax - xMin), 140 / (zMax + 2));
    const X = x => 16 + (x - xMin) * k, Z = z => 158 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    svg.innerHTML = `<g>
      ${r(-D.body, D.tenZ0, D.body, D.tenH, '--p3')}
      ${r(0, D.tenZ0, P.tenon_l, D.tenH, '--p3')}
      ${r(0, D.hZ0, D.haunchX, P.groove, '--p3')}
      ${r(0, 0, P.stock, D.mZ0, '--p4')}
      ${r(D.mD, D.mZ0, P.stock - D.mD, D.mZ1 - D.mZ0, '--p4')}
      ${r(0, D.mZ1, P.stock, P.len - D.mZ1, '--p4')}
      ${r(D.gD, 0, P.stock - D.gD, D.mZ0, '--p4')}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · HAUNCH FILLS THE GROOVE · HORN ABOVE THE RAIL</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon_t.toFixed(1)} in ${D.mW.toFixed(1)} · haunch ${D.haunchX.toFixed(1)} in ${D.gD.toFixed(1)} · back ${D.back.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / haunched-tenon',
    title: 'Haunched tenon',
    blurb: 'A rail tenon with a <b>haunch</b> that fills the stile’s panel groove, so the groove does not show as a hole at the corner. The stile is groove + stub mortise + a top horn. Door-frame joint, ⅓-thickness tenon. Explode pulls the rail out. Rail red, stile white.',
    meta: [['Catalogue', 'A2-07'], ['Coupon', '20 mm square · 70 mm members'], ['Tenon', '6.5 × 14 stub · ~⅓'], ['Groove / haunch', '6 mm'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Shoulders bear. The tenon takes shear and locates the rail. The haunch fills the groove so a panel groove running the stile does not blow out as a hole on the end — and so there is no gap at the panel corner. It is still a stub M&T: it does not take withdrawal like a pegged or wedged tenon, and it does not take racking like a brace.',
      '<b>How it goes together.</b> Rail slides +x: tenon into the mortise, haunch into the groove, same motion. The groove on the rail’s panel edge meets the stile groove. Explode is that slide reversed. A mid-rail uses the same haunch on the panel side; this coupon is a top-rail with a horn.',
      '<b>Pine.</b> Drill press for the mortise; <b>GAP: chisels</b> to square it and to cut the haunch. Table saw / router for the groove (same cutter on rail and stile). Grain along each member. Tenon about a third; greedy tenon leaves no cheek.',
      '<b>PETG.</b> 0.20 mm/face. Print the rail on its side so the tenon and haunch are walls along their length. Print the stile on its face (the groove as a slot in the bed plane). A haunch standing in layers peels at the step.',
      '<b>Colour.</b> Rail <code>--p3</code> → Overture red PETG. Stile <code>--p4</code> → Overture white. Two colours so the haunch seating in the groove is the seam you can read. No third spool — the haunch is part of the rail.',
      '<b>Watch.</b> Groove cheeks under 3 mm split. Mortise back under 3 mm peels (raise tenon length and it becomes through). At <code>clr = 0</code> faces touch. Horn under ~8 mm in pine blows out the end.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / haunched tenon',
      title: 'Haunched tenon',
      blurb: 'A rail meeting a stile, with a short extra step on the tenon — the haunch — that fills the groove the panel sits in. Without it, that groove would show as a hole at the corner. This is the ordinary door-frame joint: tenon about a third of the stock, stub (not through), a horn of stile past the rail. Turn it, then explode: the rail comes out along the tenon.',
      meta: [['Joint', 'Haunched mortise and tenon · door-frame'], ['Takes', 'shoulder bearing, shear in the tenon, groove filled at the corner'], ['Does not take', 'withdrawal without a peg or wedge; racking like a brace'], ['Coupon', '20 mm square · 6.5 mm tenon · 6 mm haunch']],
      how: [
        '<b>What it is for.</b> Frame-and-panel doors and the same corner on a cabinet face. The tenon holds the rail to the stile; the haunch is there because both members are grooved for a panel.',
        '<b>Putting it together.</b> Slide the rail in. The tenon enters the mortise and the haunch enters the groove in the same motion. Explode on this page is that slide run backwards.',
        '<b>Cutting and printing.</b> In pine keep the tenon about a third of the thickness and leave a horn past the rail. Printed: lay the rail on its side so the tenon is a wall, the stile on its face so the groove is a slot.',
        '<b>Colour.</b> Rail one colour, stile the other — the haunch sitting in the groove is the seam. The haunch is not a third part; it is a step on the rail.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'stock', label: 'Stock (square)', min: 14, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'Stile and rail section. Groove cheeks are (stock − groove − 2·clr) / 2.' },
      { key: 'len', label: 'Member length', min: 56, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Stile height and rail length including the tenon. Horn sits above the rail.' },
      { key: 'tenon_t', label: 'Tenon thickness', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'The ⅓-thickness rule. Thicker eats the stile; thinner shears.' },
      { key: 'tenon_l', label: 'Tenon length', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Stub depth. Back wall of the mortise is stock − length − clr. Meet the stock and it goes through.' },
      { key: 'groove', label: 'Groove / haunch', min: 4, max: 8, step: 0.5, unit: ' mm', affects: 'all', note: 'Panel-groove width and depth, and the haunch that fills it. Same cutter on both members.' },
      { key: 'horn', label: 'Top horn', min: 4, max: 14, step: 1, unit: ' mm', affects: 'all', note: 'Stile past the rail. Short horns split in pine when you chop the mortise.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr on cheeks; +clr at the mortise floor and groove floor. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the rail on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Rail and stile',
    parts: [
      { n: 1, name: 'rail', dims: 'tenon + haunch + panel groove', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'stile', dims: 'groove + stub mortise + horn', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.stock / 2 - 8, 0, (D.tZ0 + D.tZ1) / 2], span: P.len + 24, theta: -0.65, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
