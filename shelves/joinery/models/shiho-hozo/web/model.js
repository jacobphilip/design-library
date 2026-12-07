// M101 shiho-hozo — INDEX A3-22. 四方枘 shihō-hozo, four-way tenon.
// ⚠ No plate. Post + two beams halved over each other, both tenoned down.
// A along X, lower half, south tenon; B along Y, upper, north tenon through A.
// Load −Z into the post (stopping face: post cap); tenons locate; no uplift.
// Mortises derived from the tenon; B’s tenon runs through the lap gap into B.
// Defaults: tenon 6.00 in 6.40; between 3.60; cheeks 6.80. Stages: B 1, A/post 2.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_h: 60, beam_l: 80, tenon: 6, tenon_l: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, mid = s / 2, t = P.tenon, d = P.tenon_l, y0 = -s / 2;
    const tF = t + 2 * c, aY0 = -s / 4 - t / 2, aY1 = aY0 + t, bY0 = s / 4 - t / 2, bY1 = bY0 + t;
    const xLo = -t / 2 - c, xHi = t / 2 + c, cheek = (s - tF) / 2, between = bY0 - c - (aY1 + c);
    const southP = aY0 - c - y0, northP = y0 + s - (bY1 + c);
    const southH = bY0 - c - y0, northH = y0 + s - (bY1 + c);
    const over = cheek < 0.05 || between < 0.05 || mid < 0.05 || d >= P.post_h || tF >= s ||
      aY0 < y0 - 1e-9 || bY1 > -y0 + 1e-9;
    return {
      mid, tF, aY0, aY1, bY0, bY1, xLo, xHi, cheek, between, d, y0,
      southP, northP, southH, northH,
      glue: 2 * t * t,
      fit: t <= tF - 2 * c + 1e-9,
      thin: cheek < 3 || between < 3,
      over, assembles: '−z — A onto the post, then B through A into the post'
    };
  }

  function postGeos(P, D) {
    const g = [], s = P.s, h = P.post_h, y0 = D.y0;
    add(g, s, s, h - D.d, y0, y0, -h);
    add(g, D.cheek, s, D.d, y0, y0, -D.d);
    add(g, D.cheek, s, D.d, D.xHi, y0, -D.d);
    add(g, D.tF, D.southP, D.d, D.xLo, y0, -D.d);
    add(g, D.tF, D.between, D.d, D.xLo, D.aY1 + P.clr, -D.d);
    add(g, D.tF, D.northP, D.d, D.xLo, D.bY1 + P.clr, -D.d);
    return g;
  }
  function beamA(P, D) {
    const g = [], s = P.s, L = P.beam_l, y0 = D.y0, mid = D.mid;
    add(g, (L - s) / 2, s, s, -L / 2, y0, 0);
    add(g, (L - s) / 2, s, s, mid, y0, 0);
    add(g, D.cheek, s, mid, y0, y0, 0);
    add(g, D.cheek, s, mid, D.xHi, y0, 0);
    add(g, D.tF, D.southH, mid, D.xLo, y0, 0);
    add(g, D.tF, D.northH, mid, D.xLo, D.bY1 + P.clr, 0);
    add(g, P.tenon, P.tenon, D.d, -P.tenon / 2, D.aY0, -D.d);
    return g;
  }
  function beamB(P, D) {
    const g = [], s = P.s, L = P.beam_l, x0 = -s / 2, mid = D.mid;
    add(g, s, (L - s) / 2, s, x0, -L / 2, 0);
    add(g, s, (L - s) / 2, s, x0, mid, 0);
    add(g, s, s, s - mid - P.clr, x0, x0, mid + P.clr);
    add(g, P.tenon, P.tenon, D.d + mid + P.clr, -P.tenon / 2, D.bY0, -D.d);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], stage: 2, explode: [0, 0, -24] },
      { part: 2, tag: 'beam A', geos: beamA(P, D), at: [0, 0, P.open * 0.5], stage: 2, explode: [0, 0, 22] },
      { part: 3, tag: 'beam B', geos: beamB(P, D), at: [0, 0, P.open], stage: 1, explode: [0, 0, 44] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise', P.tenon.toFixed(2) + ' / ' + D.tF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'ok'],
      ['Tenon depth', P.tenon_l.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Cheek each side of tenons', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Wall between tenons', mm(D.between), D.between < 3 || D.over ? 'warn' : 'ok'],
      ['Lap gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Tenon ends (2)', D.glue.toFixed(0) + ' mm² into the post', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 2.2, X = x => 88 + x * k, Y = y => 84 - y * k, Sx = x => 230 + x * k, Sz = z => 130 - z * k;
    const r = (x, y, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const s = P.s, t = P.tenon;
    svg.innerHTML = `<g>
      ${r(X(-s / 2), Y(s / 2), s * k, s * k, '--p3')}
      ${r(X(-t / 2), Y(D.aY1), t * k, t * k, '--p4')}
      ${r(X(-t / 2), Y(D.bY1), t * k, t * k, '--p5')}
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 四方枘 · A south, B north</text>
      ${r(Sx(-s / 2), Sz(0), s * k, P.post_h * 0.35, '--p3')}
      ${r(Sx(-s / 2), Sz(D.mid), s * k, D.mid * k, '--p4')}
      ${r(Sx(-s / 2), Sz(s), s * k, (s - D.mid - P.clr) * k, '--p5')}
      <path d="M${Sx(0)} ${Sz(s + 10)} L${Sx(0)} ${Sz(s)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="230" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · −Z into the post</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon.toFixed(1)}/${D.tF.toFixed(2)} · between ${D.between.toFixed(1)} · cheek ${D.cheek.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / shiho-hozo',
    title: 'Shihō-hozo',
    blurb: '<b>四方枘 shihō-hozo</b> — two beams halved over a post, both tenoned down into the cap. Geometry from the catalogue’s description, not yet checked against a plate. Post red, beam A white, beam B green.',
    meta: [['Catalogue', 'A3-22'], ['Coupon', 'post 20 × 20 × 60 · beams 80'], ['Tenons', '6 × 6 × 8 · A south, B north through A'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z from the roof through the beams into the post (hashira). The tenons locate. The half-lap takes some racking. It does not take uplift: both tenons pull out +Z (no pin on this coupon). Geometry from the catalogue’s description, not yet checked against a plate.',
      '<b>How it goes together.</b> Drop A onto the post (south tenon). Then drop B onto A: B’s tenon passes through a hole in A’s lap into the north mortise. Explode lifts B first, then A. A first, B second — that is the crowding.',
      '<b>Pine.</b> GAP chisels. The wall between the two mortises is the one that splits. Grain along the post (vertical) and along each beam. Four-beam versions crowd this worse.',
      '<b>PETG.</b> 0.20 mm/face on the tenons and at the lap (1·clr). Print the post on its top, mortises up. Print A on the lap underside so the hole is a wall. Print B on the lap so the long tenon is a wall.',
      '<b>Colour.</b> Post <code>--p3</code> → Overture red PETG. Beam A <code>--p4</code> → Overture white (lower). Beam B <code>--p5</code> → Overture green (upper, through A). Three colours so the lap and both tenons read.',
      '<b>Name.</b> 四方枘, romanised shihō-hozo (also 四方実 shiho-zane). Four-way tenon at a column capital. This coupon is two of the four. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / shiho-hozo',
      title: 'Shihō-hozo — four-way tenon',
      blurb: 'Two beams crossing on top of a post, halved over each other, each with a tenon down into the post. Japanese <b>四方枘</b>, romanised <b>shihō-hozo</b> (four-direction tenon). Geometry from the catalogue’s description, not yet checked against a plate. The post is the standing member; beam A is the lower crossing; beam B is the upper, its tenon passing through A. Turn it, then explode — B lifts, then A, off the post.',
      meta: [['Joint', '四方枘 shihō-hozo · four-way tenon'], ['Takes', 'roof load down the post; the tenons locate'], ['Does not take', 'uplift — the tenons pull out the way they went in'], ['Coupon', '20 mm square post · two 6 × 6 tenons']],
      how: [
        '<b>What it is for.</b> The top of a post where beams meet. Compression from the roof goes down the post; the tenons keep the beams from wandering.',
        '<b>The name.</b> 四方枘, shihō-hozo — 四方 four directions, 枘 a tenon. Also 四方実 shiho-zane. The standing piece is the post; the lower crossing is beam A; the upper is beam B. Geometry from the catalogue’s description, not yet checked against a plate.',
        '<b>Putting it together.</b> Drop beam A onto the post, then beam B onto A. B’s tenon goes through A into the post. Explode on this page is that drop reversed.',
        '<b>Cutting and printing.</b> In pine the wall between the two mortises is the one that splits. Printed: post with the pockets up; each beam on its lap so the tenon is a wall of plastic.',
        '<b>Colour.</b> Post one colour, each beam another, so the lap and both tenons are seams you can read. The arrow on the drawing is the load down into the post.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Square post and both beams. Cheeks beside the tenons are (stock − tenon − 2·clr) / 2.' },
      { key: 'post_h', label: 'Post height', min: 40, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Below the cap. Mortises are in the top tenon-length of this.' },
      { key: 'beam_l', label: 'Beam length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each beam, centred on the post.' },
      { key: 'tenon', label: 'Tenon size', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Square tenons. Mortises, the hole in A, and the wall between them all follow this. Larger eats that wall.' },
      { key: 'tenon_l', label: 'Tenon depth', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post. B’s tenon is this plus half the stock plus the lap clearance, so it stays joined to B.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the tenons (2·clr) and at the lap (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B fully and A half as far. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Post and two beams',
    parts: [
      { n: 1, name: 'post', dims: 'two mortises in the cap', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'beam A', dims: 'lower half-lap · south tenon', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'beam B', dims: 'upper half-lap · north tenon through A', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, 8], span: P.beam_l + 20, theta: -0.75, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
