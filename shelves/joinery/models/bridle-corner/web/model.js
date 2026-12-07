// Corner bridle — M08, INDEX A1-08 / A2-06. No shop seed.
// Choice: 20 mm square × 70 mm L; tenon ⅓ of thickness (the M&T rule);
// slot through the faces so two cheeks sandwich the tenon — classic frame
// bridle, open mortise, no chopping. Plan looks like a butt; the sandwich
// is the edge. Assembly: the rail slides along +y into the fork.
// Self-check, defaults len=70 stock=20 tenon_frac=0.333 clr=0.20:
//   slot 6.660; tenon 6.260 ≤ 6.660 − 2×0.20 = 6.260 (Z sandwich)
//   cheek 6.670 mm; tenon length in x = stock − clr = 19.80 (slot bottom)
//   glue 2 × 20 × 20 cheeks + 6.260 × 20 slot bottom
// Slider ends: stock=14, frac=0.20 → tenon 2.40 mm (warn < 3). frac=0.55,
// stock=20 → cheek 4.50 mm. clr=0.60, slot=6.66 → tenon 5.46. len=50
// leaves a 30 mm tail. Cheeks/tenon skip at < 0.05 mm so the mesh stays open.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, stock: 20, tenon_frac: 0.333, clr: 0.20, open: 0 };

  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }
  const pack = xs => xs.filter(Boolean);

  function derive(P) {
    const S = P.stock, L = P.len, c = P.clr;
    const slot = S * P.tenon_frac, cheek = (S - slot) / 2, tenon = slot - 2 * c;
    const over = tenon < 0.05 || cheek < 0.05 || L < S + 2;
    return {
      S, L, slot, cheek, tenon, z0: cheek + c,
      fit: tenon <= slot - 2 * c + 1e-9,
      glue: 2 * S * S + Math.max(tenon, 0) * S,
      thin: cheek < 3 || tenon < 3,
      over, gap: 2 * c,
      assembles: '+y — tenon slides into the fork'
    };
  }

  function slotted(P, D) {
    const S = P.stock, L = P.len, ch = D.cheek;
    return pack([
      box(L - S, S, S, S, 0, 0),
      box(S, S, ch, 0, 0, 0),
      box(S, S, ch, 0, 0, S - ch)
    ]);
  }
  function tenonPiece(P, D) {
    const S = P.stock, L = P.len;
    return pack([
      box(S, L - S, S, 0, S, 0),
      box(S - P.clr, S, D.tenon, 0, 0, D.z0)
    ]);
  }

  function elevation(svg, P, D) {
    const S = P.stock, L = P.len, k = 1.15, W = 320, H = 180;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const ox = 18, oy = 22;
    const X = x => ox + x * k, Y = y => oy + (L - y) * k;
    const r = (x, y, w, h, tok, o) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity="${o || '.92'}" stroke="var(--ink)" stroke-width=".4"/>`;
    const ks = 3.2, sx = 200, sz = 150;
    const Sx = z => sx + z * ks, Sz = z => sz - z * ks;
    function srect(z0, z1, tok) {
      const x = Sx(Math.min(z0, z1)), y = Sz(Math.max(z0, z1));
      return r(x, y, Math.abs(z1 - z0) * ks, Math.abs(z1 - z0) * 0 + S * ks, tok);
    }
    const cheekH = S * ks, barW = D.cheek * ks, tenW = D.tenon * ks;
    svg.innerHTML = `<g>
      ${r(X(0), Y(S), S * k, (L) * k - (L - S) * k, '--p3', '.92')}
      ${r(X(S), Y(S), (L - S) * k, S * k, '--p4', '.92')}
      ${r(X(0), Y(L), S * k, (L - S) * k, '--p4', '.55')}
      ${r(X(0), Y(S), S * k, S * k, '--p4', '.88')}
      <text x="90" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN · top cheek covers the tenon</text>
      ${r(sx, Sz(S), D.cheek * ks, S * ks, '--p4')}
      ${r(sx + D.cheek * ks + P.clr * ks, Sz(S), D.tenon * ks, S * ks, '--p3')}
      ${r(sx + (S - D.cheek) * ks, Sz(S), D.cheek * ks, S * ks, '--p4')}
      <text x="248" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">EDGE · cheeks sandwich the tenon</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">slot ${D.slot.toFixed(2)} · tenon ${D.tenon.toFixed(2)} · cheek ${D.cheek.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / bridle-corner',
    title: 'Corner bridle',
    blurb: 'An open mortise at a frame corner: two cheeks sandwich a tenon, no closed hole to chop. Assembled by default; Explode slides the tenon piece out along the rail — that slide is how it goes together. Tenon in red, fork in white.',
    meta: [['Catalogue', 'A1-08 / A2-06'], ['Coupon', '20 × 20 × 70 mm L'], ['Fit', '0.20 mm/face'], ['Status', 'design — display geometry']],
    how: [
      '<b>What it takes.</b> Shear and racking at a frame corner without a closed mortise. Weaker in torsion than a chopped mortise and tenon. <b>Not tension</b> unless you pin or wedge it.',
      '<b>How it goes together.</b> The slotted piece is a fork — two cheeks and a slot through the faces. The tenon piece slides along +y into that fork until the shoulders hit the cheek ends. Explode is that path, reversed.',
      '<b>Pine.</b> Table saw: tenon and slot in the same ⅓-thickness setup. The cheeks are the walls you have left; a chisel (not recorded) cleans the slot bottom.',
      '<b>PETG.</b> The fork prints as two walls and a tail — no waste to chop. 0.20 mm/face on the sandwich. A cheek under 3 mm peels if it is a roof.',
      '<b>Colour.</b> Tenon piece is <code>--p3</code> → Overture red PETG. Slotted piece is <code>--p4</code> → Overture white PETG. The sandwich is the point of two colours.',
      '<b>Print.</b> Fork standing on its tail, slot pointing up, so each cheek is a wall of layers not a roof. Tenon standing on its tail, pin up, so the mating faces are perimeters. Watch a thin tenon across layers — that is a barb.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / corner bridle',
      title: 'Corner bridle',
      blurb: 'A frame corner that does not need a closed hole chopped in it. One piece is a fork; the other is a tenon that slides between the two cheeks. Pull Explode and the rail comes out of the stile the way it went in.',
      meta: [['Joint', 'Corner bridle / open mortise'], ['Stock', '20 mm square coupon'], ['Fit', '0.20 mm per face'], ['Print', 'two colours, PETG']],
      how: [
        '<b>What it is for.</b> Picture frames, light doors, any corner that has to take a twist in its own plane. It takes shear and racking. It does not take a pull along the rail unless you add a pin.',
        '<b>The fork.</b> Two cheeks and a slot right through. Looking at the face of the frame you see a butt; looking at the edge you see the tenon sandwiched. That sandwich is the joint.',
        '<b>How it goes together.</b> Slide the tenon into the open end of the fork until the shoulders stop on the cheeks. There is no blind pocket and nothing to chop out of the middle.',
        '<b>Two colours.</b> Tenon in one colour, fork in the other, so the sandwich reads on the bench. Print each piece standing on its long tail, slot and tenon pointing up.',
        '<b>A printed coupon proves the slide, not the racking of a wooden door.</b> The cheeks are the walls; keep them thick enough to see.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Member length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each leg of the L, including the overlap. The tail past the joint is length − stock.' },
      { key: 'stock', label: 'Stock, square', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Section of both pieces. Slot, tenon and cheeks all scale with this.' },
      { key: 'tenon_frac', label: 'Tenon fraction', min: 0.20, max: 0.55, step: 0.01, unit: '', affects: 'all', note: 'Slot = stock × this; cheeks share what is left. The ⅓ rule is the furniture default. Too fat and the cheeks vanish.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On both faces of the sandwich. At 0 the tenon touches both cheeks. 0.20 mm is a printed PETG starting point.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Slides the tenon piece out along +y on screen. Changes nothing about the part.' }
    ],
    derive,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', P.clr > 0.45 ? 'warn' : 'ok'],
      ['Tenon / slot', D.tenon.toFixed(2) + ' / ' + D.slot.toFixed(2) + ' mm', D.fit && D.tenon > 0 ? 'ok' : 'warn'],
      ['Remaining cheek', D.cheek.toFixed(1) + ' mm', D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Tenon fraction', (P.tenon_frac * 100).toFixed(0) + ' % of stock', P.tenon_frac > 0.5 || P.tenon_frac < 0.25 ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ],
    partsTitle: 'The two pieces',
    parts: [
      { n: 1, name: 'tenon piece', dims: 'the pin · shoulders on the cheek ends', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'slotted piece', dims: 'open mortise / fork · two cheeks', qty: 1, status: 'design', tok: '--p4' }
    ],
    pieces: (P, D) => [
      { part: 2, stage: 0, tag: 'slotted', geos: slotted(P, D), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 1, stage: 1, tag: 'tenon', geos: tenonPiece(P, D), at: [0, P.open, 0], explode: [0, 42, 0] }
    ],
    view: { center: [28, 28, 10], span: 140, theta: -0.7, phi: 1.05 },
    elevation, elevationBox: '0 0 320 180'
  });
})();
