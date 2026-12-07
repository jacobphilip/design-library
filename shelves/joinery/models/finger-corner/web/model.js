// Finger / box corner — M09, INDEX A1-09 / A2-13. No shop seed.
// Choice: 12 mm boards (Grok A1-09 coupon was 80×40×12, 6 mm fingers), 40 mm
// from the corner, 6 mm pitch × 13 bands = 78 mm so board A starts and ends
// with a finger. Male finger = pitch − 2·clr, centred in its band; A's outer
// fingers keep the 0 / H faces flush. Bodies are solid full-height; the
// corner is fingers that miss the void. Explode is along each board's length
// — the fingers withdraw through the other board.
// Self-check, defaults t=12 w=40 pitch=6 n=13 clr=0.20:
//   male 5.60 ≤ female 6.00 − 2×0.20 = 5.60 (Z faces, interior)
//   A fingers 7, B fingers 6; remaining wall = t = 12 mm
//   glue Z: 12 interfaces × 12 × 12 = 1728 mm²
// … 3 more header lines (self-check sweep tables) moved to models/finger-corner/HEADER-HISTORY.md — R1 2026-09-17
(function () {
  const A = Atlas, PUB = A.public;
  const P = { t: 12, w: 40, pitch: 6, n: 13, clr: 0.20, open: 0 };

  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }
  const pack = xs => xs.filter(Boolean);

  function span(i, n, p, c, keep0, keepN) {
    let a = i * p, b = (i + 1) * p;
    if (!(keep0 && i === 0)) a += c;
    if (!(keepN && i === n - 1)) b -= c;
    return b - a > 0.05 ? [a, b] : null;
  }

  function derive(P) {
    const n = Math.max(3, Math.round(P.n)), p = P.pitch, c = P.clr, t = P.t, w = P.w;
    const H = n * p, male = p - 2 * c;
    const nA = Math.ceil(n / 2), nB = Math.floor(n / 2);
    const over = male < 0.05 || w < t + 0.05 || t < 2;
    return {
      n, pitch: p, H, male, nA, nB, t, w, c,
      fit: male <= p - 2 * c + 1e-9,
      glueZ: (n - 1) * t * t,
      thin: male < 3 || t < 3,
      over, gap: 2 * c,
      assembles: '+x (A) and +y (B) — fingers through'
    };
  }

  function boardA(P, D) {
    const { n, pitch: p, c, t, w, H } = D;
    const g = [box(w - t, t, H, t, 0, 0)];
    for (let i = 0; i < n; i += 2) {
      const s = span(i, n, p, c, true, n % 2 === 1);
      if (s) g.push(box(t, t, s[1] - s[0], 0, 0, s[0]));
    }
    return pack(g);
  }
  function boardB(P, D) {
    const { n, pitch: p, c, t, w, H } = D;
    const g = [box(t, w - t, H, 0, t, 0)];
    for (let i = 1; i < n; i += 2) {
      const s = span(i, n, p, c, false, n % 2 === 0);
      if (s) g.push(box(t, t, s[1] - s[0], 0, 0, s[0]));
    }
    return pack(g);
  }

  function elevation(svg, P, D) {
    const { n, pitch: p, c, t, w, H } = D;
    const kz = 140 / H, kx = 1.8, W = 320, Ht = 200;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Ht);
    const ox = 24, oz = 170, px = 200, py = 90;
    const X = x => ox + x * kx, Z = z => oz - z * kz;
    const r = (x, y, w, h, tok) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    function frect(x0, z0, x1, z1, tok) {
      const x = X(Math.min(x0, x1)), y = Z(Math.max(z0, z1));
      return r(x, y, Math.abs(x1 - x0) * kx, Math.abs(z1 - z0) * kz, tok);
    }
    const Pk = 1.3, Px = x => px + x * Pk, Py = y => py - y * Pk;
    function prect(x0, y0, x1, y1, tok) {
      const x = Px(Math.min(x0, x1)), y = Py(Math.max(y0, y1));
      return r(x, y, Math.abs(x1 - x0) * Pk, Math.abs(y1 - y0) * Pk, tok);
    }
    let fingers = '';
    fingers += frect(t, 0, w, H, '--p3');
    for (let i = 0; i < n; i++) {
      if (i % 2 === 0) {
        const s = span(i, n, p, c, true, n % 2 === 1);
        if (s) fingers += frect(0, s[0], t, s[1], '--p3');
      } else {
        const s = span(i, n, p, c, false, n % 2 === 0);
        if (s) fingers += frect(0, s[0], t, s[1], '--p4');
      }
    }
    svg.innerHTML = `<g>
      ${fingers}
      <text x="70" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">ELEVATION −y · A fingers through B</text>
      ${prect(t, 0, w, t, '--p3')}
      ${prect(0, t, t, w, '--p4')}
      ${prect(0, 0, t, t, '--p3')}
      <text x="248" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN · corner square</text>
      <line x1="${X(0)}" y1="${Z(0)}" x2="${X(0)}" y2="${Z(H)}" stroke="var(--ink)" stroke-width=".4" stroke-dasharray="2 2" opacity=".4"/>
      <text x="10" y="192" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">pitch ${p} · male ${D.male.toFixed(2)} · A ${D.nA} / B ${D.nB}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / finger-corner',
    title: 'Finger corner',
    blurb: 'A box joint: two boards, 6 mm fingers, A starting and ending with a pin. Assembled by default; Explode pulls each board out along its length so the fingers withdraw through the other — that is how it goes together. A in red, B in white.',
    meta: [['Catalogue', 'A1-09 / A2-13'], ['Coupon', '12 × 40 × 78 mm, 6 mm pitch'], ['Fit', '0.20 mm/face'], ['Status', 'design — display geometry']],
    how: [
      '<b>What it takes.</b> Glue area in wood — tension along both boards once glued, some racking. Dry, it mostly locates. <b>Weaker than a dovetail in wood.</b> In print it is tension across the fingers; it is not a lock.',
      '<b>How it goes together.</b> Board A starts and ends with a finger; B fills the sockets. Slide each board along its own length so the fingers pass through the other. Explode is that withdrawal.',
      '<b>Pine.</b> Table saw plus a box-joint jig (the jig is not recorded — print one). 6 mm pitch, one saw kerf. Glue is the joint; the fingers are the area.',
      '<b>PETG.</b> 0.20 mm/face, male = pitch − 2 × clr, centred. A finger under ~3 mm snaps. Print the board <b>flat</b> (thickness on the bed) so the mating faces are perimeters, fingers across the layers — not standing with fingers up, which puts every glue face on a layer top.',
      '<b>Colour.</b> Board A is <code>--p3</code> → Overture red PETG. Board B is <code>--p4</code> → Overture white PETG. Alternate colours make the pitch readable on the bench, which is the whole reason to print a coupon in two colours.',
      '<b>FDM watch.</b> Elephant foot on the bed face (the outside of the box) will not sit flush at the corner. A 0.2 mm chamfer on that face is the print equivalent of a plane shaving.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / finger corner',
      title: 'Finger / box corner',
      blurb: 'The corner of a box, made of interlocking fingers instead of a dovetail. One board starts and ends with a pin; the other fills the gaps. Pull Explode and each board slides out along its length, fingers withdrawing through the other piece.',
      meta: [['Joint', 'Box / finger / comb corner'], ['Pitch', '6 mm fingers'], ['Fit', '0.20 mm per face'], ['Print', 'two colours, PETG']],
      how: [
        '<b>What it is for.</b> Drawers, boxes, any carcase corner that wants glue area rather than a mechanical lock. In wood the glue is the joint. It takes tension along both boards once glued. It is not as strong as a dovetail, and dry it mostly just locates.',
        '<b>The fingers.</b> Equal pitch, one board owning the two outer pins so both ends of the corner show the same colour. Each pin is a little thinner than the pitch so it sits in the socket with a gap on both faces.',
        '<b>How it goes together.</b> The two boards slide along their own lengths. The pins pass right through and show on the far face — that is a through finger joint, not a hidden one.',
        '<b>Two colours.</b> One board each colour, so the pitch is a stripe. Print the boards flat, fingers across the layers, so the faces that touch are walls of plastic rather than stacked layers.',
        '<b>A printed coupon proves the mesh, not the glue line of a pine box.</b> Move the pitch until the pins look like pins, not needles.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 't', label: 'Board thickness', min: 8, max: 20, step: 1, unit: ' mm', affects: 'all', note: 'Both boards. The fingers pass through this much of the other board. It is also the remaining wall.' },
      { key: 'w', label: 'Board depth', min: 24, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'How far each board runs from the corner. Must stay longer than the thickness or the body vanishes.' },
      { key: 'pitch', label: 'Finger pitch', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Male finger = pitch − 2 × clearance. Under ~3 mm the pin snaps. 6 mm is the coupon.' },
      { key: 'n', label: 'Bands', min: 7, max: 17, step: 1, unit: '', affects: 'all', note: 'Height = bands × pitch. Odd leaves a finger of A at both ends.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Taken off both ends of each interior finger. At 0 the pins touch. 0.20 mm is a printed PETG starting point.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls both boards away from the corner on screen. Changes nothing about the part.' }
    ],
    derive,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', P.clr > 0.45 ? 'warn' : 'ok'],
      ['Male / pitch', D.male.toFixed(2) + ' / ' + D.pitch.toFixed(2) + ' mm', D.fit && D.male > 0 ? 'ok' : 'warn'],
      ['Remaining wall', D.t.toFixed(1) + ' mm (board thickness)', D.t < 3 || D.over ? 'warn' : 'ok'],
      ['Fingers A / B', D.nA + ' / ' + D.nB + ' · H ' + D.H.toFixed(0) + ' mm', D.thin ? 'warn' : 'ok'],
      ['Glue area (Z faces)', D.glueZ.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ],
    partsTitle: 'The two boards',
    parts: [
      { n: 1, name: 'board A', dims: 'starts and ends with a finger', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'board B', dims: 'starts with a socket', qty: 1, status: 'design', tok: '--p4' }
    ],
    pieces: (P, D) => [
      { part: 1, tag: 'board A', geos: boardA(P, D), at: [P.open, 0, 0], explode: [36, 0, 0] },
      { part: 2, tag: 'board B', geos: boardB(P, D), at: [0, P.open, 0], explode: [0, 36, 0] }
    ],
    view: { center: [20, 20, 39], span: 150, theta: -0.6, phi: 1.05 },
    elevation, elevationBox: '0 0 320 200'
  });
})();
