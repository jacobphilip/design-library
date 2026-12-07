// M84 rannknut — INDEX A4-07. se. rännknut (ränna = groove). ⚠ name
// unverified (the Swedish name as used in the catalogue; not yet checked
// against a trade glossary). One crossing: lower log along X, upper along
// Y saddle-notched from below (single notch). A through-groove at the
// knut takes a loose spline dropped −Z. Load −Z stopped by the saddle
// seat (lower log’s top / upper’s remaining underside). Spline seals;
// it does not take the stack. Neither takes tension. Defaults: saddle
// 0.20; spline 5.60 × 7.80 in 6.00 × 8.20; seat 0.20. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, af: 20, gW: 6, gD: 4, clr: 0.20, open: 0 };
  const tan8 = Math.tan(Math.PI / 8);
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
  const bandX = (pts, x0, x1) => {
    const L = x1 - x0; if (L < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), L, 0)
      .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  };
  const bandY = (pts, y0, y1) => {
    const L = y1 - y0; if (L < 0.05 || pts.length < 3) return null;
    return A.extrude(A.poly(pts), L, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  };
  const push = (g, geo) => { if (geo) g.push(geo); };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function octSlice(af, zc, zLo, zHi) {
    const a = af / 2, b = a * tan8;
    const w = z => {
      const u = Math.abs(z - zc);
      if (u <= b + 1e-9) return a;
      if (u >= a - 1e-9) return b;
      return a + b - u;
    };
    const zs = [zLo];
    for (const m of [zc - a, zc - b, zc + b, zc + a])
      if (m > zLo + 1e-9 && m < zHi - 1e-9) zs.push(m);
    zs.push(zHi);
    const rgt = zs.map(z => [w(z), z]), lft = zs.slice().reverse().map(z => [-w(z), z]);
    return rgt.concat(lft);
  }

  function derive(P) {
    const c = P.clr, a = P.af / 2, gF = P.gW, wF = P.af + 2 * c;
    const seatZ = P.af + c, lowFloor = P.af - P.gD, upRoof = seatZ + P.gD;
    const splW = P.gW - 2 * c, splH = 2 * P.gD - c, splZ = lowFloor + c;
    const splL = P.af - 2 * c, cheek = a - gF / 2;
    const over = gF >= P.af - 0.1 || P.gD < 0.05 || splW < 0.05 || splH < 0.05 ||
      cheek < 0.05 || upRoof >= P.af + a - 0.05 || lowFloor < 0.05;
    return {
      a, gF, wF, seatZ, lowFloor, upRoof, splW, splH, splZ, splL, cheek,
      glue: splW * splL,
      fit: splW <= gF - 2 * c + 1e-9, thin: cheek < 3 || P.gD < 3, over,
      assembles: '+z — spline drops into the groove, then the upper log'
    };
  }

  function lowerGeos(P, D) {
    const g = [], zc = P.af / 2, L2 = P.len / 2;
    push(g, logX(P.af, -L2, -D.gF / 2, zc));
    push(g, logX(P.af, D.gF / 2, L2, zc));
    push(g, bandX(octSlice(P.af, zc, 0, D.lowFloor), -D.gF / 2, D.gF / 2));
    return g;
  }
  function upperGeos(P, D) {
    const g = [], zc = P.af, L2 = P.len / 2;
    push(g, logY(P.af, -L2, -D.wF / 2, zc));
    push(g, logY(P.af, D.wF / 2, L2, zc));
    push(g, bandY(octSlice(P.af, zc, D.upRoof, zc + P.af / 2), -D.wF / 2, D.wF / 2));
    add(g, D.cheek, D.wF, P.gD, -D.a, -D.wF / 2, D.seatZ);
    add(g, D.cheek, D.wF, P.gD, D.gF / 2, -D.wF / 2, D.seatZ);
    return g;
  }

  function pieces(P, D) {
    const e = 24;
    return [
      { part: 1, tag: 'lower log', geos: lowerGeos(P, D), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 3, tag: 'spline', geos: [A.cube(D.splW, D.splL, D.splH, -D.splW / 2, -D.splL / 2, D.splZ)], at: [0, 0, P.open], explode: [0, 0, e] },
      { part: 2, tag: 'upper log', geos: upperGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 2 * e] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Spline / groove, width X', D.splW.toFixed(2) + ' / ' + D.gF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Spline / slot, height Z', D.splH.toFixed(2) + ' / ' + (2 * P.gD + P.clr).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Saddle cheeks / groove depth', D.cheek.toFixed(1) + ' / ' + P.gD.toFixed(1) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Spline face', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const totZ = P.af + P.af / 2, k = Math.min(200 / P.len, 110 / (totZ + 8));
    const X = x => 160 + x * k, Zt = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const L = P.len, a = P.af;
    svg.innerHTML = `<g>
      ${r(-L / 2, 0, L, a, '--p3')}
      ${r(-D.a, D.upRoof, a, totZ - D.upRoof, '--p4')}
      ${r(-D.a, D.seatZ, D.cheek, P.gD, '--p4')}
      ${r(D.gF / 2, D.seatZ, D.cheek, P.gD, '--p4')}
      ${r(-D.splW / 2, D.splZ, D.splW, D.splH, '--p5')}
      <path d="M${X(L / 2 + 4)} ${Zt(totZ + 4)} L${X(L / 2 + 4)} ${Zt(a)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${X(L / 2 + 8)}" y="${Zt(a + P.af / 4)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · saddle seat bears · spline seals the knut</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">spline ${D.splW.toFixed(2)}/${D.gF.toFixed(2)} · h ${D.splH.toFixed(2)} · seat ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / rannknut',
    title: 'Rannknut',
    blurb: '<b>Rännknut</b> (se., ränna = groove) — a saddle-notched log corner with a loose spline dropped into a groove at the knut to seal it. The saddle bears; the spline weathers the seam. Lower red, upper white, spline green. ⚠ The Swedish name as used in the catalogue; not yet checked against a trade glossary.',
    meta: [['Catalogue', 'A4-07 · ⚠ name'], ['Coupon', 'octagon 20 AF · one crossing'], ['Spline', '5.6 × 7.8 in a 6 × 8.2 slot'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the saddle seat — the lower log’s top / the upper’s remaining underside is the stopping face. The spline seals the crossing; it is not the stack. Neither takes tension along the wall (no flare). Single notch: only the upper is saddled, so a roll of the lower is free.',
      '<b>How it goes together.</b> Lower log, drop the spline −Z into the through-groove, drop the upper −Z onto the seat and over the spline. Explode is that order backwards. Groove runs through the lower log in Y so the spline ends read on the sides.',
      '<b>Pine.</b> Saw the saddle, plough the groove; a plough plane is a GAP. Grain of each log along its length; spline grain along Y. The spline is the weather piece — keep it a species that likes water, not the wall log.',
      '<b>PETG.</b> 0.20 mm on the spline (2·clr in X, 1·clr at floor and roof) and the seat (1·clr). Print lower on a long flat, groove up. Print upper on the saddle roof. Print the spline on a face.',
      '<b>Colour.</b> Lower log <code>--p3</code> → Overture red PETG. Upper log <code>--p4</code> → Overture white. Spline <code>--p5</code> → Overture green. The key in the third colour so the seal is the seam.',
      '<b>Name.</b> se. rännknut (ränna = groove, knut = corner). ⚠ The Swedish name as used in the catalogue; not yet checked against a trade glossary. Descriptive name: grooved log corner. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / rännknut',
      title: 'Rännknut — grooved log corner',
      blurb: 'A log-cabin crossing: the upper log is saddle-notched over the lower, and a loose spline drops into a groove at the knut to close the seam. The saddle takes the weight; the spline is the weather seal, not the lock. Swedish <b>rännknut</b> — the Swedish name as used in the catalogue; not yet checked against a trade glossary. Turn it, then explode — spline, then the upper log, lift off.',
      meta: [['Joint', 'rännknut · grooved log corner · name unverified'], ['Takes', 'bearing of the stack on the saddle seat; a seal at the spline'], ['Does not take', 'tension along the wall; the spline is not a lock'], ['Coupon', '20 mm octagon · single saddle · loose spline']],
      how: [
        '<b>What it is for.</b> A saddle corner that also weathers: the notch locates the crossing, the spline fills the groove so wind and water do not run the knut. It still does not keep a wall from walking off.',
        '<b>The name.</b> Swedish rännknut (groove-corner). The Swedish name as used in the catalogue; not yet checked against a trade glossary. The parts are the lower log, the upper log, and the spline.',
        '<b>Putting it together.</b> Lay the lower log, drop the spline into the groove, drop the upper log onto the saddle over it. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine the saddle is a sawn notch, the groove a plough. Printed: lower on a flat with the groove up, upper on the remaining roof, spline as a bar.',
        '<b>Colour.</b> Each log its own colour, the spline a third, so the seal is the seam you can read. The arrow on the drawing is the load, onto the saddle.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each log. Horn past the saddle is (length − female width) / 2.' },
      { key: 'af', label: 'Across flats', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Regular octagon. Saddle depth is half of this. Groove must leave a floor.' },
      { key: 'gW', label: 'Groove width', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Female in X. Spline is this minus 2·clr. Cheeks are (AF − this) / 2.' },
      { key: 'gD', label: 'Groove depth each log', min: 3, max: 8, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the lower from the top and into the upper from the seat. Spline height follows.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr on the spline width; 1·clr at floor, roof and seat. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts spline and upper log on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two logs and a spline',
    parts: [
      { n: 1, name: 'lower log', dims: 'along X · through-groove on top', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'upper log', dims: 'along Y · saddle + groove on the seat', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'spline', dims: 'loose · drops −Z into the knut', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, P.af], span: P.len + 36, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
