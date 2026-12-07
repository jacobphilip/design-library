// M72 eriwa-hozo — INDEX A3-28. 襟輪 eriwa (also 入輪 iriwa). JAANUS: "a collar
// tenon: a step-like piece called a collar, cut on each side about two-thirds
// of the distance from the tenon to the edge of the beam; the mortise
// (eriwa-ana) cut from the inner side of a beam; at right angles."
// Load: +X of A into B stopped by the mortise end and the shoulders; −Z (B as
// a sill) stopped by the mortise floor. Collars locate. No tension.
// Tenon 8×12, collars 4 deep × 4 Y (⅔ of the 6 mm tenon-to-edge). Back wall 8.
// Defaults: tenon 8.00 in 8.40; collar 4.00 in 4.20 X; floor 0.20; cheek 1.80
// (warn — JAANUS ⅔ on 20 mm stock). At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, lenA: 70, lenB: 80, tenon_y: 8, tenon_z: 12, tenon_l: 12, collar: 4, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, s = P.s, tY = P.tenon_y, tZ = P.tenon_z, tL = P.tenon_l, col = P.collar;
    const z0 = (s - tZ) / 2, z1 = z0 + tZ, zLo = z0 - c, zHi = z1 + c;
    const inner = tY / 2 + c, outer = tY / 2 + col + c, colX = col + c, endX = tL + c;
    const back = s - endX, cheek = s / 2 - outer, hornZ = zLo, body = P.lenA - tL;
    const over = back < 0.05 || cheek < 0.05 || hornZ < 0.05 || body < 0.05 ||
      tY + 2 * col >= s || tZ >= s || endX >= s || col < 0.05 || tY < 0.05;
    return {
      z0, z1, zLo, zHi, inner, outer, colX, endX, back, cheek, hornZ, body,
      glue: tY * tZ + 2 * col * tZ,
      fit: tY <= tY + 2 * c - 2 * c + 1e-9,
      thin: cheek < 3 || back < 3 || hornZ < 3,
      over, assembles: '+x — tenon and collars into the stepped mortise'
    };
  }

  function beamA(P, D) {
    const g = [], s = P.s, tY = P.tenon_y, col = P.collar;
    add(g, D.body, s, s, -D.body, -s / 2, 0);
    add(g, P.tenon_l, tY, P.tenon_z, 0, -tY / 2, D.z0);
    add(g, col, col, P.tenon_z, 0, -tY / 2 - col, D.z0);
    add(g, col, col, P.tenon_z, 0, tY / 2, D.z0);
    return g;
  }
  function beamB(P, D) {
    const g = [], s = P.s, y0 = -P.lenB / 2, y1 = P.lenB / 2, zh = D.zHi - D.zLo;
    add(g, D.back, P.lenB, s, D.endX, y0, 0);
    add(g, D.endX, P.lenB, D.zLo, 0, y0, 0);
    add(g, D.endX, P.lenB, s - D.zHi, 0, y0, D.zHi);
    add(g, D.endX - D.colX, -D.inner - y0, zh, D.colX, y0, D.zLo);   // −y cheek stops at −inner (session fix 2026-09-17: was +inner, which filled the mortise)
    add(g, D.endX - D.colX, y1 - D.inner, zh, D.colX, D.inner, D.zLo);
    add(g, D.colX, -D.outer - y0, zh, 0, y0, D.zLo);
    add(g, D.colX, y1 - D.outer, zh, 0, D.outer, D.zLo);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'beam A', geos: beamA(P, D), at: [-P.open, 0, 0], explode: [-36, 0, 0] },
      { part: 2, tag: 'beam B', geos: beamB(P, D), at: [0, 0, 0], explode: [18, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / inner mortise, Y', P.tenon_y.toFixed(2) + ' / ' + (P.tenon_y + 2 * P.clr).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Collar / pocket, depth X', P.collar.toFixed(2) + ' / ' + D.colX.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Tenon / mortise, length', P.tenon_l.toFixed(2) + ' / ' + D.endX.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Remaining back wall', mm(D.back), D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Remaining cheek at collar', mm(D.cheek), D.cheek < 3 || D.over ? 'warn' : 'ok'],
      ['Bearing (tenon + collars)', D.glue.toFixed(0) + ' mm² end grain', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const xMin = -D.body - 4, xMax = P.s + 8, ySpan = P.lenB;
    const k = Math.min(170 / (xMax - xMin), 118 / (ySpan + 8));
    const X = x => 16 + (x - xMin) * k, Y = y => 84 - y * k;
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Y(y + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const s = P.s, tY = P.tenon_y, col = P.collar, tL = P.tenon_l;
    const sx0 = 210, k2 = 2.4, Sx = x => sx0 + x * k2, Sz = z => 148 - z * k2;
    const rz = (x, z, w, h, tok) =>
      `<rect x="${Sx(x)}" y="${Sz(z + h)}" width="${w * k2}" height="${h * k2}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    svg.innerHTML = `<g>
      ${r(-D.body, -s / 2, D.body, s, '--p3')}
      ${r(0, -tY / 2, tL, tY, '--p3')}
      ${r(0, -tY / 2 - col, col, col, '--p3')}
      ${r(0, tY / 2, col, col, '--p3')}
      ${r(D.endX, -P.lenB / 2, D.back, P.lenB, '--p4')}
      ${r(D.colX, -P.lenB / 2, D.endX - D.colX, D.inner + P.lenB / 2, '--p4')}
      ${r(D.colX, D.inner, D.endX - D.colX, P.lenB / 2 - D.inner, '--p4')}
      ${r(0, -P.lenB / 2, D.colX, D.outer + P.lenB / 2, '--p4')}
      ${r(0, D.outer, D.colX, P.lenB / 2 - D.outer, '--p4')}
      <path d="M${X(-D.body + 6)} ${Y(0)} L${X(-3)} ${Y(0)} m-6,-3 l6,3 l-6,3" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="100" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 襟輪 · +X into eriwa-ana</text>
      ${rz(0, 0, s, D.zLo, '--p4')}${rz(0, D.zHi, s, s - D.zHi, '--p4')}
      ${rz(-8, D.z0, 8, P.tenon_z, '--p3')}${rz(0, D.z0, tL, P.tenon_z, '--p3')}
      <text x="250" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · floor −Z</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${P.tenon_y.toFixed(1)}×${P.tenon_z.toFixed(0)} · collar ${P.collar.toFixed(1)} · cheek ${D.cheek.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / eriwa-hozo',
    title: 'Eriwa-hozo',
    blurb: '<b>襟輪 eriwa</b> — a collar tenon at right angles. Beam A ends in an 8 × 12 tenon with a 4 mm step on each side; beam B takes it in a stepped mortise from the inner face. A red, B white.',
    meta: [['Catalogue', 'A3-28'], ['Coupon', '20 × 20 · A 70 mm · B 80 mm'], ['Tenon', '8 × 12 · collars 4 deep · eriwa-ana from the inner face'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression of A into B, stopped by the mortise end and the shoulders on B’s inner face. If B is a sill, gravity −Z is stopped by the mortise floor. The collars locate. It does not take tension (no pin on this coupon). 仕口 shiguchi — the two meet at right angles.',
      '<b>How it goes together.</b> Slide A +x: collars into the wide mouth, tenon on into the inner pocket. Explode withdraws A along −x. The mortise is stopped — cut from the inner face, not through.',
      '<b>Pine.</b> Chop the stepped pocket; chisels are a GAP. Grain along each beam. The cheek outside the collar is 2 mm at 20 mm stock (JAANUS two-thirds of the 6 mm tenon-to-edge) — this coupon warns. 襟輪小根ほぞ差 eriwa konehozosashi adds a haunch; not this coupon.',
      '<b>PETG.</b> 0.20 mm/face on Y and Z (2·clr) and at the mortise end and collar step (1·clr). Print B on the inner face, pocket up. Print A on the tenon underside so the steps are walls. The 1.8 mm cheek will peel — that is the 20 mm reading of the text, not a print recipe.',
      '<b>Colour.</b> Beam A <code>--p3</code> → Overture red PETG (collar tenon). Beam B <code>--p4</code> → Overture white (eriwa-ana). Two colours so the steps are the seam.',
      '<b>Name.</b> 襟輪, romanised eriwa (also 入輪 iriwa). Mortise 襟輪穴 eriwa-ana. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / eriwa-hozo',
      title: 'Eriwa — collar tenon',
      blurb: 'Two beams meeting at a right angle: one ends in a tenon with a step — a collar — on each side, and the other takes that stepped end in a mortise cut from its inner face. Japanese <b>襟輪</b>, romanised <b>eriwa</b> (also 入輪 iriwa). JAANUS describes it as a collar tenon, a step-like collar cut on each side about two-thirds of the way from the tenon to the edge, the matching mortise (襟輪穴 eriwa-ana) cut from the inner side of the receiving beam. Turn it, then explode — the tenon beam withdraws.',
      meta: [['Joint', '襟輪 eriwa · collar tenon'], ['Takes', 'a push into the receiving beam; bearing on the mortise floor'], ['Does not take', 'a pull — there is no pin on this coupon'], ['Coupon', '20 mm square · tenon 8 × 12 · collars 4 mm']],
      how: [
        '<b>What it is for.</b> Joining two members at a right angle when you want more than a plain tenon: the collars widen the bearing and stop the tenon twisting. The receiving beam keeps a back wall — the pocket does not go through.',
        '<b>The name.</b> 襟輪, eriwa — literally a collar ring; also 入輪 iriwa. The mortise is 襟輪穴 eriwa-ana. JAANUS describes it as a collar tenon with a step-like collar on each side about two-thirds of the way from the tenon to the edge. The collar-tenon beam goes into the receiving beam.',
        '<b>Putting it together.</b> Push the stepped end into the inner face of the receiving beam. The wide mouth takes the collars; the inner pocket takes the tenon. Explode on this page is that push reversed.',
        '<b>Cutting and printing.</b> In pine the stepped pocket wants a chisel. The wall outside the collar is thin on 20 mm stock — that is the two-thirds in the description. Printed: receiving beam on the inner face, pocket up; tenon beam on the tenon so the steps are walls of plastic.',
        '<b>Colour.</b> Collar-tenon beam one colour, receiving beam the other, so the steps are the seam you can read. The arrow on the drawing is the push into the mortise.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Square section. Cheek outside the collar is (stock − tenon − 2·collar − 2·clr) / 2.' },
      { key: 'lenA', label: 'Tenon-beam length', min: 55, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Beam A, including the tenon. Body is this minus tenon length.' },
      { key: 'lenB', label: 'Receiving-beam length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Beam B along Y. Mortise is centred.' },
      { key: 'tenon_y', label: 'Tenon width', min: 6, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Y. Inner mortise is this plus 2·clr. Collars sit outside it.' },
      { key: 'tenon_z', label: 'Tenon height', min: 8, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Z, centred in the stock. Mortise floor is the remaining below.' },
      { key: 'tenon_l', label: 'Tenon length', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Into B, including the collar depth. Remaining back wall is stock minus this minus clr.' },
      { key: 'collar', label: 'Collar', min: 2, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Step depth (X) and width (Y) each side. JAANUS two-thirds of the tenon-to-edge; 4 mm on 20 mm with an 8 mm tenon.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On Y and Z (2·clr) and at the mortise end and collar step (1·clr). At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Withdraws A on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Tenon beam and receiving beam',
    parts: [
      { n: 1, name: 'beam A', dims: 'collar tenon', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'beam B', dims: 'eriwa-ana · stopped', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.s / 2, 0, P.s / 2], span: P.lenB + 36, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
