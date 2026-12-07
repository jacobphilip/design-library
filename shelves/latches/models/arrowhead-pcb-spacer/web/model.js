// L2-14 — arrowhead / split-post; Essentra / Richco CBS PCB support. Coupon.
// Load −Z on the board (off the post, away from the flange): each arrowhead's upper shoulder bears on the
// board underside. The flange above takes +Z. Corrected 2026-09-23 — this line and the page said +Z, the
// two stops' jobs swapped; the geometry was always right (flange z above the board, shoulders below).
// Choice: legs TRANSLATE inward as a stand-in for bending. A rotation about the root
// on this short through-board beam would swing the head in an arc into the board.
// A real beam curves; the inward shift here is the tip deflection, not a hinge.
// Stroke 0–0.62 squeezes; 0.62–1 withdraws +Z once the head clears the hole.
// L5-14 legs reseat on return: overlapAt ≈ .50, clickAt = 0.
// Defaults: split gap 5.2, land 3.0, hole Ø13, clr .20, shoulder 2.6 mm thick.
// Choice: +Y board half omitted so the split gap and both shoulders read at s=0.
// Mould: split facing the PL, side action N. Arrowhead in profile. Force unknown.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, gap: 5.2, legW: 2.8, land: 3.0, landT: 2.6,
    taper: 4.2, hole: 6.5, flangeR: 9.5, headT: 2.6, bt: 2.4, legY: 3.4,
    pw: 36, pd: 28, travel: 16, squeezeEnd: 0.62, margin: 0.35 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  function derive(p) {
    const c = Math.max(0.05, p.clr), g0 = p.gap / 2;
    const neck = g0 + p.legW, head = neck + p.land;
    const need = head - (p.hole - c);
    const squeezeMax = Math.max(0.2, need + p.margin);
    const sq = squeezeMax * clamp(p.s / p.squeezeEnd);
    const headNow = head - sq, neckNow = neck - sq;
    const clear = headNow <= p.hole - c;
    const pull = (clear ? p.travel : 0) * clamp((p.s - p.squeezeEnd) / (1 - p.squeezeEnd));
    const overlapAt = p.squeezeEnd * need / squeezeMax, clickAt = 0;
    const remain = headNow - p.hole, split = p.gap - 2 * sq;
    const zF = p.bt + c, zS = -c;
    return { c, g0, g: g0 - sq, neck, head, neckNow, headNow, sq, clear, pull,
      overlapAt, clickAt, remain, split, squeezeMax, zF, zS, zT: zS - p.landT,
      tip: zS - p.landT - p.taper, falseClick: clickAt > overlapAt,
      seated: p.land - c, fit: neck < p.hole - c && head > p.hole + 2 && split > 0.15 };
  }
  function boardPts(p, d) {
    const W = p.pw / 2, D = p.pd / 2, R = p.hole, n = 18;
    const pts = [[-W, 0], [-W, -D], [W, -D], [W, 0], [R, 0]];
    for (let i = 1; i <= n; i++) {
      const a = -Math.PI * i / n;
      pts.push([R * Math.cos(a), R * Math.sin(a)]);
    }
    return pts;
  }
  function profiles(p, d) {
    const g = d.g, w = p.legW, L = p.land;
    return {
      fl: [[g, d.zF], [p.flangeR, d.zF], [p.flangeR, d.zF + p.headT], [g, d.zF + p.headT]],
      leg: [[g, d.zF], [g + w, d.zF], [g + w, d.zS], [g, d.zS]],
      head: [[g, d.zS], [g + w, d.zS], [g + w + L, d.zS], [g + w + L, d.zT],
        [g + 0.35 * w, d.tip], [g, d.tip]]
    };
  }
  function pieces(p, d) {
    const pr = profiles(p, d), y0 = -p.legY / 2, w = p.legY;
    const both = pts => [xz(pts, w, y0), xz(pts.map(([x, z]) => [-x, z]), w, y0)];
    const clip = { at: [0, 0, d.pull], jump: true, explode: [[0, 26, 0], [0, 0, 22]] };
    return [
      { part: 1, tag: 'spacer flange halves', geos: both(pr.fl), ...clip },
      { part: 2, tag: 'split legs / actuator', geos: both(pr.leg), ...clip },
      { part: 3, tag: 'arrowhead shoulders / catch', geos: both(pr.head), ...clip },
      { part: 4, tag: 'board / keeper hole', geos: [
        A.extrude(A.poly(boardPts(p, d)), p.bt, 0)
      ], at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.1, X = x => 160 + x * k, Z = z => 150 - (z + d.pull) * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const pr = profiles(p, d);
    const flip = pts => pts.map(([x, z]) => [-x, z]);
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${poly([[-p.pw / 2, -d.pull], [p.pw / 2, -d.pull], [p.pw / 2, p.bt - d.pull], [-p.pw / 2, p.bt - d.pull]], '--p6')}
      ${poly([[-p.hole, -d.pull], [p.hole, -d.pull], [p.hole, p.bt - d.pull], [-p.hole, p.bt - d.pull]], '--stage')}
      ${poly(pr.fl, '--p3')}${poly(flip(pr.fl), '--p3')}
      ${poly(pr.leg, '--p4')}${poly(flip(pr.leg), '--p4')}
      ${poly(pr.head, '--p5')}${poly(flip(pr.head), '--p5')}
      <path d="M${X(0)} ${Z(d.tip) + 6} v10 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load −Z on the board · square shoulder on the underside</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">split ${d.split.toFixed(2)} mm · ${d.remain > 0 ? 'HOLDING' : 'CLEARED'} · +Y board omitted</text>`;
  }
  Atlas.run({
    title: 'Arrowhead PCB spacer', eyebrow: 'design-library / latches / arrowhead-pcb-spacer',
    blurb: 'A split post with an arrowhead tip. Squeeze the two legs together so the head passes a board hole; release and the square shoulders catch behind.',
    meta: [['Row', 'L2-14'], ['Exemplar', 'Essentra / Richco CBS board support'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> The board pulled off the post (−Z, away from the flange): each arrowhead\'s upper face is a square step that bears on the board underside. The flange on top bears on the board\'s top face and stops it moving the other way (+Z). There is no second moulding.',
      '<b>Stroke.</b> 0–0.62 squeezes both legs inward until the head fits the hole; 0.62–1 withdraws +Z only after that clearance. The split is a real air gap. Legs translate inward as a stand-in for bending on this short beam.',
      '<b>Click.</b> L5-14 legs reseating on return. overlapAt is when the shoulder first covers the hole; clickAt is the seated cue at s=0. Impact is not simulated. Too little seated land warns.',
      '<b>Mould.</b> Split facing the parting line, side action N. The arrowhead sits in the profile. Flash off the holding step.',
      '<b>Print.</b> Legs in the bed plane so the split and the shoulder are walls of layers, not stacked beads. Watch a peel at the root and elephant foot on the step. Force unmeasured.',
      '<b>Colour.</b> Flange --p3 Overture red PETG; legs --p4 Overture white PETG; arrowheads --p5 Overture green PETG; board --p6 Anycubic clear PETG. Flange, legs and heads are one moulding; Explode jumps them together through the section.'
    ],
    public: {
      title: 'Arrowhead PCB spacer', eyebrow: 'Moraine Works / latches / arrowhead PCB spacer',
      blurb: 'Two legs with square shoulders snap through a board hole. Squeeze them together to release; the split is a real gap.',
      meta: [['Catch', 'split-post arrowhead'], ['Release', 'squeeze the legs'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A one-piece board support. The arrowhead passes a hole, then the square shoulders catch behind. The flange on top sets the other stop.',
        '<b>How it releases.</b> Stroke first closes the two legs until the head fits the hole, then pulls the post out. The drawing translates the legs inward as a stand-in for bending. A real beam curves.',
        '<b>What to look at.</b> The split is an open gap between two legs, not a groove on a solid. The catch is a step, not a chamfer. The near half of the board is omitted so both shoulders stay visible at rest.',
        '<b>Making it.</b> The split faces the parting line; no side action. Print the coupon with the legs in the bed plane. A hanging mass does not dump a seated head; yanking without squeezing takes the pad with it.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — squeeze, then pull', min: 0, max: 1, step: 0.01, note: 'Closes the legs, then withdraws once the arrowhead fits the hole.', affects: 'all' },
      { key: 'gap', label: 'Split gap at rest', min: 3.2, max: 8, step: 0.2, unit: ' mm', note: 'The visible air gap between the legs. Must stay open at full squeeze.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Hole running fit and the seated board/shoulder gap.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.fit ? 'ok' : 'warn'],
      ['Visible split', d.split.toFixed(2) + ' mm air between the legs', d.split < 0.2 ? 'warn' : 'ok'],
      ['Shoulder overlap', d.remain.toFixed(2) + ' mm (positive = catching)', d.remain < 0.3 && p.s <= d.overlapAt + 0.02 ? 'warn' : 'ok'],
      ['Click vs overlap', 'return: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Seated cue', d.falseClick ? 'FALSE CLICK' : (p.s <= 0.01 ? 'CLICK — legs reseated; impact not simulated' : (d.clear ? 'head clear of hole' : 'squeezing')), d.falseClick ? 'warn' : 'ok'],
      ['Withdrawal', d.pull > 0 ? d.pull.toFixed(2) + ' mm past the board' : (d.clear ? 'clear — ready to pull' : 'blocked — shoulders still over the hole'), 'ok'],
      ['Load / land', '−Z on the board · square shoulder on the underside', 'ok']
    ],
    works: { touch: [['arrowhead', 'board'], ['spacer flange', 'board']], moves: ['arrowhead', 'split legs', 'spacer flange'], stays: ['board'] },
    parts: [
      { n: 1, name: 'Spacer flange halves', tok: '--p3' },
      { n: 2, name: 'Split legs — actuator', tok: '--p4' },
      { n: 3, name: 'Arrowhead shoulders — catch', tok: '--p5' },
      { n: 4, name: 'Board — keeper hole', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, -3, 3], span: 62, theta: -0.3, phi: 1.12 }
  });
})();
