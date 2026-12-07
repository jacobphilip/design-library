// M44 butterfly-key — INDEX A2-17 / A5-28. Printed bowtie into a split board. No seed.
// Board along X, split along Y (kerf 0.8). Key in XY, depth ⅔·t from the top.
// Load +Y (the split opens). Stopping face: the bowtie flanks — each head is
// wider than the neck, so a wing cannot pull out along Y. Assembles −Z (drop in).
// No glue assumed (A5-28, PETG into wood). Board = two pieces, one part.
// Defaults: neck 8.00 in 8.40; head 13.98 in 14.38; wing 12.00 in 12.20 Y;
// depth 13.33, floor 6.67, floor gap 0.20. clr 0.20/face. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, w: 40, t: 20, neck: 8, ang: 14, key_l: 24, kerf: 0.8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, tan = Math.tan(P.ang * Math.PI / 180);
    const hy = P.key_l / 2, head = P.neck + 2 * hy * tan;
    const nF = P.neck + 2 * c, hF = head + 2 * c, hyF = hy + c;
    const depth = P.t * 2 / 3, zKey = P.t - depth, keyH = Math.max(depth - c, 0);
    const halfInner = nF / 2 + (hF / 2 - nF / 2) * (P.kerf / 2) / Math.max(hyF, 0.05);
    const remX = (P.len - hF) / 2, remY = P.w / 2 - hyF;
    const over = keyH < 0.05 || zKey < 0.05 || remX < 0.05 || remY < 0.05 ||
      P.kerf / 2 >= hyF - 0.05 || P.neck > head || P.kerf < 0;
    return {
      hy, head, nF, hF, hyF, depth, zKey, keyH, halfInner, remX, remY,
      glue: (P.neck + head) * hy,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: zKey < 3 || remX < 3 || remY < 3,
      over, assembles: '−z — key drops into the inlay; wings take +Y'
    };
  }

  function boardHalf(P, D, sign) {
    const g = [], L = P.len, z0 = D.zKey, zh = P.t - z0;
    const yS = sign * P.kerf / 2, yE = sign * P.w / 2, yH = sign * D.hyF;
    const yLo = Math.min(yS, yE), yHi = Math.max(yS, yE);
    add(g, L, yHi - yLo, z0, -L / 2, yLo, 0);
    const yB0 = Math.min(yH, yE), yB1 = Math.max(yH, yE);
    add(g, L, yB1 - yB0, zh, -L / 2, yB0, z0);
    const hi = D.halfInner, h2 = D.hF / 2;
    if (zh >= 0.05) {
      g.push(A.extrude(A.poly([[-L / 2, yH], [-h2, yH], [-hi, yS], [-L / 2, yS]]), zh, z0));
      g.push(A.extrude(A.poly([[h2, yH], [L / 2, yH], [L / 2, yS], [hi, yS]]), zh, z0));
    }
    return g;
  }
  function keyGeos(P, D) {
    const n2 = P.neck / 2, h2 = D.head / 2, hy = D.hy, z = D.zKey + P.clr;
    if (D.keyH < 0.05) return [];
    return [
      A.extrude(A.poly([[-h2, -hy], [h2, -hy], [n2, 0], [-n2, 0]]), D.keyH, z),
      A.extrude(A.poly([[-n2, 0], [n2, 0], [h2, hy], [-h2, hy]]), D.keyH, z)
    ];
  }

  function pieces(P, D) {
    return [
      { part: 1, stage: 1, tag: 'board L', geos: boardHalf(P, D, -1), at: [0, 0, 0], explode: [0, -18, 0] },
      { part: 1, stage: 1, tag: 'board R', geos: boardHalf(P, D, 1), at: [0, 0, 0], explode: [0, 18, 0] },
      { part: 2, stage: 0, tag: 'key', geos: keyGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 28] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Wing / socket, length', D.hy.toFixed(2) + ' / ' + D.hyF.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Key depth (⅔ of t)', D.depth.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Remaining floor', mm(D.zKey), D.zKey < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining at head / tip', mm(D.remX) + ' / ' + mm(D.remY), D.thin || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² key plan — not assumed to bond', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 180');
    const k = Math.min(2.1, 150 / P.len, 88 / P.w);
    const X = x => 160 + x * k, Yp = y => 92 - y * k;
    const r = (x, y, w, h, tok) =>
      `<rect x="${X(x)}" y="${Yp(y + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".9" stroke="var(--ink)" stroke-width=".35"/>`;
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Yp(p[1])).join(' ')}" fill="var(${tok})" opacity=".95" stroke="var(--ink)" stroke-width=".35"/>`;
    const n2 = P.neck / 2, h2 = D.head / 2, hy = D.hy;
    const key = [[-h2, -hy], [h2, -hy], [n2, 0], [h2, hy], [-h2, hy], [-n2, 0]];
    const ay = Yp(hy + 6);
    svg.innerHTML = `<g>
      ${r(-P.len / 2, -P.w / 2, P.len, P.w / 2 - P.kerf / 2, '--p3')}
      ${r(-P.len / 2, P.kerf / 2, P.len, P.w / 2 - P.kerf / 2, '--p3')}
      ${poly(key, '--p4')}
      <path d="M${X(0)},${Yp(0)} V${ay} m-3,3 l3,-3 l3,3" fill="none" stroke="var(--ink)" stroke-width=".8"/>
      <text x="${X(4)}" y="${ay - 6}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load +Y</text>
      <text x="16" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN · split along X · heads stop the split opening</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · head ${D.head.toFixed(1)}/${D.hF.toFixed(2)} · depth ${D.depth.toFixed(1)} · floor ${D.zKey.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / butterfly-key',
    title: 'Butterfly key',
    blurb: 'A board split along the grain, with a <b>bowtie key</b> inlaid across the crack — the printed key into wood (A5-28). Each wing is a dovetail; the split cannot open. The key lifts out; no glue is assumed. Board red (two halves), key white.',
    meta: [['Catalogue', 'A2-17 / A5-28'], ['Coupon', 'board 80 × 40 × 20 · kerf 0.8'], ['Key', '24 long · neck 8 · 14° · depth ⅔'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Tension across the split — the board trying to open in Y. The stopping faces are the bowtie flanks: each head is wider than the neck, so a wing cannot pull out along Y. It does not take that load against a lift — the key drops in from above, and <b>PETG does not glue to wood</b> (A5-28).',
      '<b>How it goes together.</b> The two halves sit on either side of the kerf. Drop the key −z into the matching inlay until it lands on the remaining floor. Explode lifts the key, then eases the halves apart so the pocket reads. You cannot slide a wing out along Y.',
      '<b>Pine.</b> Router + a printed template, or a chisel (GAP). Grain of the board along X, so the split is a check along the grain; the key’s wings are short grain at the heads — that is why the angle cannot get greedy. 14° is pine.',
      '<b>PETG.</b> 0.20 mm/face. Print the key on its face so the flanks are walls. Print the two board halves on their backs, pockets up. Floor under 3 mm peels. A printed coupon does not split; the kerf is the picture of the crack.',
      '<b>Colour.</b> Board <code>--p3</code> → Overture red PETG, two pieces, one part (the wood stand-in). Key <code>--p4</code> → Overture white (the printed fastener). Two colours so the inlay is the seam.',
      '<b>Watch.</b> Reverse the flare (heads at the neck) and the split walks out — same class of miss as an upside-down cleat. At <code>clr = 0</code> faces touch. Depth is ⅔ of thickness, not a slider.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / butterfly key',
      title: 'Butterfly key — bowtie across a split',
      blurb: 'A board has split along the grain. A bowtie-shaped key is let into both sides of the crack. Each end of the key is wider than its waist, so the two halves cannot pull apart. The key drops in from above and is not glued. The Japanese name for the spline joint of this shape is <b>千切継</b>, romanised <b>chigiri-tsugi</b>, described by JAANUS as spline joints using small pieces of wood, tenons inserted into the slots, mortises, cut in corresponding shapes on the timbers to be joined. Turn it, then explode: the key lifts, and the two halves of the board ease apart.',
      meta: [['Joint', 'Butterfly / bowtie key · inlay across a split'], ['Takes', 'tension across the crack, at the winged flanks'], ['Does not take', 'a lift-out — the key is not glued; it is the geometry that holds'], ['Coupon', '80 × 40 × 20 mm board · 14° key · depth two-thirds']],
      how: [
        '<b>What it is for.</b> Stop a split walking, or key a mitre, without fastening through the face. The same shape is a Dutchman when it replaces rotten wood rather than pinning a crack.',
        '<b>Putting it together.</b> Seat the two halves of the board, then drop the key into the inlay. Explode on this page is that drop reversed, with the halves parted so you can see the pocket.',
        '<b>Cutting and printing.</b> In pine the pocket is routed or chopped to a template; the key can be wood or printed. Printed: key on its face, board halves on their backs with the pockets up. Plastic is not assumed to glue to wood — the flare is the joint.',
        '<b>Colour.</b> The board is one colour even though it is two pieces — they are the same part, either side of the split. The key is the other colour, so the inlay reads.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'w', label: 'Board width', min: 32, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'Y, across the split. Remaining outside each wing tip is (width − key − 2·clr) / 2.' },
      { key: 't', label: 'Board thickness', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Key depth is two-thirds of this; the remaining floor is one-third.' },
      { key: 'neck', label: 'Neck at the split', min: 6, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Waist of the bowtie, along X, on the kerf. Head = neck + key length · tan(angle).' },
      { key: 'ang', label: 'Wing angle', min: 8, max: 18, step: 1, unit: '°', affects: 'all', note: '14° is pine. Steeper flares the heads and shortens the grain in the wings.' },
      { key: 'key_l', label: 'Key length', min: 18, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Across the split, both wings. Each wing is half of this.' },
      { key: 'kerf', label: 'Split (kerf)', min: 0.4, max: 2, step: 0.1, unit: ' mm', affects: 'all', note: 'Gap between the two board halves. The key spans it. A printed coupon does not actually split.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the flanks (2·clr), at each tip and on the floor (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the key on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Board and key',
    parts: [
      { n: 1, name: 'board', dims: 'split · two halves · bowtie pockets', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'key', dims: 'bowtie · depth ⅔ · drops in', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.t / 2], span: P.len + 16, theta: -0.65, phi: 0.95 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
