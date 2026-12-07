// M24 versatzung-brace-seat — INDEX A4-11. Fersenversatz (heel step).
// Post 20×20×80, 16 mm brace at 45°, 6 mm heel, 8×6 locating tenon.
// Load: compression along the brace; stopping face = the heel seat (step
// floor). Tenon locates only — clearance at mating faces, not at the
// tenon root (root meets the heel at xS+clr). Notch through in Y.
// Defaults: notch_h 22.63; zSeat 28.69; behind 5.80; tenon 8.00×6.00 in
// 8.20×6.40. Stages: brace 1 along +x (withdrawal), post 2.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    post: 20, post_h: 80, brace_t: 16, brace_l: 64,
    ang: 45, step: 6, tenon_l: 8, tenon_t: 6, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const rad = P.ang * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
    const notch_h = P.brace_t / Math.max(c, 0.05), zSeat = (P.post_h - notch_h) / 2;
    const notchTop = zSeat + notch_h, xS = P.post - P.step, xBack = xS - P.tenon_l - P.clr;
    const zLo = zSeat + P.clr, zHi = notchTop - P.clr;
    const zTen0 = zSeat + (notch_h - P.tenon_t) / 2, zTen1 = zTen0 + P.tenon_t;
    const zMort0 = zTen0 - P.clr, zMort1 = zTen1 + P.clr;
    const behind = xBack, lower = zSeat, upper = P.post_h - notchTop;
    const over = behind < 0.05 || lower < 0.05 || upper < 0.05 || zHi - zLo < 0.05 ||
      P.tenon_t + 2 * P.clr >= notch_h || P.step >= P.post - 1;
    return {
      rad, c, s, notch_h, zSeat, notchTop, xS, xBack, zLo, zHi, zTen0, zTen1,
      zMort0, zMort1, behind, lower, upper,
      glue: P.step * (P.post - 2 * P.clr),
      fit: P.tenon_t <= (P.tenon_t + 2 * P.clr) - 2 * P.clr + 1e-9,
      thin: behind < 3 || lower < 3 || upper < 3,
      over, assembles: '−x — tenon into the mortise; heel slides onto the seat'
    };
  }

  function postGeos(P, D) {
    const g = [], W = P.post, H = P.post_h;
    add(g, D.xBack, W, H, 0, 0, 0);
    add(g, D.xS - D.xBack, W, D.zMort0, D.xBack, 0, 0);
    add(g, D.xS - D.xBack, W, H - D.zMort1, D.xBack, 0, D.zMort1);
    add(g, P.step, W, D.zSeat, D.xS, 0, 0);
    add(g, P.step, W, H - D.notchTop, D.xS, 0, D.notchTop);
    return g;
  }
  function braceGeos(P, D) {
    const g = [], y0 = P.clr, y1 = P.post - P.clr, xP = P.post;
    add(g, xP - D.xS - P.clr, y1 - y0, D.zHi - D.zLo, D.xS + P.clr, y0, D.zLo);
    add(g, P.tenon_l + P.clr, y1 - y0, P.tenon_t, D.xS - P.tenon_l, y0, D.zTen0);
    const L = P.brace_l, mT = (D.zHi - D.zLo) * D.c, c = D.c, s = D.s;
    const bar = xz([
      [xP, D.zLo],
      [xP + L * c, D.zLo + L * s],
      [xP + L * c - mT * s, D.zLo + L * s + mT * c],
      [xP, D.zHi]
    ], y0, y1);
    if (bar) g.push(bar);
    return g;
  }

  function elevation(svg, P, D) {
    const k = 1.35, W = 320, H = 180, x0 = 24, zB = 168;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const X = x => x0 + x * k, Z = z => zB - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const L = P.brace_l, c = D.c, s = D.s, mT = (D.zHi - D.zLo) * c, xP = P.post;
    const pts = [[xP, D.zLo], [xP + L * c, D.zLo + L * s],
      [xP + L * c - mT * s, D.zLo + L * s + mT * c], [xP, D.zHi]];
    const poly = `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(--p4)" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    svg.innerHTML = `<g>
      ${r(0, 0, D.xBack, P.post_h, '--p3')}
      ${r(D.xBack, 0, D.xS - D.xBack, D.zMort0, '--p3')}
      ${r(D.xBack, D.zMort1, D.xS - D.xBack, P.post_h - D.zMort1, '--p3')}
      ${r(D.xS, 0, P.step, D.zSeat, '--p3')}
      ${r(D.xS, D.notchTop, P.step, P.post_h - D.notchTop, '--p3')}
      ${r(D.xS + P.clr, D.zLo, P.step - P.clr, D.zHi - D.zLo, '--p4')}
      ${r(D.xS - P.tenon_l, D.zTen0, P.tenon_l + P.clr, P.tenon_t, '--p4')}
      ${poly}
      <text x="16" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · heel on the step, tenon locates</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">seat ${P.step.toFixed(1)} · notch ${D.notch_h.toFixed(1)} · behind ${D.behind.toFixed(1)} · tenon ${P.tenon_l.toFixed(1)}×${P.tenon_t.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / versatzung-brace-seat',
    title: 'Versatzung — Fersenversatz',
    blurb: 'A post with a <b>heel step</b> (German <i>Fersenversatz</i>) receiving a 45° brace. The step takes compression; the tenon only locates. Explode pulls the brace out along the tenon. Post is red, brace is white.',
    meta: [['Catalogue', 'A4-11'], ['Coupon', 'post 20 × 20 × 80 · brace 16 × 64'], ['Seat', '6 mm heel · 45°'], ['Tenon', '8 × 6 — locates only'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression along the brace, which is what kills racking in a frame. The <i>Versatzung</i> is the step that <b>bears</b>. The tenon keeps the heel from kicking off the step. <b>A tenon-only brace crushes</b> — that is the whole lesson.',
      '<b>How it goes together.</b> Slide the tenon −x into the mortise; the heel comes with it onto the seat. Explode is that path reversed (brace first). This coupon cuts the notch through in Y so you can see the seat; a real post keeps cheeks.',
      '<b>Pine.</b> Table saw for a coarse step; chisels are a GAP for a clean one. Seat depth greedy enough to shear the horn ahead of the notch. 45° is the usual Strebe. German names: <i>Versatzung</i> the class, <i>Fersenversatz</i> this heel, <i>Stirnversatz</i> an end-face seat — not this coupon.',
      '<b>PETG.</b> Print the post on its foot so the seat is a layer stack in compression (honest for a coupon, not for a frame). Print the brace on its side so the heel does not shear on a layer. 0.20 mm/face.',
      '<b>Colour.</b> Post <code>--p3</code> → Overture red PETG. Brace <code>--p4</code> → Overture white PETG. Two colours so the seat is the seam. No third spool — the tenon is part of the brace.',
      '<b>FDM watch.</b> Remaining wall behind the mortise under 3 mm peels. A brim on the seat binds the slide.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / versatzung',
      title: 'Brace seat — Fersenversatz',
      blurb: 'A diagonal brace into a post, sitting on a step. German <i>Versatzung</i> is the class of that step; this one is a <i>Fersenversatz</i> — a heel on a shelf. The step takes the push; a small tenon only keeps the brace from slipping off. Turn it, then explode: the brace comes out along the tenon.',
      meta: [['Joint', 'Fersenversatz · heel step for a brace'], ['Takes', 'compression along the brace (racking)'], ['Does not take', 'tension — a brace is a strut'], ['Coupon', '20 mm post · 45° · 6 mm seat']],
      how: [
        '<b>What it is for.</b> Stop a frame racking. A brace in compression does that; a tenon alone at the end of the brace crushes. The step is the joint.',
        '<b>The name.</b> German <i>Versatzung</i> (the seat), <i>Fersenversatz</i> (heel). <i>Stirnversatz</i> is a different cut — the end of the brace bears on a matching face. Ordinary Fachwerk terms, not a reconstruction.',
        '<b>Putting it together.</b> Slide the tenon into the post; the heel lands on the step at the same time. Explode on this page is that slide run backwards.',
        '<b>Cutting and printing.</b> In pine, a sawn step of a few millimetres is enough in this stock; deeper shears the horn. Printed: post standing, brace on its side so the heel is not a layer to peel.',
        '<b>Colour.</b> Post one colour, brace the other — the seat is the seam. The tenon is not a third part; it is the end of the brace.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'post', label: 'Post (square)', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Section of the post. Wall behind the mortise is post − step − tenon − clearance.' },
      { key: 'post_h', label: 'Post height', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'The notch sits centred. Shorter eats the horns above and below.' },
      { key: 'brace_t', label: 'Brace thickness', min: 10, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'XZ thickness. Notch height is this / cos(angle).' },
      { key: 'brace_l', label: 'Brace length', min: 40, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Along the diagonal, from the post face.' },
      { key: 'ang', label: 'Brace angle', min: 30, max: 55, step: 1, unit: '°', affects: 'all', note: 'From horizontal. 45° is the usual Strebe. Steeper makes a taller notch.' },
      { key: 'step', label: 'Seat depth', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the heel sits into the post. Greedy seats shear the horn.' },
      { key: 'tenon_l', label: 'Tenon length', min: 4, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post. Locates; it does not take the brace load.' },
      { key: 'tenon_t', label: 'Tenon thickness', min: 4, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'In Z, centred in the notch. Thicker eats the mortise walls.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Seat, inner step, notch top, mortise. At 0 the faces touch. Not applied between the tenon and the heel.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the brace on screen. Changes nothing about the part.' }
    ],
    derive,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', P.clr > 0.45 ? 'warn' : 'ok'],
      ['Tenon / mortise', P.tenon_t.toFixed(2) + ' / ' + (P.tenon_t + 2 * P.clr).toFixed(2) + ' mm Z', D.over ? 'warn' : 'ok'],
      ['Seat depth', P.step.toFixed(1) + ' mm', P.step < 4 || D.over ? 'warn' : 'ok'],
      ['Notch height', D.notch_h.toFixed(1) + ' mm', D.over ? 'warn' : 'ok'],
      ['Wall behind mortise', D.behind.toFixed(1) + ' mm', D.behind < 3 || D.over ? 'warn' : 'ok'],
      ['Horn below / above', D.lower.toFixed(1) + ' / ' + D.upper.toFixed(1) + ' mm', D.thin || D.over ? 'warn' : 'ok'],
      ['Seat area', D.glue.toFixed(0) + ' mm² (the bearing)', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ],
    partsTitle: 'Post and brace',
    parts: [
      { n: 1, name: 'post', dims: 'heel step · locating mortise', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'brace', dims: '45° · heel + locating tenon', qty: 1, status: 'design', tok: '--p4' }
    ],
    pieces: (P, D) => [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], stage: 2, explode: [-16, 0, 0] },
      { part: 2, tag: 'brace', geos: braceGeos(P, D), at: [P.open, 0, 0], stage: 1, explode: [36, 0, 0] }
    ],
    view: { center: [32, 10, 42], span: 150, theta: -0.55, phi: 1.0 },
    elevation, elevationBox: '0 0 320 180'
  });
})();
