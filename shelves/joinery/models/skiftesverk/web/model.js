// M60 skiftesverk — INDEX A4-09. se. skiftesverk, post-and-plank wall. No seed.
// Posts 20×20×80, span 60, groove 6; three planks 10×16 slid −Z into the grooves.
// Load −Z (the stack) stopped by the groove floor under plank 1, then plank-on-plank.
// Wind ±Y stopped by the groove lips. Open +Z — no cap beam on this coupon.
// Defaults: plank 10.00 in 10.40 Y; end 5.80 in 6.00; seat 0.20; lips 4.80.
// At clr=0 Y faces, ends and seat touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { post: 20, postH: 80, span: 60, groove: 6, plankT: 10, plankH: 16, seat: 10, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, gW = P.plankT + 2 * c, lip = (P.post - gW) / 2, back = P.post - P.groove;
    const pLen = P.span + 2 * (P.groove - c), xP = P.post - P.groove + c, yP = (P.post - P.plankT) / 2;
    const z0 = P.seat + c, stack = z0 + 3 * P.plankH, head = P.postH - stack;
    const over = lip < 0.05 || back < 0.05 || pLen < 0.05 || P.groove >= P.post ||
      gW >= P.post || head < 0.05 || P.seat < 0.05 || P.plankH < 0.05;
    return {
      gW, lip, back, pLen, xP, yP, z0, stack, head,
      glue: 2 * 3 * P.groove * P.plankH + P.plankT * pLen,
      fit: P.plankT <= gW - 2 * c + 1e-9,
      thin: lip < 3 || back < 3 || P.seat < 3,
      over, assembles: '+z — planks drop into the grooves; posts stand'
    };
  }

  function postGeos(P, D, left) {
    const g = [], s = P.post, gD = P.groove, H = P.postH;
    const x0 = left ? 0 : s + P.span;
    const xBack = left ? x0 : x0 + gD, xLip = left ? x0 + s - gD : x0;
    add(g, s - gD, s, H, xBack, 0, 0);
    add(g, gD, s, P.seat, xLip, 0, 0);
    add(g, gD, D.lip, H - P.seat, xLip, 0, P.seat);
    add(g, gD, D.lip, H - P.seat, xLip, s - D.lip, P.seat);
    return g;
  }
  function plankGeos(P, D, i) {
    const g = [];
    add(g, D.pLen, P.plankT, P.plankH, D.xP, D.yP, D.z0 + i * P.plankH);
    return g;
  }

  function pieces(P, D) {
    const e = 22, out = [
      { part: 1, tag: 'post L', geos: postGeos(P, D, true), at: [0, 0, 0], explode: [-e, 0, 0] },
      { part: 1, tag: 'post R', geos: postGeos(P, D, false), at: [0, 0, 0], explode: [e, 0, 0] }
    ];
    for (let i = 0; i < 3; i++) {
      out.push({
        part: 2, tag: 'plank ' + (i + 1), geos: plankGeos(P, D, i),
        at: [0, 0, P.open], explode: [0, 0, 28 + i * 16]
      });
    }
    return out;
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Plank / groove, thickness Y', P.plankT.toFixed(2) + ' / ' + D.gW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['End / groove, depth X', (P.groove - P.clr).toFixed(2) + ' / ' + P.groove.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Groove lips / back', D.lip.toFixed(1) + ' / ' + D.back.toFixed(1) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Headroom above the stack', mm(D.head), D.head < 8 || D.over ? 'warn' : 'ok'],
      ['Bearing (seat of plank 1)', (P.plankT * D.pLen).toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const tot = P.post * 2 + P.span;
    const k = Math.min(170 / tot, 130 / (P.postH + 8));
    const X = x => 18 + x * k, Zt = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const s = P.post, gD = P.groove, xR = s + P.span;
    const ax = X(s + P.span / 2), a0 = Zt(D.stack + 10), a1 = Zt(P.seat);
    const pk = 2.2, qx = 248, qy = 70, Qx = y => qx + y * pk, Qz = z => qy - z * pk;
    const qr = (y, z, w, h, tok) =>
      `<rect x="${Qx(y)}" y="${Qz(z + h)}" width="${w * pk}" height="${h * pk}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".3"/>`;
    let planks = '';
    for (let i = 0; i < 3; i++) {
      planks += r(D.xP, D.z0 + i * P.plankH, D.pLen, P.plankH, '--p4');
    }
    svg.innerHTML = `<g>
      ${r(0, 0, D.back, P.postH, '--p3')}
      ${r(s - gD, 0, gD, P.seat, '--p3')}
      ${r(xR + gD, 0, D.back, P.postH, '--p3')}
      ${r(xR, 0, gD, P.seat, '--p3')}
      ${planks}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${(a0 + a1) / 2}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="110" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · groove floor is the seat · open +Z</text>
      ${qr(0, 0, D.lip, s, '--p3')}
      ${qr(s - D.lip, 0, D.lip, s, '--p3')}
      ${qr(0, D.lip, s, D.back, '--p3')}
      ${qr(D.yP, D.back, P.plankT, gD - P.clr, '--p4')}
      <text x="270" y="14" font-size="8" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XY · lips stop ±Y</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">plank ${P.plankT.toFixed(1)}/${D.gW.toFixed(2)} · lips ${D.lip.toFixed(1)} · seat ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / skiftesverk',
    title: 'Skiftesverk',
    blurb: '<b>Skiftesverk</b> (se.) — a post-and-plank wall. Two grooved posts, three horizontal planks slid down into the grooves. The stack bears; the lips take the wind. Posts red, planks white. The name is the traditional trade term as used in the catalogue.',
    meta: [['Catalogue', 'A4-09'], ['Coupon', 'posts 20 × 20 × 80 · span 60'], ['Planks', '10 × 16 × 3'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z: plank 1 on the groove floor, then plank-on-plank — that floor is the stopping face. Wind ±Y stopped by the groove lips. It does not take uplift of the infill (open +Z; a cap beam, not this coupon, would). Planks can shrink in Z; they are not keyed.',
      '<b>How it goes together.</b> Stand the posts. Slide each plank −Z into both grooves. Explode unstacks the planks and parts the posts. Full plank thickness in the groove — no separate tongue on this coupon.',
      '<b>Pine.</b> Router table for the grooves; a bit is a GAP. Grain of the posts along Z, of the planks along X. The lips are what is left of the post — keep them. Settlement: leave headroom above the stack.',
      '<b>PETG.</b> 0.20 mm in Y (2·clr, plank centred) and 1·clr at each groove floor and at the seat. Print posts on the back wall, groove up. Print planks on a face. Lips under 3 mm peel.',
      '<b>Colour.</b> Posts <code>--p3</code> → Overture red PETG, qty 2. Planks <code>--p4</code> → Overture white, qty 3. Two colours so the groove is the seam.',
      '<b>Name.</b> se. skiftesverk (post-and-plank wall; skift = the course). no. skiftesverk / bulhus; de. Bohlenständerbau. Traditional trade term as used in the catalogue; not re-read against byggnadsvard.se in this file. At <code>clr = 0</code> faces touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / skiftesverk',
      title: 'Skiftesverk — post-and-plank wall',
      blurb: 'A wall of horizontal planks slid down into grooves in a pair of posts. The bottom of the groove takes the stack; the remaining lips of each post keep the planks from blowing out. Swedish <b>skiftesverk</b> (post-and-plank). The name is the traditional trade term as used in the catalogue. Turn it, then explode — the planks unstack the way they went in.',
      meta: [['Joint', 'skiftesverk · post-and-plank wall'], ['Takes', 'bearing of the stack on the groove floor; wind on the lips'], ['Does not take', 'uplift of the infill — the top is open; tension along the wall'], ['Coupon', '20 mm posts · 10 mm planks × 3 · 6 mm groove']],
      how: [
        '<b>What it is for.</b> A modular infill wall: the posts are the frame, the planks are the skin, and you can drop a plank in from above. A cap beam on a real building stops the stack lifting; this coupon is the wall bay alone.',
        '<b>The name.</b> Swedish skiftesverk — skift is the course of planks. Norwegian skiftesverk / bulhus (bole wall). German Bohlenständerbau. Traditional trade term as used in the catalogue.',
        '<b>Putting it together.</b> Stand the posts, slide each plank down both grooves. The first plank lands on the groove floor; the next lands on that. Explode on this page is that stack run backwards.',
        '<b>Cutting and printing.</b> In pine the groove is a router cut. Keep wood either side of it — those lips take the wind. Printed: posts on their back so the groove is a channel; planks as bars.',
        '<b>Colour.</b> Both posts one colour, all three planks the other, so the groove is the seam you can read. The arrow on the drawing is the load, onto the floor of the groove.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'post', label: 'Post stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square posts. Lips are (stock − plank − 2·clr) / 2. Back is stock − groove.' },
      { key: 'groove', label: 'Groove depth', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Into each post from the inner face. Male end is this minus clearance.' },
      { key: 'plankT', label: 'Plank thickness', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Full thickness in the groove. Female is this plus 2·clr in Y.' },
      { key: 'plankH', label: 'Plank height', min: 10, max: 22, step: 1, unit: ' mm', affects: 'all', note: 'Three of these plus the seat must leave headroom under the post top.' },
      { key: 'seat', label: 'Groove floor', min: 6, max: 16, step: 1, unit: ' mm', affects: 'all', note: 'Horn below the first plank. The stack bears here.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr in Y (centred); 1·clr at each end and the seat. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the planks on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Posts and planks',
    parts: [
      { n: 1, name: 'grooved posts', dims: 'groove open at the top · seat', qty: 2, status: 'design', tok: '--p3' },
      { n: 2, name: 'infill planks', dims: 'full thickness in the groove · drop in', qty: 3, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.post + P.span / 2, P.post / 2, P.postH / 2], span: P.postH + 36, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
