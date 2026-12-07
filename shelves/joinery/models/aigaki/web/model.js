// M59 aigaki — INDEX A3-19. 相欠 corner lap (end-lap). No seed.
// 20×20×70, each halved at the corner. A along +X (lower); B along +Y (upper).
// Show faces flush; 1·clr at the inner shoulders and the seat (not 2·clr centred).
// Load −Z stopped by A's lap floor (the remaining top of the lower half).
// Shear X/Y at the inner steps. No tension (pulls apart along each member).
// No uplift of B (open +Z). Defaults: lap 9.80 on a 10.00 seat; inner 0.20;
// rem 10.00. At clr=0 seat and inner steps touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, h: 20, lap: 10, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, rem = P.h - P.lap, nIn = P.w + c, lapM = P.lap - c;
    const zB = rem + c, body = P.len - nIn;
    const over = rem < 0.05 || lapM < 0.05 || body < 0.05 || P.lap >= P.h || nIn < 0.05;
    return {
      rem, nIn, lapM, zB, body,
      glue: P.w * P.w + P.w * rem + P.w * lapM,
      fit: P.w <= nIn - c + 1e-9 && lapM <= P.lap - c + 1e-9,
      thin: rem < 3 || lapM < 3,
      over, assembles: '+z — upper member drops onto the lower; inner steps locate the corner'
    };
  }

  function memberA(P, D) {
    const g = [];
    add(g, D.nIn, P.w, D.rem, 0, 0, 0);
    add(g, D.body, P.w, P.h, D.nIn, 0, 0);
    return g;
  }
  function memberB(P, D) {
    const g = [];
    add(g, P.w, D.nIn, D.lapM, 0, 0, D.zB);
    add(g, P.w, D.body, P.h, 0, D.nIn, 0);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, stage: 1, tag: 'lower member', geos: memberA(P, D), at: [0, 0, 0], explode: [0, 0, -16] },
      { part: 2, stage: 1, tag: 'upper member', geos: memberB(P, D), at: [0, 0, P.open], explode: [0, 0, 36] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Inner shoulder (1·clr)', mm(P.clr), D.fit && !D.over ? 'ok' : 'warn'],
      ['Lower remaining / lap', D.rem.toFixed(2) + ' / ' + D.lapM.toFixed(2) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Show faces', 'flush at x = 0 and y = 0', ''],
      ['Body past the lap', D.body.toFixed(1) + ' mm', D.body < 8 || D.over ? 'warn' : 'ok'],
      ['Glue / bearing area', D.glue.toFixed(0) + ' mm² seat + two steps', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const k = 1.15, px = 24, py = 150;
    const Px = x => px + x * k, Py = y => py - y * k;
    const sx0 = 198, sz0 = 148, ks = 1.15;
    const Sx = x => sx0 + x * k * ks, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const w = P.w, h = P.h, L = P.len;
    const ax = Sx(w / 2), a0 = Sz(h + 8), a1 = Sz(D.rem);
    svg.innerHTML = `<g>
      ${r(Px(0), Py(w), L * k, w * k, '--p3')}
      ${r(Px(0), Py(L), w * k, L * k, '--p4')}
      <text x="88" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · 相欠 · outer corner at origin</text>
      ${r(Sx(0), Sz(D.rem), D.nIn * k * ks, D.rem * k, '--p3')}
      ${r(Sx(D.nIn), Sz(h), D.body * k * ks, h * k, '--p3')}
      ${r(Sx(0), Sz(h), w * k * ks, D.lapM * k, '--p4')}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${(a0 + a1) / 2}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="250" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · seat is A's lap floor</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">lap ${P.lap.toFixed(1)} · rem ${D.rem.toFixed(1)} · seat ${P.clr.toFixed(2)} · inner ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / aigaki',
    title: 'Aigaki',
    blurb: '<b>相欠 aigaki</b> — a corner lap. Two members meet at a corner, each halved: the lower keeps the bottom, the upper keeps the top. The seat bears. Lower red, upper white. The name is the traditional trade term as used in the catalogue.',
    meta: [['Catalogue', 'A3-19'], ['Coupon', '20 × 20 × 70 mm'], ['Lap', '10 mm · end-lap corner'], ['Fit', '0.20 mm inner and seat']],
    how: [
      '<b>What it takes.</b> Compression −Z on the lower member’s lap floor — that is the stopping face. Shear at the inner steps locates the corner in X and Y. It does not take tension along either member (pull and it comes apart). It does not take uplift of the upper member. Not a crossing (that is 渡り腮 watari-ago).',
      '<b>How it goes together.</b> Halve the end of each. Drop the upper member −Z onto the lower until the seat lands. Outer faces at the corner are flush. Explode is that drop reversed.',
      '<b>Pine.</b> Table saw, one pass per face; a carrier is a GAP. Grain along each member; the lap is short grain at the end. Keep half the thickness — a greedy lap is a thin remaining.',
      '<b>PETG.</b> 0.20 mm at the seat (1·clr) and at each inner step (1·clr). Show faces stay flush — this is not a centred 2·clr mate. Print each on the remaining lap floor so the step is a wall.',
      '<b>Colour.</b> Lower member <code>--p3</code> → Overture red PETG. Upper member <code>--p4</code> → Overture white. Two colours so the seat is the seam.',
      '<b>Name.</b> 相欠, romanised aigaki (corner lap; 相欠 “mutual notch”). de. Eckblatt; se. hörnöverbladning; no. hjørneblad. Traditional trade term as used in the catalogue. At <code>clr = 0</code> seat and inner steps touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / aigaki',
      title: 'Aigaki — corner lap',
      blurb: 'Two bars meeting at a corner, each cut away by half its thickness so they sit in one plane. The lower piece keeps the bottom half; the upper keeps the top. The floor of that lap takes the weight. Japanese <b>相欠</b>, romanised <b>aigaki</b> (corner lap, “mutual notch”), described by JAANUS as a lap or halving joint: when used at a corner, a corner lap joint; when two members cross at a right angle, a cross lap joint.',
      meta: [['Joint', '相欠 aigaki · corner lap'], ['Takes', 'bearing on the seat; shear at the inner steps'], ['Does not take', 'tension along either member; uplift of the upper piece'], ['Coupon', '20 mm square · 10 mm lap · flush outer corner']],
      how: [
        '<b>What it is for.</b> A frame corner that only has to sit and locate — a box, a light frame. A crossing with four horns showing is a different joint (渡り腮 watari-ago). Glue or a fastener takes the pull this lap will not.',
        '<b>The name.</b> 相欠, aigaki — 相 mutual, 欠 the notch. German Eckblatt, Swedish hörnöverbladning, Norwegian hjørneblad. Traditional trade term as used in the catalogue.',
        '<b>Putting it together.</b> Drop the upper member onto the lower. The seat takes the weight; the inner steps stop it sliding off the corner. You can lift it back off. Explode on this page is that drop.',
        '<b>Cutting and printing.</b> In pine it is two saw cuts. Keep half the wood. Printed: each piece on the remaining floor of its lap so the step is a wall of plastic.',
        '<b>Colour.</b> Lower one colour, upper the other, so the seat is the seam you can read. The arrow on the drawing is the load, onto the lower lap.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Member length', min: 50, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Each piece. Body past the lap is length − stock − clearance.' },
      { key: 'w', label: 'Stock width', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'The lap is this square. Inner step sits one clearance past this.' },
      { key: 'h', label: 'Stock height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Remaining of the lower piece is this minus the lap. Flush when they add.' },
      { key: 'lap', label: 'Lap depth', min: 6, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Notch from the top of the lower / bottom of the upper. Half the height is typical.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '1·clr at the seat and each inner step. Show faces stay flush. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the upper member on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two members',
    parts: [
      { n: 1, name: 'lower member', dims: 'along +X · keeps the bottom half', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'upper member', dims: 'along +Y · keeps the top half', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.len * 0.28, P.len * 0.28, P.h / 2], span: P.len + 24, theta: -0.55, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
