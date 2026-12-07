// M79 saddle-notch-corners — INDEX A4-03 / A4-04. Octagons, 20 across flats. No seed.
// Choice: single (only the upper log notched) vs double (both). Zipper stack, 4 logs.
// Load −Z (the stack) stopped by the notch floor on the remaining top of the log below.
// Roll about the log axis: single is weak (only the upper has cheeks); double locks both.
// Neither takes tension along the wall — that is laxknut. Swedish names unverified.
// Defaults single: nd 10; nW 20.40; rem 10.00; horn 29.80; seat 0.20. Double sets nd 5.
// At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    len: 80, af: 20, nd: 10, dbl: 0, clr: 0.20, open: 0,
    notch: 'single — enkel hakknut'
  };
  const pack = xs => xs.filter(Boolean);

  function oct(af) {
    const r = af / 2, R = r / Math.cos(Math.PI / 8), p = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      p.push([R * Math.cos(a), R * Math.sin(a) + r]);
    }
    return p;
  }
  function clip(pts, z, keepAbove) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const aIn = keepAbove ? a[1] >= z - 1e-12 : a[1] <= z + 1e-12;
      const bIn = keepAbove ? b[1] >= z - 1e-12 : b[1] <= z + 1e-12;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        const t = (z - a[1]) / (b[1] - a[1] || 1e-12);
        out.push([a[0] + t * (b[0] - a[0]), z]);
      }
    }
    return out.length >= 3 ? out : [];
  }
  function alongX(pts, x0, x1) {
    const L = x1 - x0;
    if (L < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), L, 0).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  }
  function alongY(pts, y0, y1) {
    const L = y1 - y0;
    if (L < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), L, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const c = P.clr, af = P.af, h = af, nW = af + 2 * c, horn = (P.len - nW) / 2;
    const dbl = +P.dbl === 1, rem = dbl ? h - 2 * P.nd : h - P.nd;
    const rise = dbl ? h - 2 * P.nd + c : h + c - P.nd;
    // Same-wall courses are 2·rise apart and h tall: they overlap between the notches unless
    // 2·rise ≥ h, i.e. nd ≤ h/2 (single) or nd ≤ h/4 (double). R1 2026-09-17 — the probe found the
    // courses interpenetrating at deep notches with no warning.
    const over = rem < 0.05 || horn < 0.05 || P.nd < 0.05 || P.nd >= h ||
      nW >= P.len - 0.1 || 2 * rise < h - 1e-9;
    return {
      h, nW, horn, rem, rise, z: [0, rise, 2 * rise, 3 * rise], dbl, oct: oct(af),
      glue: 3 * nW * af, fit: af <= nW - 2 * c + 1e-9, thin: rem < 2 || horn < 2, over,
      assembles: '+z — each log drops onto the one below; zipper stack'
    };
  }

  function logGeos(axis, bot, top, P, D) {
    const n0 = -D.nW / 2, n1 = D.nW / 2, a0 = -P.len / 2, a1 = P.len / 2;
    let mid = D.oct;
    if (bot) mid = clip(mid, P.nd, true);
    if (top) mid = clip(mid, D.h - P.nd, false);
    const ext = axis === 'x' ? alongX : alongY;
    return pack([ext(D.oct, a0, n0), ext(mid, n0, n1), ext(D.oct, n1, a1)]);
  }

  function pieces(P, D) {
    const e = 22, spec = [
      { axis: 'x', bot: false, top: D.dbl, part: 1, tag: 'wall A · course 1' },
      { axis: 'y', bot: true, top: D.dbl, part: 2, tag: 'wall B · course 1' },
      { axis: 'x', bot: true, top: D.dbl, part: 1, tag: 'wall A · course 2' },
      { axis: 'y', bot: true, top: false, part: 2, tag: 'wall B · course 2' }
    ];
    return spec.map((s, i) => ({
      part: s.part, tag: s.tag, geos: logGeos(s.axis, s.bot, s.top, P, D),
      at: [0, 0, D.z[i] + (i ? P.open : 0)], explode: [0, 0, i === 0 ? -12 : i * e]
    }));
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Log / notch width', P.af.toFixed(2) + ' / ' + D.nW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Notch depth', mm(P.nd), D.over ? 'warn' : 'ok'],
      ['Remaining at the nov', mm(D.rem), D.thin || D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Horn past the notch', mm(D.horn), D.horn < 2 || D.over ? 'warn' : 'ok'],
      ['Bearing (three seats)', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 70 / P.len, kz = 100 / (D.z[3] + D.h + 8);
    const X = x => 90 + x * k, Z = z => 148 - z * kz;
    const r = (x, z, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * kz}" fill="var(${tok})" opacity=".9" stroke="var(--ink)" stroke-width=".35"/>`;
    const L = P.len, nW = D.nW, z = D.z, h = D.h, tok = ['--p3', '--p4', '--p3', '--p4'];
    let body = '';
    for (let i = 0; i < 4; i++) {
      const Awall = i % 2 === 0;
      body += r(Awall ? -L / 2 : -nW / 2, z[i], Awall ? L : nW, h, tok[i]);
    }
    const ax = X(L / 2 + 6), a0 = Z(z[3] + h + 6), a1 = Z(0);
    svg.innerHTML = `<g>${body}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 6}" y="${(a0 + a1) / 2}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · zipper · seat is the notch floor</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${D.dbl ? 'double' : 'single'} · nW ${nW.toFixed(2)} · nd ${P.nd.toFixed(1)} · rem ${D.rem.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / saddle-notch-corners',
    title: 'Saddle-notch corners',
    blurb: 'Log corner, octagonal stand-in. <b>Single</b> notches only the upper log (se. enkel hakknut / överhaksknut). <b>Double</b> notches both (se. dubbel hakknut; de. Verkämmung). The stack bears; neither takes a pull — that is laxknut. A red, B white. Swedish names as used in the catalogue; not yet checked against a trade glossary.',
    meta: [['Catalogue', 'A4-03 / A4-04'], ['Coupon', 'octagon 20 AF × 80 · two courses'], ['Notch', 'single ½ / double ¼'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the notch floor (the remaining top of the log below is the stopping face). Double: hanging cheeks on both logs lock roll. Single: only the upper has cheeks — it rolls. Neither takes tension along the wall; that is laxknut (A4-05).',
      '<b>How it goes together.</b> Zipper: A1, drop B1, A2, drop B2. Each log drops −Z onto the one below. Explode unstacks that order. Single = underside notch on the upper of each pair. Double = matching top notch on the lower too.',
      '<b>Pine.</b> Axe and scribe in the real joint; a table saw can mock a square hakknut in 4x4. Leave ≥ ½ the log at the nov (double eats both faces, so the depth slider drops to ¼). Grain along each log.',
      '<b>PETG.</b> 0.20 mm on the cheeks (2·clr) and 1·clr at the seat. Print each log on a long flat of the octagon so the flats are walls. A barb across layers is not this joint; a thin remaining waist peels.',
      '<b>Colour.</b> Wall A <code>--p3</code> → Overture red PETG, qty 2. Wall B <code>--p4</code> → Overture white, qty 2. Two colours so the nov is the seam.',
      '<b>Name.</b> se. enkel hakknut / överhaksknut (single); dubbel hakknut / dubbelhaksknut (double); de. Verkämmung / Sattelkerbe. The Swedish name as used in the catalogue; not yet checked against a trade glossary. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / saddle-notch corners',
      title: 'Saddle-notch log corner',
      blurb: 'The basic log-cabin corner: each log is notched where it crosses the other so the stack sits down. Single-notch cuts only the upper log — fast, and it can roll. Double-notch cuts both — the hanging cheeks lock roll. Neither stops a wall walking off the building; that is the dovetail corner. Swedish names in the catalogue (enkel hakknut, överhaksknut, dubbel hakknut) are not yet checked against a trade glossary. Turn it, then explode — the courses unstack the way they went in.',
      meta: [['Joint', 'saddle notch · enkel / dubbel hakknut'], ['Takes', 'stack compression; double also locks roll'], ['Does not take', 'tension along the wall — that is the salmon-tail corner'], ['Coupon', '20 mm octagon · two courses · two walls']],
      how: [
        '<b>What it is for.</b> Locating one log on another at a corner. Weight holds it. Double-notch is the version that also stops the log spinning in its seat. It is not a tension joint.',
        '<b>The name.</b> Swedish enkel hakknut / överhaksknut (single) and dubbel hakknut (double); German Verkämmung / Sattelkerbe. The Swedish name as used in the catalogue; not yet checked against a trade glossary.',
        '<b>Putting it together.</b> Lay a wall-A log, drop a wall-B log onto it, then the next A, then the next B. Each one drops from above. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine this is an axe-and-scribe cut. Printed: each log on a long flat of the octagon. Keep at least half the log at the crossing.',
        '<b>Colour.</b> Each wall in its own colour so the notch is the seam you can read. Two logs per wall, two courses. The arrow on the drawing is the load, onto the floor of the notch.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      {
        type: 'choice', key: 'notch', label: 'Notch',
        options: [
          { label: 'single — enkel hakknut', set: { dbl: 0, nd: 10 } },
          { label: 'double — dubbel hakknut', set: { dbl: 1, nd: 5 } }
        ],
        custom: 'custom', affects: 'all',
        note: 'Single: only the upper log is notched — fast, rolls. Double: both, depth ¼ so a log notched top and bottom keeps half. Neither takes a pull.'
      },
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Horn past the notch is (length − notch width) / 2.' },
      { key: 'af', label: 'Across flats', min: 18, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Regular octagon. Notch width is this plus 2·clr. Height equals this.' },
      { key: 'nd', label: 'Notch depth', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the log at the nov. Double warns when this exceeds half — the waist would vanish.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr on the cheeks (centred); 1·clr at the seat. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B and course 2 on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two walls, two courses',
    parts: [
      { n: 1, name: 'wall A logs', dims: 'along X · octagon · notch at the nov', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'wall B logs', dims: 'along Y · octagon · notch at the nov', qty: 2, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.af * 1.6], span: P.len + 40, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
