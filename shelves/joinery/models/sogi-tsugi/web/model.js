// M70 sogi-tsugi — INDEX A3-09. 殺継 sogitsugi. JAANUS: "a simple butt joint made
// stronger by splicing the ends of a timber obliquely and joining the matching
// surfaces from the top with a type of nail called awasekugi … the oblique cut
// rarely exceeded a 30 degree angle … used to extend the length of rafters."
// Load: axial compression along x, stopped by the scarf faces. Nails locate.
// No tension. ang from the long axis; 30° = JAANUS max (shortest scarf).
// A below the diagonal, B above. Two Ø2.5×30 nails −z through the lap.
// Defaults: 30° → L=34.64; nail 2.50 in 2.90; gap 0.20/face; at clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, ang: 30, nail_d: 2.5, nail_l: 30, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function pushXZ(g, pts, y0, y1) {
    if (!pts || y1 - y0 < 0.05) return;
    g.push(A.extrude(A.poly(pts), y1 - y0, 0).rotateX(Math.PI / 2).translate(0, y1, 0));
  }
  function trapA(a, b, zA) {
    const za = zA(a), zb = zA(b);
    if (za < 0.05 && zb < 0.05) return null;
    if (zb < 0.05) return [[a, 0], [b, 0], [a, za]];
    if (za < 0.05) return [[a, 0], [b, 0], [b, zb]];
    return [[a, 0], [b, 0], [b, zb], [a, za]];
  }
  function trapB(a, b, zI, h) {
    const ia = zI(a), ib = zI(b);
    if (h - ia < 0.05 && h - ib < 0.05) return null;
    if (h - ia < 0.05) return [[a, h], [b, ib], [b, h]];
    return [[a, ia], [b, ib], [b, h], [a, h]];
  }

  function derive(P) {
    const c = P.clr, tan = Math.tan(P.ang * Math.PI / 180);
    const L = P.h / Math.max(tan, 0.05), xTip = Math.min(L, Math.max(0.05, (P.h - c) / Math.max(tan, 0.05)));
    const xA0 = L - P.len, xB1 = P.len, holeR = P.nail_d / 2 + c;
    const n1 = 0.32 * L, n2 = 0.68 * L, nailZ0 = (P.h - P.nail_l) / 2;
    const zA = x => Math.max(0, P.h - c - x * tan), zI = x => P.h - x * tan;
    const body = P.len - L, remY = P.w / 2 - holeR;
    const over = body < 0.05 || xTip < n2 + holeR + 0.2 || n1 - holeR < 0.2 ||
      remY < 0.05 || L < 8 || holeR >= P.w / 2 || P.nail_d < 0.05;
    return {
      tan, L, xTip, xA0, xB1, holeR, n1, n2, nailZ0, zA, zI, body, remY,
      glue: L * P.w / Math.cos(P.ang * Math.PI / 180),
      fit: c >= 0 && P.nail_d <= 2 * holeR - 2 * c + 1e-9,
      thin: remY < 3 || P.h < 8,
      over, assembles: '+x halves together, then −z nails through the lap'
    };
  }

  function emitScarf(g, P, D, start, end, isA) {
    const y0 = -P.w / 2, y1 = P.w / 2, r = D.holeR;
    const segs = [
      [start, D.n1 - r, false], [D.n1 - r, D.n1 + r, true],
      [D.n1 + r, D.n2 - r, false], [D.n2 - r, D.n2 + r, true],
      [D.n2 + r, end, false]
    ];
    for (let i = 0; i < segs.length; i++) {
      const a = Math.max(segs[i][0], start), b = Math.min(segs[i][1], end);
      if (b - a < 0.05) continue;
      const pts = isA ? trapA(a, b, D.zA) : trapB(a, b, D.zI, P.h);
      if (!pts) continue;
      if (segs[i][2]) { pushXZ(g, pts, y0, -r); pushXZ(g, pts, r, y1); }
      else pushXZ(g, pts, y0, y1);
    }
  }
  function halfA(P, D) {
    const g = [];
    add(g, -D.xA0, P.w, P.h, D.xA0, -P.w / 2, 0);
    emitScarf(g, P, D, 0, D.xTip, true);
    return g;
  }
  function halfB(P, D) {
    const g = [];
    add(g, D.xB1 - D.L, P.w, P.h, D.L, -P.w / 2, 0);
    emitScarf(g, P, D, 0, D.L, false);
    return g;
  }

  function pieces(P, D) {
    const nail = x => A.cyl(P.nail_d / 2, P.nail_d / 2, P.nail_l, x, 0, D.nailZ0);
    return [
      { part: 1, stage: 1, tag: 'half A', geos: halfA(P, D), at: [-P.open, 0, 0], explode: [-36, 0, 0] },
      { part: 2, stage: 1, tag: 'half B', geos: halfB(P, D), at: [P.open, 0, 0], explode: [36, 0, 0] },
      { part: 3, stage: 0, tag: 'nail 1', geos: [nail(D.n1)], at: [0, 0, P.open], explode: [0, 0, 28] },
      { part: 3, stage: 0, tag: 'nail 2', geos: [nail(D.n2)], at: [0, 0, P.open], explode: [0, 0, 28] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Scarf angle / overlap L', P.ang.toFixed(0) + '° / ' + D.L.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Body past the scarf', mm(D.body), D.body < 8 || D.over ? 'warn' : 'ok'],
      ['Nail / hole Ø', P.nail_d.toFixed(2) + ' / ' + (2 * D.holeR).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Remaining beside a hole', mm(D.remY), D.remY < 3 || D.over ? 'warn' : 'ok'],
      ['Scarf face', D.glue.toFixed(0) + ' mm² (the bearing)', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 160');
    const k = Math.min(290 / (D.xB1 - D.xA0 + 8), 108 / (P.h + 14));
    const X = x => 16 + (x - D.xA0) * k, Z = z => 132 - z * k;
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const r = (x, z, sx, sz, tok) => {
      if (sx < 0.05 || sz < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + sz)}" width="${sx * k}" height="${sz * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const aPts = [[D.xA0, 0], [D.xTip, 0], [0, P.h - P.clr], [0, P.h], [D.xA0, P.h]];
    const bPts = [[0, P.h], [D.L, 0], [D.xB1, 0], [D.xB1, P.h]];
    svg.innerHTML = `<g>
      ${poly(aPts, '--p3')}${poly(bPts, '--p4')}
      ${r(D.n1 - P.nail_d / 2, D.nailZ0, P.nail_d, P.nail_l, '--p5')}
      ${r(D.n2 - P.nail_d / 2, D.nailZ0, P.nail_d, P.nail_l, '--p5')}
      <path d="M${X(D.xA0 + 8)} ${Z(P.h / 2)} L${X(-3)} ${Z(P.h / 2)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${X(D.xB1 - 8)} ${Z(P.h / 2)} L${X(D.L + 3)} ${Z(P.h / 2)} m6,-3 l-6,3 l6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · 殺継 · compression along x</text>
      <text x="10" y="152" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${P.ang.toFixed(0)}° · L ${D.L.toFixed(1)} · nail ${P.nail_d.toFixed(1)} in ${(2 * D.holeR).toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / sogi-tsugi',
    title: 'Sogi-tsugi',
    blurb: '<b>殺継 sogi-tsugi</b> — a plain splayed scarf, two nails from the top. Compression along the member; it does not take a pull. A red, B white, nails green.',
    meta: [['Catalogue', 'A3-09'], ['Coupon', '20 × 20 × 70 mm'], ['Scarf', '30° · L ≈ 35 mm · two Ø2.5 × 30 nails'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Axial compression along x, stopped by the scarf faces. The two 合釘 awasekugi locate and take a little shear. It does not take tension — pull and it slides. JAANUS: without reinforcement the scarf is “relatively ineffective except to adjust the alignment.”',
      '<b>How it goes together.</b> Offer the two halves along x until the diagonals bear. Drive the nails −z from the top through the lap. Explode pulls the nails +z then the halves apart along x.',
      '<b>Pine.</b> One saw cut. 30° from the long axis is the JAANUS maximum — shallower (longer) is weaker. Grain along the member; the tip is short grain. Used on 垂木 taruki (rafters), light timber only.',
      '<b>PETG.</b> 0.20 mm/face on the scarf (1·clr in Z) and the nail holes (2·clr). Print each half on the long side so the diagonal is a wall, not a staircase of layers. Nails on their sides.',
      '<b>Colour.</b> Half A <code>--p3</code> → Overture red PETG (lower scarf). Half B <code>--p4</code> → Overture white (upper scarf). Nails <code>--p5</code> → Overture green. Three colours so the slant and the nails are the seams.',
      '<b>Name.</b> 殺継, romanised sogi-tsugi (also 殺ぎ継; 滑刃継 suberihatsugi, 羽打継 hauchitsugi). At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / sogi-tsugi',
      title: 'Sogi-tsugi — splayed scarf',
      blurb: 'Two light-timber ends spliced on a 30° slant and nailed from the top. Japanese <b>殺継</b>, romanised <b>sogi-tsugi</b>. JAANUS describes it as a simple butt made stronger by splicing the ends obliquely and nailing from the top, the cut rarely exceeding 30°, for light timber and rafters. Compression only — it does not take a pull. Turn it, then explode — the nails lift, then the halves slide apart.',
      meta: [['Joint', '殺継 sogi-tsugi · splayed scarf'], ['Takes', 'compression along the member at the scarf faces'], ['Does not take', 'tension — pull and it slides'], ['Coupon', '20 mm square · 30° scarf · two Ø2.5 nails']],
      how: [
        '<b>What it is for.</b> Lengthening a rafter or another light member that only has to push, not pull. The lower scarf and the upper scarf bear on the slant; the two nails keep the faces together. A hooked or keyed scarf is the one that takes a pull.',
        '<b>The name.</b> 殺継, sogi-tsugi. Also 殺ぎ継; 滑刃継 suberihatsugi; 羽打継 hauchitsugi. The nails are 合釘 awasekugi. JAANUS describes it as a simple butt made stronger by splicing the ends obliquely and nailing from the top.',
        '<b>Putting it together.</b> Slide the two halves together along the member until the slants meet. Drive the nails from the top through the lap. Explode on this page is that sequence run backwards.',
        '<b>Cutting and printing.</b> In pine it is one saw cut, not steeper than 30° from the long axis. Printed: each scarf on a long side so the diagonal is a wall of plastic; nails on their sides.',
        '<b>Colour.</b> Lower scarf one colour, upper scarf another, nails a third, so the slant and the two nails are the seams you can read. The arrows on the drawing are the compression, stopped by the faces.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Body is this minus the overlap L = height / tan(angle).' },
      { key: 'w', label: 'Stock width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Through the nails. Remaining beside a hole is width/2 − hole radius.' },
      { key: 'h', label: 'Stock height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Overlap L = height / tan(angle). Taller is a longer scarf.' },
      { key: 'ang', label: 'Scarf angle', min: 15, max: 30, step: 1, unit: '°', affects: 'all', note: 'From the long axis. 30° is the JAANUS maximum (shortest scarf). Shallower is longer and weaker.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the scarf (1·clr in Z) and the nail holes (2·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Separates the halves on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two halves and two nails',
    parts: [
      { n: 1, name: 'half A', dims: 'lower scarf', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'half B', dims: 'upper scarf', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'nails', dims: 'Ø2.5 × 30 awasekugi × 2', qty: 2, status: 'design', tok: '--p5' }
    ],
    view: (P, D) => ({ center: [D.L / 2, 0, P.h / 2], span: P.len + 48, theta: -0.75, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 160'
  });
})();
