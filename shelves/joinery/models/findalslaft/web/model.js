// M81 findalslaft — INDEX A4-01. no. findalslaft, medieval oval-log corner, no
// longitudinal groove. Teaching contrast with sinklaft: walls can spread; gaps
// were stuffed with moss. Oval = octagon stretched 1.3× in Z (not a 14-gon).
// Shallow saddle at the nov only (single-notch zipper). Load −Z stopped by the
// saddle floor; roll somewhat by the cheeks; no tension. Name regional, unverified.
// Defaults: af 20, h 26, nd 6, nW 20.40, rem 20.00, seat 0.20. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, af: 20, oval: 1.3, nd: 6, clr: 0.20, open: 0 };
  const pack = xs => xs.filter(Boolean);

  function oct(af, zs) {
    const r = af / 2, R = r / Math.cos(Math.PI / 8), p = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      p.push([R * Math.cos(a), (R * Math.sin(a) + r) * zs]);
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
    const c = P.clr, af = P.af, h = af * P.oval, nW = af + 2 * c, horn = (P.len - nW) / 2;
    const rem = h - P.nd, rise = h + c - P.nd;
    const over = rem < 0.05 || horn < 0.05 || P.nd < 0.05 || P.nd >= h || nW >= P.len - 0.1;
    return {
      h, nW, horn, rem, rise, z: [0, rise, 2 * rise, 3 * rise], oct: oct(af, P.oval),
      glue: 3 * nW * af, fit: af <= nW - 2 * c + 1e-9, thin: rem < 2 || horn < 2, over,
      assembles: '+z — each log drops onto the one below; zipper stack'
    };
  }

  function logGeos(axis, bot, P, D) {
    const n0 = -D.nW / 2, n1 = D.nW / 2, a0 = -P.len / 2, a1 = P.len / 2;
    const mid = bot ? clip(D.oct, P.nd, true) : D.oct;
    const ext = axis === 'x' ? alongX : alongY;
    return pack([ext(D.oct, a0, n0), ext(mid, n0, n1), ext(D.oct, n1, a1)]);
  }

  function pieces(P, D) {
    const e = 24, spec = [
      { axis: 'x', bot: false, part: 1, tag: 'wall A · course 1' },
      { axis: 'y', bot: true, part: 2, tag: 'wall B · course 1' },
      { axis: 'x', bot: true, part: 1, tag: 'wall A · course 2' },
      { axis: 'y', bot: true, part: 2, tag: 'wall B · course 2' }
    ];
    return spec.map((s, i) => ({
      part: s.part, tag: s.tag, geos: logGeos(s.axis, s.bot, P, D),
      at: [0, 0, D.z[i] + (i ? P.open : 0)], explode: [0, 0, i === 0 ? -12 : i * e]
    }));
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Log / notch width', P.af.toFixed(2) + ' / ' + D.nW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Oval height', mm(D.h), D.over ? 'warn' : 'ok'],
      ['Saddle depth', mm(P.nd), D.over ? 'warn' : 'ok'],
      ['Remaining at the nov', mm(D.rem), D.thin || D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Horn past the notch', mm(D.horn), D.horn < 2 || D.over ? 'warn' : 'ok'],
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
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · oval · saddle only · no groove</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">h ${D.h.toFixed(1)} · nd ${P.nd.toFixed(1)} · rem ${D.rem.toFixed(1)} · no meddrag</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / findalslaft',
    title: 'Findalslaft',
    blurb: '<b>Findalslaft</b> (no.) — medieval oval-log corner, no lengthwise groove. Shallow saddle at the nov only. The teaching contrast with sinklaft: walls can spread; the gaps were stuffed with moss. A red, B white. The Norwegian name as used in the catalogue; not yet checked against a trade glossary.',
    meta: [['Catalogue', 'A4-01'], ['Coupon', 'oval octagon 20 AF × 1.3 · 80 long'], ['Saddle', 'shallow, upper log only'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the saddle floor (the remaining top of the log below is the stopping face). Cheeks resist roll a little. It does not take tension along the wall — the walls can spread. That is the point of the contrast with sinklaft and with laxknut.',
      '<b>How it goes together.</b> Zipper: A1, drop B1, A2, drop B2. Only the upper of each pair is notched, and only at the nov — no V along the horns. Explode unstacks that order. Gaps between courses are the moss packing, not a scribe.',
      '<b>Pine.</b> Oval-hewn logs; axe and gouge. A saw can only mock it. Grain along each log. Teaching unit, not a house system this shop will cut.',
      '<b>PETG.</b> 0.20 mm on the cheeks (2·clr) and 1·clr at the seat. Print on a long side of the oval so the stretch is in the walls. A deep notch on an oval waist peels.',
      '<b>Colour.</b> Wall A <code>--p3</code> → Overture red PETG, qty 2. Wall B <code>--p4</code> → Overture white, qty 2. Two colours so the nov is the seam.',
      '<b>Name.</b> no. findalslaft (findal = the oval-hewn log); the corner = nov. The Norwegian name as used in the catalogue; not yet checked against a trade glossary. Regional. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / findalslaft',
      title: 'Findalslaft — oval-log corner',
      blurb: 'The older Norwegian log corner: oval-hewn logs, a shallow saddle where they cross, and no groove along the underside. The stack bears; the walls can spread; the gaps were stuffed with moss. That is the teaching contrast with later scribed work. The Norwegian name as used in the catalogue; not yet checked against a trade glossary. Turn it, then explode — the courses unstack the way they went in.',
      meta: [['Joint', 'findalslaft · oval-log corner'], ['Takes', 'stack compression; a little roll at the saddle'], ['Does not take', 'tension along the wall; weather without moss or a scribe'], ['Coupon', 'oval octagon · shallow saddle · no lengthwise groove']],
      how: [
        '<b>What it is for.</b> Showing the early log corner before the scribe groove. Weight holds the stack. It does not keep a wall from walking, and it does not close to weather on its own.',
        '<b>The name.</b> Norwegian findalslaft — findal is the oval-hewn log, the corner is the nov. The Norwegian name as used in the catalogue; not yet checked against a trade glossary.',
        '<b>Putting it together.</b> Lay a wall-A log, drop a wall-B log onto it, then the next A, then the next B. Only the upper log is notched, and only at the crossing. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine this is hewn oval and a saddle at the corner. Printed: each log on a long side so the oval reads. No groove along the bottom — if you want that, look at sinklaft.',
        '<b>Colour.</b> Each wall in its own colour so the saddle is the seam you can read. Two logs per wall, two courses. The arrow on the drawing is the load, onto the floor of the saddle.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Horn past the notch is (length − notch width) / 2.' },
      { key: 'af', label: 'Across flats', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Width of the oval. Height is this times the stretch. Notch width is this plus 2·clr.' },
      { key: 'oval', label: 'Z stretch', min: 1.1, max: 1.6, step: 0.05, unit: '', affects: 'all', note: 'Octagon stretched in Z to read as an oval log. 1.3 is the default findal.' },
      { key: 'nd', label: 'Saddle depth', min: 3, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Shallow underside notch on the upper log only. Deeper eats the remaining waist.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr on the cheeks (centred); 1·clr at the seat. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B and course 2 on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two walls, two courses',
    parts: [
      { n: 1, name: 'wall A logs', dims: 'along X · oval octagon · saddle on course 2', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'wall B logs', dims: 'along Y · oval octagon · saddle underside', qty: 2, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.af * P.oval * 1.5], span: P.len + 90, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
