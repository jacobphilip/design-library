// M47 laxknut — INDEX A4-05. se. laxknut / no. laksenov. Square stock.
// check: course faces flat here; the photo may show sloped
// (Björkhagen 2019 assembled corner; no dismantled drawing).
// Load −Z at the seat (A's lower-half top). Spread +Y on B stopped by the tail
// head. Complementary tail on A omitted. B drops −Z. Defaults: neck 10.00 in
// 10.40; head 19.97 in 20.37; seat 0.20; tail h 9.80 in 10.00.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, w: 20, h: 20, neck: 10, ang: 14, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, wy = P.w / 2, cog = P.h / 2, rad = P.ang * Math.PI / 180;
    const head = P.neck + 2 * P.w * Math.tan(rad), nF = P.neck + 2 * c, hF = head + 2 * c;
    const n2 = P.neck / 2, h2 = head / 2, nF2 = nF / 2, hF2 = hF / 2, th = cog - c;
    const hornY = (P.len - P.w) / 2, hornX = (P.len - hF) / 2;
    const over = cog < 0.05 || th < 0.05 || hornY < 0.05 || hornX < 0.05 ||
      P.neck > P.w || head > P.w + 1e-6 || hF > P.len - 0.1 || P.neck > head;
    return {
      wy, cog, head, nF, hF, th, hornY, hornX,
      tailPts: [[-n2, wy], [-h2, -wy], [h2, -wy], [n2, wy]],
      cheekL: [[-P.len / 2, -wy], [-hF2, -wy], [-nF2, wy], [-P.len / 2, wy]],
      cheekR: [[hF2, -wy], [P.len / 2, -wy], [P.len / 2, wy], [nF2, wy]],
      glue: 2 * (P.neck + head) / 2 * P.w,
      fit: P.neck <= nF - 2 * c + 1e-9 && head <= hF - 2 * c + 1e-9,
      thin: cog < 3 || hornX < 3,
      over, assembles: '−z — each B drops into the A below; two courses'
    };
  }

  function logA(P, D, z0) {
    const g = [];
    add(g, P.len, P.w, D.cog, -P.len / 2, -D.wy, z0);
    if (D.cog >= 0.05) {
      g.push(A.extrude(A.poly(D.cheekL), D.cog, z0 + D.cog));
      g.push(A.extrude(A.poly(D.cheekR), D.cog, z0 + D.cog));
    }
    return g;
  }
  function logB(P, D, z0) {
    const g = [];
    add(g, P.w, D.hornY, P.h, -D.wy, D.wy, z0);
    add(g, P.w, D.hornY, P.h, -D.wy, -P.len / 2, z0);
    if (D.th >= 0.05) g.push(A.extrude(A.poly(D.tailPts), D.th, z0 + D.cog + P.clr));
    return g;
  }

  function pieces(P, D) {
    const e = 26;
    return [
      { part: 1, tag: 'wall A · course 1', geos: logA(P, D, 0), at: [0, 0, 0], stage: 2, explode: [0, 0, -12] },
      { part: 2, tag: 'wall B · course 1', geos: logB(P, D, 0), at: [0, 0, P.open], stage: 2, explode: [0, 0, e] },
      { part: 1, tag: 'wall A · course 2', geos: logA(P, D, P.h), at: [0, 0, P.open], stage: 1, explode: [0, 0, 2 * e] },
      { part: 2, tag: 'wall B · course 2', geos: logB(P, D, P.h), at: [0, 0, P.open], stage: 1, explode: [0, 0, 3 * e] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Neck / socket', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / socket', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head vs log width', D.head.toFixed(2) + ' / ' + P.w.toFixed(2) + ' mm', D.head > P.w || D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Cog / horn past the head', D.cog.toFixed(1) + ' / ' + D.hornX.toFixed(1) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² two tail seats', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 70 / P.len, px = 88, py = 84, sx0 = 210, sz0 = 140;
    const Px = x => px + x * k, Py = y => py - y * k;
    const Sx = y => sx0 + y * k, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Px(p[0]) + ',' + Py(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const L = P.len, w = P.w, wy = D.wy, h = P.h;
    svg.innerHTML = `<g>
      ${r(Px(-L / 2), Py(wy), L * k, w * k, '--p3')}
      ${poly(D.cheekL, '--p3')}
      ${poly(D.cheekR, '--p3')}
      ${poly(D.tailPts, '--p4')}
      ${r(Px(-wy), Py(-wy), w * k, (L / 2 - wy) * k, '--p4')}
      ${r(Px(-wy), Py(L / 2), w * k, (L / 2 - wy) * k, '--p4')}
      <path d="M${Px(0)} ${Py(wy + 6)} L${Px(0)} ${Py(wy + 22)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Px(4)}" y="${Py(wy + 24)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">spread +Y</text>
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · one course · head at −Y horn</text>
      ${r(Sx(-wy), Sz(D.cog), w * k, D.cog * k, '--p3')}
      ${r(Sx(-L / 2), Sz(h), (L / 2 - wy) * k, h * k, '--p4')}
      ${r(Sx(wy), Sz(h), (L / 2 - wy) * k, h * k, '--p4')}
      ${r(Sx(-wy), Sz(h), w * k, D.th * k, '--p4')}
      ${r(Sx(-wy), Sz(h + D.cog), w * k, D.cog * k, '--p3')}
      ${r(Sx(-L / 2), Sz(2 * h), (L / 2 - wy) * k, h * k, '--p4')}
      ${r(Sx(wy), Sz(2 * h), (L / 2 - wy) * k, h * k, '--p4')}
      ${r(Sx(-wy), Sz(2 * h), w * k, D.th * k, '--p4')}
      <path d="M${Sx(L / 2 + 4)} ${Sz(2 * h + 4)} L${Sx(L / 2 + 4)} ${Sz(-2)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Sx(L / 2 + 8)}" y="${Sz(h)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">stack −Z</text>
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">YZ · two courses · flat seat</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)}/${D.nF.toFixed(2)} · head ${D.head.toFixed(1)}/${D.hF.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / laxknut',
    title: 'Laxknut',
    blurb: '<b>Laxknut</b> (se.; no. <b>laksenov</b>) — dovetail log corner in square stock. Two courses, two walls. B’s tail drops into A: the stack bears, the flare stops the walls spreading. A red, B white. Naming traditional-but-unverified against a glossary page.',
    meta: [['Catalogue', 'A4-05'], ['Coupon', '20 × 20 × 80 mm · two courses'], ['Tail', '14° · neck 10 · head ≈ 20'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the seat (A’s lower half). Tension of wall-spread: +Y on B is stopped by the tail head at the −Y horn — the flare cannot pass the neck. This coupon does not cut the complementary tail on A (a house does). Course faces are flat here; the Björkhagen photo may show sloped. It is not a round-log laft; square stock is the teaching mill.',
      '<b>How it goes together.</b> A1, drop B1, A2, drop B2. Each B drops −Z into the A of that course. Explode lifts course 2 first. The dovetail is in plan, half-depth, through A.',
      '<b>Pine.</b> Saw the half-lap, then the flare; chisels are a GAP. 14° on a 20 mm through-tail puts the head at the log width — that is the salmon-tail. Grain along each log; the tail is short grain at the head.',
      '<b>PETG.</b> 0.20 mm/face on the flanks (2·clr) and the seat (1·clr). Print A on the seat floor, socket up. Print B on the tail underside so the flanks are walls. Head wider than the log is incoherent.',
      '<b>Colour.</b> Wall A <code>--p3</code> → Overture red PETG, qty 2. Wall B <code>--p4</code> → Overture white, qty 2. Two colours so the tail is the seam.',
      '<b>Name.</b> se. laxknut / laxstjärtknut (salmon-tail); no. laksenov / laksehale; de. Schwalbenschwanzverkämmung. Catalogue INDEX agrees on laxknut; not read off byggnadsvard.se in this file. At <code>clr = 0</code> flanks and seat touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / laxknut',
      title: 'Laxknut — dovetail log corner',
      blurb: 'A log-cabin corner that can take a pull. Each crossing is a half-lap whose remaining tongue is a dovetail: the stack sits on a seat, and the flared end — the salmon tail — stops the walls spreading. Swedish <b>laxknut</b>, Norwegian <b>laksenov</b>. The naming is traditional-but-unverified. This coupon cuts the tail on one wall only; a house cuts the complementary tail on the other as well. Turn it, then explode — the courses unstack upward.',
      meta: [['Joint', 'laxknut / laksenov · dovetail log corner'], ['Takes', 'stack compression; tension against the walls spreading'], ['Does not take', 'uplift of a course (the top is open so it can be dropped together)'], ['Coupon', '20 mm square · two courses · 14° tail · tail on wall B only']],
      how: [
        '<b>What it is for.</b> The log corner that keeps a wall from walking off the building. A saddle notch only locates; this one hooks. Outbuildings, gable ends, some dwellings.',
        '<b>The name.</b> Swedish laxknut (salmon-tail corner), Norwegian laksenov. German cousin Schwalbenschwanzverkämmung. Ordinary trade names in the catalogue; not verified here against a particular glossary page.',
        '<b>Putting it together.</b> Drop each cross log onto the one below. The seat takes the weight; the flare takes the pull along the log. This model cuts the tail on wall B only — a house cuts the matching tail on A as well. Course faces are flat on this coupon. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine the flare is a saw-and-chisel cut. Printed: socket piece on its floor, tail piece on the tail so the flanks are walls of plastic.',
        '<b>Colour.</b> Each wall in its own colour so the tail is the seam you can read. Two logs per wall, two courses.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Horn past the head is (length − female head) / 2.' },
      { key: 'w', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square section. Tail goes through this in Y. Head must stay ≤ stock.' },
      { key: 'h', label: 'Log height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Seat is half of this, flat. Course 2 sits on course 1.' },
      { key: 'neck', label: 'Neck', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, toward the wall (+Y). Head follows from angle × through-width.' },
      { key: 'ang', label: 'Dovetail angle', min: 6, max: 18, step: 0.5, unit: '°', affects: 'all', note: 'Flare per side. 14° on 20 mm stock with neck 10 puts the head at the log width.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the flanks (2·clr) and the seat (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B and course 2 on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two walls, two courses',
    parts: [
      { n: 1, name: 'wall A logs', dims: 'along X · socket on top', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'wall B logs', dims: 'along Y · dovetail tail', qty: 2, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.h], span: P.len + 36, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
