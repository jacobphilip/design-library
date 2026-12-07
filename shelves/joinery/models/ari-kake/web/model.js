// M22 ari-kake — INDEX A3-16. 蟻掛 housed dovetail. No shop seed.
// JAANUS arikake: joist-end dovetail (plan) dropped into a girder housing.
// Choices: both 20 mm square; girder 80, joist 70; 14° tail, neck 12, tail 12 mm
// into the girder (stopped); housing 10 mm from the top so a floor remains (seat).
// Female = male + 2·clr in X at neck/head, +clr at back and floor. Open top.
// Defaults: neck 12.00 / 12.40; head 17.98 / 18.38; floor 0.20; rem 10.00; back 7.80.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    gLen: 80, gW: 20, t: 20, jLen: 70,
    tail_l: 12, neck: 12, ang: 14, house: 10, clr: 0.20, open: 0
  };
  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }
  const pack = xs => xs.filter(Boolean);

  function derive(P) {
    const rad = P.ang * Math.PI / 180, tan = Math.tan(rad);
    const jW = P.t, head = P.neck + 2 * P.tail_l * tan;
    const nF = P.neck + 2 * P.clr, hF = head + 2 * P.clr, dF = P.tail_l + P.clr;
    const rem = P.t - P.house, tail_h = P.house - P.clr;
    const yF = P.gW / 2, yBack = yF - P.tail_l, yBf = yF - dF;
    const back = yBf + P.gW / 2, horn = (P.gLen - hF) / 2;
    const seat = (P.neck + head) / 2 * P.tail_l;
    const flank = 2 * (P.tail_l / Math.cos(rad)) * Math.max(tail_h, 0);
    const over = rem < 0.05 || tail_h < 0.05 || back < 0.05 || horn < 0.05 ||
      P.neck > jW + 1e-9 || hF > P.gLen - 0.1;
    return {
      jW, head, nF, hF, dF, rem, tail_h, yF, yBack, yBf, back, horn,
      glue: seat + flank,
      fit: P.neck <= nF - 2 * P.clr + 1e-9 && head <= hF - 2 * P.clr + 1e-9,
      thin: rem < 3 || back < 3 || horn < 3,
      over, assembles: '−z — joist drops into the housing'
    };
  }

  function joist(P, D) {
    const n = P.neck / 2, h = D.head / 2, yF = D.yF;
    const tail = A.poly([[-n, yF], [-h, D.yBack], [h, D.yBack], [n, yF]]);
    return pack([
      box(D.jW, P.jLen - P.tail_l, P.t, -D.jW / 2, yF, 0),
      D.tail_h >= 0.05 ? A.extrude(tail, D.tail_h, D.rem + P.clr) : null
    ]);
  }
  function girder(P, D) {
    const L = P.gLen, W = P.gW, yF = D.yF, yB = D.yBf, n = D.nF / 2, h = D.hF / 2;
    const zh = P.t - D.rem, z0 = D.rem;
    const left = A.poly([[-L / 2, -W / 2], [-h, -W / 2], [-h, yB], [-n, yF], [-L / 2, yF]]);
    const right = A.poly([[h, -W / 2], [L / 2, -W / 2], [L / 2, yF], [n, yF], [h, yB]]);
    const backP = A.poly([[-h, -W / 2], [h, -W / 2], [h, yB], [-h, yB]]);
    return pack([
      box(L, W, D.rem, -L / 2, -W / 2, 0),
      zh >= 0.05 ? A.extrude(left, zh, z0) : null,
      zh >= 0.05 ? A.extrude(right, zh, z0) : null,
      D.back >= 0.05 && zh >= 0.05 ? A.extrude(backP, zh, z0) : null
    ]);
  }

  function elevation(svg, P, D) {
    const k = 90 / P.gLen, W = 300, H = 168, px = 88, py = 84, sx0 = 210, sz0 = 130;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const Px = x => px + x * k, Py = y => py - y * k;
    const Sx = y => sx0 + y * k, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Px(p[0]) + ',' + Py(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    const n = P.neck / 2, h = D.head / 2, nF = D.nF / 2, hF = D.hF / 2;
    const L = P.gLen, w = P.gW, yF = D.yF;
    svg.innerHTML = `<g>
      ${r(Px(-L / 2), Py(w / 2), L * k, w * k, '--p4')}
      ${poly([[-n, yF], [-h, D.yBack], [h, D.yBack], [n, yF]], '--p3')}
      ${r(Px(-D.jW / 2), Py(yF + (P.jLen - P.tail_l)), D.jW * k, (P.jLen - P.tail_l) * k, '--p3')}
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · dovetail in XY</text>
      ${r(Sx(-w / 2), Sz(D.rem), w * k, D.rem * k, '--p4')}
      ${r(Sx(-w / 2), Sz(P.t), (w / 2 - nF) * k, (P.t - D.rem) * k, '--p4')}
      ${r(Sx(nF), Sz(P.t), (w / 2 - nF) * k, (P.t - D.rem) * k, '--p4')}
      ${r(Sx(-n), Sz(P.t), P.neck * k, D.tail_h * k, '--p3')}
      <text x="210" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">SECTION x=0 · seat</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">neck ${P.neck.toFixed(1)} / ${D.nF.toFixed(2)} · head ${D.head.toFixed(1)} / ${D.hF.toFixed(2)} · rem ${D.rem.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / ari-kake',
    title: '蟻掛 ari-kake',
    blurb: '<b>蟻掛 (ari-kake)</b> — a joist end dovetailed in plan, dropped from above into a girder housing. Name checked against JAANUS (<i>arikake</i>). Explode lifts the joist; that drop is the joint. Joist is red, girder is white.',
    meta: [['Catalogue', 'A3-16'], ['Coupon', '20 × 20 · girder 80 · joist 70'], ['Tail', '14° · neck 12 · 12 mm into the girder'], ['Fit', '0.20 mm/face'], ['Status', 'design — display geometry']],
    how: [
      '<b>What it takes.</b> Tension along the joist — withdrawal of the housed member. The floor of the housing is the seat (gravity). <b>Not uplift</b> — the entry is open at the top, which is how it goes together. Not a splice (that is 蟻継 ari-tsugi).',
      '<b>How it goes together.</b> Cut the tail on the joist end, housing in the girder top, stopped before the far face. Drop the joist −z until the tail sits on the floor. Explode is that lift. A through housing lets the tail out the other side; this coupon is stopped.',
      '<b>Pine.</b> Router table + dovetail bit approximates it; chisels are a GAP. 14° is the pine angle. Keep the back wall and the remaining floor — those are the walls. Grain along each member.',
      '<b>PETG.</b> Print the joist on a long side so the tail flanks are walls, not layers. Print the girder on its floor, housing facing up. Remaining floor under 3 mm peels. 0.20 mm/face.',
      '<b>Colour.</b> Joist <code>--p3</code> → Overture red PETG. Girder <code>--p4</code> → Overture white PETG. Two colours so the seat and the flare read when they sit together.',
      '<b>Name.</b> 蟻掛 / 蟻掛け, romanised ari-kake. JAANUS entry <i>arikake</i> — the usual term for a housed dovetail at a beam junction. 兜蟻 kabuto-ari is the helmet (blind) variant; that is not this coupon.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / ari-kake',
      title: 'Ari-kake — housed dovetail',
      blurb: 'Japanese <b>蟻掛 (ari-kake)</b>: the end of a joist is cut as a dovetail in plan and dropped into a matching housing in a girder. The flare stops the joist being pulled out; the floor of the housing takes the weight. The name is the ordinary term (JAANUS: <i>arikake</i>). Turn it, then explode — the joist lifts straight out.',
      meta: [['Joint', '蟻掛 ari-kake · housed dovetail'], ['Takes', 'withdrawal along the joist; bearing on the seat'], ['Does not take', 'uplift — the top is open so it can be assembled'], ['Coupon', '20 mm square · 14° tail']],
      how: [
        '<b>What it is for.</b> A joist or beam that must not withdraw from a girder, while still sitting on a seat. The dovetail is in plan; you assemble it from above.',
        '<b>The name.</b> 蟻掛, romanised ari-kake. Checked against JAANUS (<i>arikake</i>). It is the usual Japanese name for this housed dovetail, not a reconstruction.',
        '<b>Putting it together.</b> Drop the tail into the housing until it lands on the floor. You cannot pull it out along the joist; you can lift it. Explode on this page is that lift.',
        '<b>Cutting and printing.</b> In pine, 14° and a remaining floor of at least a few millimetres. Printed: joist on its side, girder on its floor with the housing up.',
        '<b>Colour.</b> Joist one colour, girder the other — the seat is the seam between them.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'gLen', label: 'Girder length', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Along X. Horn each side is (length − tail head) / 2.' },
      { key: 'gW', label: 'Girder width', min: 16, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'How far the tail can go in. Back wall = width − tail − clearance.' },
      { key: 't', label: 'Stock (square)', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Both members. Joist width matches. Housing depth is separate.' },
      { key: 'tail_l', label: 'Tail length', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tail sits into the girder. Longer eats the back wall.' },
      { key: 'neck', label: 'Neck at the face', min: 8, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Narrow end of the tail, at the girder face. Head = neck + 2 · length · tan(angle).' },
      { key: 'ang', label: 'Dovetail angle', min: 8, max: 20, step: 1, unit: '°', affects: 'all', note: '14° is pine. Steeper flares the head and thins the horns.' },
      { key: 'house', label: 'Housing depth', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'From the top. Remaining floor is the seat. Open above — that is the drop-in.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Added to both cheeks, the back and the floor. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the joist on screen. Changes nothing about the part.' }
    ],
    derive,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', P.clr > 0.45 ? 'warn' : 'ok'],
      ['Neck / housing', P.neck.toFixed(2) + ' / ' + D.nF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Head / housing', D.head.toFixed(2) + ' / ' + D.hF.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Remaining floor (seat)', D.rem.toFixed(1) + ' mm', D.rem < 3 || D.over ? 'warn' : 'ok'],
      ['Back wall', D.back.toFixed(1) + ' mm', D.back < 3 || D.over ? 'warn' : 'ok'],
      ['Horn each side', D.horn.toFixed(1) + ' mm', D.horn < 3 || D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² seat + flanks', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ],
    partsTitle: 'Joist and girder',
    parts: [
      { n: 1, name: 'joist', dims: 'dovetailed end · drops in', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'girder', dims: 'stopped dovetail housing · seat', qty: 1, status: 'design', tok: '--p4' }
    ],
    pieces: (P, D) => [
      { part: 1, tag: 'joist', geos: joist(P, D), at: [0, 0, P.open], explode: [0, 0, 36] },
      { part: 2, tag: 'girder', geos: girder(P, D), at: [0, 0, 0], explode: [0, 0, -18] }
    ],
    view: { center: [0, 16, 10], span: 140, theta: -0.9, phi: 0.95 },
    elevation, elevationBox: '0 0 300 168'
  });
})();
