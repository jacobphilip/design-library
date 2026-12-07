// M80 sinklaft-meddrag — INDEX A4-02. no. sinklaft + meddrag. Photo: Commons
// Handcrafted-Scribe-Fit-Log-Home-Closeup.jpg. Octagons 20 AF.
// Lower horns carry a peaked crown (height g on the top flat); upper horns a
// matching V-groove. Load −Z stopped by the groove floor on the crown, and by
// the saddle floor at the nov. No tension (not laxknut). Defaults: g 4; nd 5;
// seatH 20.40; engage 3.60; nW 20.40. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, af: 20, nd: 5, g: 4, clr: 0.20, open: 0 };
  const pack = xs => xs.filter(Boolean);

  function oct(af) {
    const r = af / 2, R = r / Math.cos(Math.PI / 8), p = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      p.push([R * Math.cos(a), R * Math.sin(a) + r]);
    }
    return p;
  }
  function withCrown(pts, half, rise) {
    if (rise < 0.05 || half < 0.05) return pts;
    const top = Math.max.apply(null, pts.map(p => p[1])), out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      out.push(a);
      if (a[1] > top - 0.05 && b[1] > top - 0.05 && a[0] - b[0] > 2 * half) {
        const m = (a[0] + b[0]) / 2;
        out.push([m + half, top], [m, top + rise], [m - half, top]);
      }
    }
    return out;
  }
  function withGroove(pts, half, rise) {
    if (rise < 0.05 || half < 0.05) return pts;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      out.push(a);
      if (a[1] < 0.05 && b[1] < 0.05 && b[0] - a[0] > 2 * half) {
        out.push([-half, 0], [0, rise], [half, 0]);
      }
    }
    return out;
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
    const rem = h - 2 * P.nd, rise = h - 2 * P.nd + c, seatH = 2 * rise;
    const bodyGap = seatH - h, engage = P.g - bodyGap;
    const sFlat = af * Math.tan(Math.PI / 8);
    const pHalf = Math.min(sFlat / 2 - c - 0.1, P.g), gHalf = pHalf + c;
    const over = rem < 0.05 || horn < 0.05 || P.nd < 0.05 || P.nd > h / 2 - 0.02 ||
      nW >= P.len - 0.1 || P.g < 0.05 || pHalf < 0.05 || gHalf * 2 > sFlat + 0.02 ||
      bodyGap < -0.05 || engage < 0.05;
    return {
      h, nW, horn, rem, rise, seatH, bodyGap, engage, pHalf, gHalf, sFlat,
      z: [0, rise, 2 * rise, 3 * rise], oct: oct(af),
      glue: 3 * nW * af + 2 * P.len * 2 * P.g,
      fit: af <= nW - 2 * c + 1e-9, thin: rem < 2 || horn < 2, over,
      assembles: '−z — upper logs drop onto the lowers; zipper at the nov'
    };
  }

  function logGeos(axis, bot, top, v, P, D) {
    const n0 = -D.nW / 2, n1 = D.nW / 2, a0 = -P.len / 2, a1 = P.len / 2;
    const horn = v === 'crown' ? withCrown(D.oct, D.pHalf, P.g)
      : v === 'groove' ? withGroove(D.oct, D.gHalf, P.g) : D.oct;
    let mid = D.oct;
    if (bot) mid = clip(mid, P.nd, true);
    if (top) mid = clip(mid, D.h - P.nd, false);
    const ext = axis === 'x' ? alongX : alongY;
    return pack([ext(horn, a0, n0), ext(mid, n0, n1), ext(horn, n1, a1)]);
  }

  function pieces(P, D) {
    const e = 22, spec = [
      { axis: 'x', bot: false, top: true, v: 'crown', part: 1, tag: 'lower · wall A' },
      { axis: 'y', bot: true, top: true, v: 'crown', part: 1, tag: 'lower · wall B' },
      { axis: 'x', bot: true, top: true, v: 'groove', part: 2, tag: 'upper · wall A' },
      { axis: 'y', bot: true, top: false, v: 'groove', part: 2, tag: 'upper · wall B' }
    ];
    return spec.map((s, i) => ({
      part: s.part, tag: s.tag, geos: logGeos(s.axis, s.bot, s.top, s.v, P, D),
      at: [0, 0, D.z[i] + (i ? P.open : 0)], stage: i >= 2 ? 1 : 2,
      explode: [0, 0, i === 0 ? -12 : i * e]
    }));
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Log / notch width', P.af.toFixed(2) + ' / ' + D.nW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Saddle depth', mm(P.nd), D.over ? 'warn' : 'ok'],
      ['Seating height (same wall)', mm(D.seatH), D.over ? 'warn' : 'ok'],
      ['Crown engagement', mm(D.engage), D.engage < 0.05 || D.over ? 'warn' : 'ok'],
      ['Body gap (Z)', mm(D.bodyGap), D.bodyGap < -0.05 || D.over ? 'warn' : 'ok'],
      ['Remaining at the nov', mm(D.rem), D.thin || D.over ? 'warn' : 'ok'],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 70 / P.len, kz = 100 / (D.z[3] + D.h + P.g + 8);
    const X = x => 90 + x * k, Z = z => 148 - z * kz;
    const r = (x, z, w, h, tok) => w < 0.05 || h < 0.05 ? '' :
      `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * kz}" fill="var(${tok})" opacity=".9" stroke="var(--ink)" stroke-width=".35"/>`;
    const L = P.len, nW = D.nW, z = D.z, h = D.h, tok = ['--p3', '--p3', '--p4', '--p4'];
    let body = '';
    for (let i = 0; i < 4; i++) {
      const Awall = i % 2 === 0;
      body += r(Awall ? -L / 2 : -nW / 2, z[i], Awall ? L : nW, h, tok[i]);
    }
    const ax = X(L / 2 + 6), a0 = Z(z[3] + h + 6), a1 = Z(0);
    svg.innerHTML = `<g>${body}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 6}" y="${(a0 + a1) / 2}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="90" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · crown on lowers · groove on uppers · saddle at the nov</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">seatH ${D.seatH.toFixed(1)} · engage ${D.engage.toFixed(1)} · nd ${P.nd.toFixed(1)} · g ${P.g.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / sinklaft-meddrag',
    title: 'Sinklaft + meddrag',
    blurb: '<b>Sinklaft</b> (no.) with <b>meddrag</b> — the scribed log corner. Each upper log is grooved on the underside to the crown of the one below and sunk at the nov. The weathertight saddle. Lowers red, uppers white. Norwegian trade terms as used in the catalogue.',
    meta: [['Catalogue', 'A4-02'], ['Coupon', 'octagon 20 AF × 80 · two courses'], ['Meddrag', 'crown + V on the horns · seat from pitch'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z: along the wall the stopping face is the floor of the meddrag groove on the lower log\'s crown; at the nov it is the saddle floor. Scribed fit takes some racking. It does not take tension along the wall — that is laxknut.',
      '<b>How it goes together.</b> Zipper: lower A, lower B, upper A, upper B. Each drops −Z. The peak on the lower horns is the crown; the V on the upper horns is derived from that peak plus clr so it nests at the course pitch. Explode lifts the uppers first.',
      '<b>Pine.</b> The unit is the scribe procedure, not a cutlist part. GAP: meddragskompass, axe, gouge. Over-cut the notch and the cheek is weak. Grain along each log.',
      '<b>PETG.</b> 0.20 mm on the saddle cheeks (2·clr) and 1·clr at the seat. The peak/V is the teaching stand-in for a round crown (see the Commons close-up). Print on a long flat. Deepening the saddle until the courses overlap warns.',
      '<b>Colour.</b> Lower logs <code>--p3</code> → Overture red PETG, qty 2. Upper logs <code>--p4</code> → Overture white, qty 2. Two colours so the scribe face is the seam.',
      '<b>Name.</b> no. sinklaft + meddrag (å meddra = to scribe the underside); se. knuttimring + drag. Photo: Commons scribe-fit close-up. Traditional trade terms as used in the catalogue. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / sinklaft',
      title: 'Sinklaft — scribed log corner',
      blurb: 'The later farmhouse log corner: each new log is scribed on its underside to the crown of the one below (the meddrag groove) and sunk at the corner notch. Tight to weather, still not a tension joint. Norwegian <b>sinklaft</b> with <b>meddrag</b>; Swedish knuttimring with drag. Turn it, then explode — the upper course lifts off the scribe.',
      meta: [['Joint', 'sinklaft + meddrag · scribed log corner'], ['Takes', 'stack compression; scribed fit against racking and weather'], ['Does not take', 'tension along the wall — that is the salmon-tail corner'], ['Coupon', '20 mm octagon · crown and groove on the horns · sunk nov']],
      how: [
        '<b>What it is for.</b> A weathertight log wall. The groove along the underside is cut to the log below so the joint does not blow; the corner is a sunk saddle so the stack sits down.',
        '<b>The name.</b> Norwegian sinklaft (sunk log-work) and meddrag (the scribe groove; å meddra = to drag the compass along). Swedish knuttimring with drag. Ordinary trade names in the catalogue.',
        '<b>Putting it together.</b> Lay the lower course, drop the uppers. Along the wall the groove sits on the crown; at the corner the deeper saddle takes the crossing. The seating height is the course pitch that makes that nest. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine this is compass, axe and gouge — not a table-saw joint. Printed: each log on a long flat of the octagon. The peak and V stand in for a round crown.',
        '<b>Colour.</b> Both lower logs one colour, both uppers the other, so the scribe is the seam you can read. The arrow on the drawing is the load, onto the groove and the saddle floor.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Crown and groove run the horns; the saddle is the middle.' },
      { key: 'af', label: 'Across flats', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Regular octagon. Notch width is this plus 2·clr.' },
      { key: 'nd', label: 'Saddle depth', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Corner notch, both faces. Sets the course pitch. Too deep and same-wall logs overlap; too shallow and the groove misses the crown.' },
      { key: 'g', label: 'Crown / groove', min: 2, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Peak on the lower top flat; matching V in the upper bottom. Must fit the flat and still reach at this pitch.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr on the saddle cheeks; 1·clr at the seat and on the groove. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B and the uppers on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Lower course, upper course',
    parts: [
      { n: 1, name: 'lower logs', dims: 'course 1 · crown on the horns', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'upper logs', dims: 'course 2 · meddrag groove on the horns', qty: 2, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [0, 0, P.af * 1.6], span: P.len + 40, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
