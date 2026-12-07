// M83 halsknut — INDEX A4-06. se. halsknut, necked log corner. ⚠ name
// unverified (catalogue word; not checked against a trade glossary).
// Two courses × two walls. Octagon 20 AF; reduced to a 12×12 square neck
// at the crossing; half-lap in the neck (A keeps the lower half, B the
// upper). Load −Z stopped by the neck seat (A’s neck top). Roll stopped
// by the square cheeks. No tension — that is laxknut. B drops −Z onto A
// each course. Defaults: neck 12.00; seat 0.20; B 5.80 in 6.00; shoulders
// 8.00. At clr=0 the seat faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, af: 20, neck: 12, neckL: 28, clr: 0.20, open: 0 };
  const octPts = af => {
    const r = af / (2 * Math.cos(Math.PI / 8)), p = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      p.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return p;
  };
  const logX = (af, x0, x1, zc) => {
    const L = x1 - x0; if (L < 0.05) return null;
    return A.extrude(A.poly(octPts(af).map(p => [p[0], p[1] + zc])), L, 0)
      .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  };
  const logY = (af, y0, y1, zc) => {
    const L = y1 - y0; if (L < 0.05) return null;
    return A.extrude(A.poly(octPts(af).map(p => [p[0], p[1] + zc])), L, 0)
      .rotateX(Math.PI / 2).translate(0, y1, 0);
  };
  const push = (g, geo) => { if (geo) g.push(geo); };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, n2 = P.neck / 2, nL2 = P.neckL / 2, a = P.af / 2;
    const sh = nL2 - n2, seat = P.neck / 2, bH = seat - c;
    const over = sh < 0.05 || bH < 0.05 || P.neck > P.af - 0.1 ||
      P.len / 2 - nL2 < 0.05 || P.neckL <= P.neck;
    return {
      n2, nL2, a, sh, seat, bH, zc1: a, zc2: P.af + a,
      glue: P.neck * P.neck,
      fit: bH <= seat - c + 1e-9, thin: sh < 3 || bH < 2, over,
      assembles: '+z — each B drops onto the A of that course'
    };
  }

  function logA(P, D, zc) {
    const g = [], n = P.neck, n2 = D.n2, nL2 = D.nL2, zN = zc - n2;
    push(g, logX(P.af, -P.len / 2, -nL2, zc));
    push(g, logX(P.af, nL2, P.len / 2, zc));
    add(g, D.sh, n, n, -nL2, -n2, zN);
    add(g, D.sh, n, n, n2, -n2, zN);
    add(g, n, n, D.seat, -n2, -n2, zN);
    return g;
  }
  function logB(P, D, zc) {
    const g = [], n = P.neck, n2 = D.n2, nL2 = D.nL2, zN = zc - n2;
    push(g, logY(P.af, -P.len / 2, -nL2, zc));
    push(g, logY(P.af, nL2, P.len / 2, zc));
    add(g, n, D.sh, n, -n2, -nL2, zN);
    add(g, n, D.sh, n, -n2, n2, zN);
    add(g, n, n, D.bH, -n2, -n2, zc + P.clr);
    return g;
  }

  function pieces(P, D) {
    const e = 26;
    return [
      { part: 1, tag: 'wall A · course 1', geos: logA(P, D, D.zc1), at: [0, 0, 0], explode: [0, 0, -12] },
      { part: 2, tag: 'wall B · course 1', geos: logB(P, D, D.zc1), at: [0, 0, P.open], explode: [0, 0, e] },
      { part: 1, tag: 'wall A · course 2', geos: logA(P, D, D.zc2), at: [0, 0, P.open], explode: [0, 0, 2 * e] },
      { part: 2, tag: 'wall B · course 2', geos: logB(P, D, D.zc2), at: [0, 0, P.open], explode: [0, 0, 3 * e] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['B / seat, height Z', D.bH.toFixed(2) + ' / ' + D.seat.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Neck / log AF', P.neck.toFixed(1) + ' / ' + P.af.toFixed(1) + ' mm', P.neck > P.af || D.over ? 'warn' : 'ok'],
      ['Shoulder past the lap', mm(D.sh), D.thin || D.over ? 'warn' : 'ok'],
      ['Seat area (one crossing)', D.glue.toFixed(0) + ' mm²', ''],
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
    const n = P.neck, n2 = D.n2, nL2 = D.nL2, L = P.len, a = D.a;
    svg.innerHTML = `<g>
      ${r(Px(-L / 2), Py(a), (L / 2 - nL2) * k, P.af * k, '--p3')}
      ${r(Px(nL2), Py(a), (L / 2 - nL2) * k, P.af * k, '--p3')}
      ${r(Px(-nL2), Py(n2), P.neckL * k, n * k, '--p3')}
      ${r(Px(-n2), Py(n2), n * k, n * k, '--p4')}
      ${r(Px(-a), Py(-nL2), P.af * k, (L / 2 - nL2) * k, '--p4')}
      ${r(Px(-a), Py(L / 2), P.af * k, (L / 2 - nL2) * k, '--p4')}
      <path d="M${Px(0)} ${Py(n2 + 6)} L${Px(0)} ${Py(n2 + 22)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Px(4)}" y="${Py(n2 + 24)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">roll</text>
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · square neck · no flare</text>
      ${r(Sx(-n2), Sz(D.seat), n * k, D.seat * k, '--p3')}
      ${r(Sx(-n2), Sz(P.neck), n * k, D.bH * k, '--p4')}
      <path d="M${Sx(n2 + 6)} ${Sz(P.neck + 4)} L${Sx(n2 + 6)} ${Sz(D.seat)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${Sx(n2 + 10)}" y="${Sz(P.neck / 2)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="250" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">YZ · seat</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)} · B ${D.bH.toFixed(2)}/${D.seat.toFixed(2)} · sh ${D.sh.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / halsknut',
    title: 'Halsknut',
    blurb: '<b>Halsknut</b> (se.) — a necked log corner. Each log is reduced to a square neck at the crossing; the notch is a half-lap in that neck, the octagon resuming past it. The seat bears; the square does not take a pull. A red, B white. ⚠ The Swedish name as used in the catalogue; not yet checked against a trade glossary.',
    meta: [['Catalogue', 'A4-06 · ⚠ name'], ['Coupon', 'octagon 20 AF × 80 · two courses'], ['Neck', '12 × 12 square · half-lap'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the neck seat — A’s remaining neck top is the stopping face. Roll stopped by the square cheeks. It does not take tension along the wall (the neck is square, no flare; that is laxknut). Open +Z of a course is free so they can be dropped together.',
      '<b>How it goes together.</b> A1, drop B1 onto the seat, A2, drop B2. Each B drops −Z. Explode unstacks that order. The octagon is the wall; the square is only the nov.',
      '<b>Pine.</b> Axe the neck, then saw the half-lap; both are a GAP. Grain along each log. The neck is the weak section — do not go thinner than the remaining octagon wall you can live with.',
      '<b>PETG.</b> 0.20 mm on the seat (1·clr). Print A on the seat floor, neck up. Print B on the upper-half underside. Shoulders under 3 mm peel.',
      '<b>Colour.</b> Wall A <code>--p3</code> → Overture red PETG, qty 2. Wall B <code>--p4</code> → Overture white, qty 2. Two colours so the neck is the seam.',
      '<b>Name.</b> se. halsknut (hals = neck, knut = corner). ⚠ The Swedish name as used in the catalogue; not yet checked against a trade glossary. Descriptive name: necked log corner. At <code>clr = 0</code> the seat faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / halsknut',
      title: 'Halsknut — necked log corner',
      blurb: 'A log-cabin corner whose crossing is cut down to a smaller square neck, then half-lapped in that neck. The stack sits on the seat; the square does not hook, so a pull along the wall is free. Swedish <b>halsknut</b> — the Swedish name as used in the catalogue; not yet checked against a trade glossary. Turn it, then explode — the courses unstack upward.',
      meta: [['Joint', 'halsknut · necked log corner · name unverified'], ['Takes', 'stack compression on the neck seat; roll at the square cheeks'], ['Does not take', 'tension along the wall (no flare); uplift of a course'], ['Coupon', '20 mm octagon · 12 mm square neck · two courses']],
      how: [
        '<b>What it is for.</b> A tidier corner than a full-section saddle: less wood in the nov, an easier notch, still a seat for the stack. It locates and bears. It does not keep a wall from walking off — that is the dovetail corner.',
        '<b>The name.</b> Swedish halsknut (neck-corner). The Swedish name as used in the catalogue; not yet checked against a trade glossary. The parts are the wall-A logs and the wall-B logs.',
        '<b>Putting it together.</b> Drop each cross log onto the neck of the one below. The seat takes the weight; the square cheeks stop a roll. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine the neck is hewn, the lap is sawn. Printed: seat piece on its floor, upper piece on the lap underside.',
        '<b>Colour.</b> Each wall in its own colour so the neck is the seam you can read. Two logs per wall, two courses. The arrow on the drawing is the load, onto the seat.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Horn past the neck is (length − neck length) / 2.' },
      { key: 'af', label: 'Across flats', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Regular octagon of the full section. Neck must stay smaller.' },
      { key: 'neck', label: 'Neck', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Square section at the crossing. The half-lap is half of this in Z.' },
      { key: 'neckL', label: 'Neck length', min: 20, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Along the log. Must exceed the neck so the square shoulders show.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the seat (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B and course 2 on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two walls, two courses',
    parts: [
      { n: 1, name: 'wall A logs', dims: 'along X · lower half of the neck', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'wall B logs', dims: 'along Y · upper half of the neck', qty: 2, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.af], span: P.len + 36, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
