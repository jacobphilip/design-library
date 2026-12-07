// M34 loose-tenon — INDEX A2-10 / A3-25. Atlas display, mm, Z up. No seed.
// 雇い枘 yatoi-hozo / Domino-style: two rails, each mortised, a separate tenon.
// Choices: 20 mm square, rails 60, tenon 8 × 12 × 36 (18 into each). Not 8 × 20 × 40
// — that width in 20 stock is a bridle. clr 0.20/face.
// Defaults: tenon 8.00 × 12.00 in mortise 8.40 × 12.40 × 18.20 deep; cheeks 5.80;
// walls 3.80; back 41.80. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 60, w: 20, t: 20, tenon_t: 8, tenon_w: 12, tenon_l: 36, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, mH = P.tenon_t + 2 * c, mW = P.tenon_w + 2 * c, depth = P.tenon_l / 2 + c;
    const z0 = (P.t - mH) / 2, z1 = z0 + mH, tenonZ = (P.t - P.tenon_t) / 2;
    const y0 = (P.w - mW) / 2, cheek = z0, wall = y0, back = P.len - depth;
    const over = cheek < 0.05 || wall < 0.05 || back < 0.05 || P.tenon_t < 0.05 || P.tenon_w < 0.05;
    return {
      mH, mW, depth, z0, z1, tenonZ, y0, cheek, wall, back,
      glue: 2 * P.tenon_l * (P.tenon_w + P.tenon_t) + 2 * P.tenon_w * P.tenon_t,
      fit: P.tenon_t <= mH - 2 * c + 1e-9 && P.tenon_w <= mW - 2 * c + 1e-9,
      thin: cheek < 3 || wall < 3,
      over, assembles: '±x — rails onto the tenon; tenon is loose'
    };
  }

  function rail(P, D, dir) {
    const g = [], L = P.len, W = P.w, T = P.t, d = D.depth;
    const xM = dir < 0 ? -d : 0, xBody = dir < 0 ? -L : d;
    add(g, L - d, W, T, xBody, -W / 2, 0);
    add(g, d, W, D.z0, xM, -W / 2, 0);
    add(g, d, W, T - D.z1, xM, -W / 2, D.z1);
    add(g, d, D.y0, D.mH, xM, -W / 2, D.z0);
    add(g, d, D.y0, D.mH, xM, W / 2 - D.y0, D.z0);
    return g;
  }

  function pieces(P, D) {
    const ex = Math.max(P.len * 0.7, 28), tenon = [];
    add(tenon, P.tenon_l, P.tenon_w, P.tenon_t, -P.tenon_l / 2, -P.tenon_w / 2, D.tenonZ);
    return [
      { part: 1, stage: 0, tag: 'rail A', geos: rail(P, D, -1), at: [-P.open, 0, 0], explode: [-ex, 0, 0] },
      { part: 2, stage: 0, tag: 'rail B', geos: rail(P, D, 1), at: [P.open, 0, 0], explode: [ex, 0, 0] },
      { part: 3, stage: 1, tag: 'tenon', geos: tenon, at: [0, 0, Math.max(0, P.open - P.tenon_l / 2 - P.clr)], explode: [0, 0, 28] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, thickness', P.tenon_t.toFixed(2) + ' / ' + D.mH.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, width', P.tenon_w.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Mortise depth (each rail)', mm(D.depth) + ' · tenon half ' + (P.tenon_l / 2).toFixed(2), D.over ? 'warn' : 'ok'],
      ['Remaining cheek (Z)', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining wall (Y)', mm(D.wall), D.wall < 3 || D.over ? 'warn' : 'ok'],
      ['Back wall', mm(D.back), D.back < 8 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² tenon faces + floors', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 160;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -P.len - 4, xMax = P.len + 4, k = Math.min(290 / (xMax - xMin), 110 / (P.t + 10));
    const X = x => 16 + (x - xMin) * k, Z = z => 128 - z * k;
    const r = (x, z, sx, sz, tok) => {
      if (sx < 0.05 || sz < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + sz)}" width="${sx * k}" height="${sz * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    svg.innerHTML = `<g>
      ${r(-P.len, 0, P.len - D.depth, P.t, '--p3')}
      ${r(-D.depth, 0, D.depth, D.z0, '--p3')}
      ${r(-D.depth, D.z1, D.depth, P.t - D.z1, '--p3')}
      ${r(D.depth, 0, P.len - D.depth, P.t, '--p4')}
      ${r(0, 0, D.depth, D.z0, '--p4')}
      ${r(0, D.z1, D.depth, P.t - D.z1, '--p4')}
      ${r(-P.tenon_l / 2, D.tenonZ, P.tenon_l, P.tenon_t, '--p5')}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · LOOSE TENON · 雇い枘</text>
      <text x="10" y="152" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon_t.toFixed(2)}×${P.tenon_w.toFixed(2)} in ${D.mH.toFixed(2)}×${D.mW.toFixed(2)} · depth ${D.depth.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / loose-tenon',
    title: 'Loose tenon',
    blurb: 'Two rails, each with a mortise, joined by a <b>separate tenon</b> — Japanese <i>雇い枘 yatoi-hozo</i>, the factory cousin of a Domino. The tenon is not grown on either rail. Explode: rails part along x, tenon lifts. Rails red / white, tenon green.',
    meta: [['Catalogue', 'A2-10 / A3-25'], ['Coupon', '20 × 20 × 60 mm rails'], ['Tenon', '8 × 12 × 36 mm'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Shear through the tenon, alignment of the two rails. Glued it takes some tension; dry it is only a locator. It does not take bending like a haunched rail-to-stile, and it is not a knockdown (no wedge, no pin).',
      '<b>How it goes together.</b> Tenon into rail A along +x until it hits the floor, then rail B onto the other half. Either rail can go first. Explode is that path reversed, with the tenon lifted so you can see it is loose.',
      '<b>Pine.</b> Drill / router for both mortises; a printed jig is the no-chisel route (A5-34). Depth stops matter — a through mortise here is a different joint. Grain along each rail; the tenon grain along its length.',
      '<b>PETG.</b> 0.20 mm/face. Print each rail on the meeting face, mortise up, so the cheeks are walls. Print the tenon on a cheek so shear is across roads. A standing tenon shears on a layer.',
      '<b>Colour.</b> Rail A <code>--p3</code> → Overture red PETG. Rail B <code>--p4</code> → Overture white. Tenon <code>--p5</code> → Overture green — the third spool because it is the connector.',
      '<b>Watch.</b> Full-width tenon in square stock is a bridle, not this. Cheeks under 3 mm peel. At <code>clr = 0</code> faces touch. Naming of yatoi-hozo is traditional-but-unverified against JAANUS in this file.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / loose tenon',
      title: 'Loose tenon',
      blurb: 'Two members, each cut with a mortise, joined by a separate tenon that belongs to neither. The Japanese name is <b>雇い枘</b>, romanised <b>yatoi-hozo</b> (hired tenon); the factory cousin is a Domino. The naming is traditional-but-unverified here. Turn it, then explode: the rails part, the tenon lifts out.',
      meta: [['Joint', 'Loose tenon · 雇い枘 yatoi-hozo'], ['Takes', 'shear, alignment; tension only if glued'], ['Does not take', 'bending like a haunched stile joint; not a knockdown'], ['Coupon', '20 mm square rails · 8 × 12 × 36 mm tenon']],
      how: [
        '<b>What it is for.</b> Joining two rails (or a rail to a stile) when neither piece can grow a tenon — repairs, frames, anything a biscuit is too weak for. The tenon is the part you can print or mill as a blank.',
        '<b>The name.</b> 雇い枘, yatoi-hozo — a tenon you hire rather than grow. Traditional Japanese term, not checked against a particular JAANUS page on this coupon. Domino is the Western machine version of the same idea.',
        '<b>Putting it together.</b> Mortise both ends. Slide the tenon into one, then the other on. Explode on this page is that path run backwards.',
        '<b>Cutting and printing.</b> In pine, keep the tenon about a third of the thickness and a few millimetres from every edge. Printed: rails with the mortise facing the bed, tenon on its cheek.',
        '<b>Colour.</b> Each rail its own colour, tenon a third — the connector is the piece you are meant to see.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Rail length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each rail, from the meeting face back. Back wall = length − mortise depth.' },
      { key: 'w', label: 'Stock width', min: 14, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Y. Remaining wall each side of the mortise is (width − tenon − 2·clr) / 2.' },
      { key: 't', label: 'Stock thickness', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Z. Cheeks are (thickness − tenon − 2·clr) / 2. The ⅓-thickness rule.' },
      { key: 'tenon_t', label: 'Tenon thickness', min: 4, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Z of the floating tenon. Thicker eats the cheeks; thinner shears.' },
      { key: 'tenon_w', label: 'Tenon width', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Y of the tenon. Full width of the stock is a bridle, not a pocket.' },
      { key: 'tenon_l', label: 'Tenon length', min: 20, max: 50, step: 1, unit: ' mm', affects: 'all', note: 'Total. Half goes into each rail, plus clearance at each floor.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr on Y and Z; each floor gets one clr. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Parts the rails and lifts the tenon on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two rails and a tenon',
    parts: [
      { n: 1, name: 'rail A', dims: 'left · mortise in the meeting face', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'rail B', dims: 'right · mortise in the meeting face', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'tenon', dims: 'loose / yatoi-hozo', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, P.t / 2], span: P.len * 2 + 28, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 160'
  });
})();
