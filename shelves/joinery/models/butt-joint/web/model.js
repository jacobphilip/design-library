// M93 butt-joint — INDEX A1-01 / A2-01. The control. No seed.
// Two 20×20×60 blocks, end of A to face of B, glue line = clr (0.20 mm).
// Load +X of A into B. Stopping face: B's −X face (the glue face).
// Compression only — no tension, shear or racking. Glue would be the only
// hold; end-grain glue is weak. That is the lesson every other joint is
// scored against. Defaults: gap 0.20; glue 400 mm²; at clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, len_a: 60, len_b: 60, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const gap = P.clr, yA = (P.len_b - P.s) / 2, glue = P.s * P.s;
    const over = P.s < 0.05 || P.len_a < 0.05 || P.len_b < 0.05 || yA < -1e-9;
    return {
      gap, yA, glue, xB: P.len_a + gap,
      over, assembles: '+x — end of A meets the face of B; nothing locates it'
    };
  }

  function pieces(P, D) {
    const a = [], b = [];
    add(a, P.len_a, P.s, P.s, 0, D.yA, 0);
    add(b, P.s, P.len_b, P.s, D.xB, 0, 0);
    return [
      { part: 1, tag: 'end-grain block', geos: a, at: [-P.open, 0, 0], explode: [-36, 0, 0] },
      { part: 2, tag: 'face-grain block', geos: b, at: [P.open, 0, 0], explode: [24, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face (glue line)', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Section', P.s.toFixed(2) + ' × ' + P.s.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² end grain', ''],
      ['Takes', 'compression +X of A into B only', ''],
      ['Does not take', 'tension, shear, racking', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const xMax = D.xB + P.s + 8, k = Math.min(200 / xMax, 110 / (P.len_b + 8));
    const X = x => 20 + x * k, Y = y => 140 - y * k;
    const r = (x, y, w, d, tok) => {
      if (w < 0.05 || d < 0.05) return '';
      return '<rect x="' + X(x) + '" y="' + Y(y + d) + '" width="' + (w * k) + '" height="' + (d * k) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>';
    };
    const ax = X(P.len_a), a0 = Y(D.yA + P.s + 8), a1 = Y(D.yA + P.s / 2);
    svg.innerHTML = '<g>' +
      r(0, D.yA, P.len_a, P.s, '--p3') +
      r(D.xB, 0, P.s, P.len_b, '--p4') +
      '<path d="M' + ax + ' ' + a0 + ' L' + ax + ' ' + a1 + ' m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>' +
      '<text x="' + (ax + 8) + '" y="' + ((a0 + a1) / 2) + '" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">load +X</text>' +
      '<text x="16" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN · END TO FACE · GLUE LINE ' + P.clr.toFixed(2) + ' mm</text>' +
      '<text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">glue ' + D.glue.toFixed(0) + ' mm² · stopping face = B −X</text>' +
      '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / butt-joint',
    title: 'Butt joint',
    blurb: 'The control: two 20 mm blocks, <b>end of A against the face of B</b>, a glue line of 0.20 mm and nothing else. Compression only. Explode pulls the end off the face. End-grain block red, face-grain block white.',
    meta: [['Catalogue', 'A1-01 / A2-01'], ['Coupon', '20 × 20 × 60 mm'], ['Glue line', '0.20 mm'], ['Takes', 'compression only']],
    how: [
      '<b>What it takes.</b> Compression of A along +X into B. Stopping face: B\'s −X face. <b>Nothing else</b> — no tension, no shear, no racking. Glue on end grain is the only hold, and it is a weak one. Every other joint in this catalogue is scored against this coupon.',
      '<b>How it goes together.</b> Square the end, bring it to the face, clamp. Explode is that meeting run backwards. There is no insertion axis beyond “they touch.” The gap is the glue line; at <code>clr = 0</code> the faces touch.',
      '<b>Pine.</b> Saw the end square. End grain starves glue — that is why this joint fails in tension and why dowels, tenons and splines exist. GAP: clamps not recorded.',
      '<b>PETG.</b> Print each block on a long face so the glue face is walls, not a roof. A printed coupon proves the area, not the glue. No barb, no neck.',
      '<b>Colour.</b> End-grain block <code>--p3</code> → Overture red PETG. Face-grain block <code>--p4</code> → Overture white. Two colours so the end/face meeting reads on the bench.',
      '<b>Watch.</b> This joint locates nothing. A slider cannot make it interlock; it can only change the area.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / butt joint',
      title: 'Butt joint',
      blurb: 'Two square sticks meeting, the end of one against the face of the other, with only a glue line between them. It takes a push into that face. It does not take a pull, a slide, or a twist. Every other joint on this shelf exists because this one is not enough. Turn it, then explode: the end lifts off the face.',
      meta: [
        ['Family', 'A1-01 / A2-01 · the control'],
        ['Takes', 'compression into the face'],
        ['Does not take', 'tension, shear, racking'],
        ['Coupon', '20 × 20 × 60 mm · 0.20 mm glue line']
      ],
      how: [
        '<b>What it is for.</b> A reference. The end-grain block meets the face-grain block and stops. Glue would be the only thing holding a pull, and glue on end grain is weak.',
        '<b>Putting it together.</b> Square the end, bring it to the face. Explode on this page is that meeting pulled apart. The thin gap is the glue line.',
        '<b>Cutting and printing.</b> In pine, saw square and do not expect the glue to take a pull. Printed parts show the area; they are not a glue test.',
        '<b>Colour.</b> End-grain block one colour, face-grain block the other, so you can see which way the grain runs into the joint.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Section', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Square section of both blocks. Glue area is this squared.' },
      { key: 'len_a', label: 'End-grain block length', min: 40, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Along X. Its +X end is the glue face of A.' },
      { key: 'len_b', label: 'Face-grain block length', min: 40, max: 80, step: 1, unit: ' mm', affects: 'all', note: 'Along Y. A sits centred on this face.' },
      { key: 'clr', label: 'Glue-line gap', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'The drawn glue line. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the two blocks apart on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'end-grain block', dims: 'end meets the face', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'face-grain block', dims: 'receiving face', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.len_a, P.len_b / 2, P.s / 2], span: Math.max(P.len_a + P.s, P.len_b) + 36, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
