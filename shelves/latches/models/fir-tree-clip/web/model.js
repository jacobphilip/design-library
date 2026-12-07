// L2-13 — fir-tree; Toyota / GM interior trim clip. Coupon, not a teardown.
// Load −Z on the panel: each rib's β (upper) face bears on the panel back.
// Choice: stroke is extraction so s=1 is released with clearance; insertion is
// decreasing s. The prompt's "push in" is that reverse — same zipper of ribs.
// Ribs fold by shrinking outer radius to pass the hole; a real rib bends as a
// cone, and the radius here is the chord.
// L5 zipper: overlapAt = clickAt ≈ .55 at defaults (tip-most rib pops behind).
// Defaults: 6 ribs, hole Ø14, clr .20 (round floor .05), ribH 2.4, pitch 3.8.
// Choice: +Y panel half omitted so every rib is visible behind the hole at s=0.
// Mould: profile split, side action N, or 360° tree stripped (Mr). PL through profile.
// Print standing on the flange; watch rib-underside overhang. Force unknown.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, n: 6, hole: 7, stemR: 3.8, r0: 9.2, dr: 0.9,
    ribH: 2.4, pitch: 3.8, neck: 2.4, tip: 3.2, headR: 12, headT: 2.4,
    pth: 3.6, pw: 40, pd: 36, travel: 32 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(0.05, p.clr), lift = p.s * p.travel, zF = p.pth + c;
    const stemLen = p.neck + (p.n - 1) * p.pitch + p.ribH + p.tip;
    const zTip = zF - stemLen;
    const zTopLast = zF - p.neck - (p.n - 1) * p.pitch;
    const overlapAt = clamp(-zTopLast / p.travel), clickAt = overlapAt;
    let nBehind = 0, passing = -1;
    for (let i = 0; i < p.n; i++) {
      const zTop = zF - p.neck - i * p.pitch + lift, zBot = zTop - p.ribH;
      const folded = zTop > 0 && zBot < p.pth;
      if (!folded && zTop <= 0) nBehind++;
      if (folded) passing = i;
    }
    return { c, lift, zF, stemLen, zTip, overlapAt, clickAt, nBehind, passing,
      falseClick: clickAt > overlapAt, capture: p.r0 - p.hole,
      tipClear: zTip + lift - p.pth,
      fit: p.hole > p.stemR + c && p.r0 > p.hole + 2,
      hold: nBehind > 0 };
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
  function ribZ(p, d, i) {
    const zTop = d.zF - p.neck - i * p.pitch;
    return { zTop, zBot: zTop - p.ribH, r: p.r0 + (p.n - 1 - i) * p.dr };
  }
  function folded(d, zTop, zBot) {
    return zTop + d.lift > 0 && zBot + d.lift < d.zF - d.c;
  }
  function pieces(p, d) {
    const path = [[0, 30, 0], [0, 0, 26]];
    const clip = { at: [0, 0, d.lift], jump: true, explode: path };
    const ribs = [];
    for (let i = 0; i < p.n; i++) {
      const u = ribZ(p, d, i), ro = folded(d, u.zTop, u.zBot) ? p.hole - d.c : u.r;
      const ri = p.stemR + 0.08;
      ribs.push(A.lathe([[ri, u.zBot], [ro, u.zBot + p.ribH * 0.62],
        [ro, u.zTop], [ri, u.zTop], [ri, u.zBot]], 40));
    }
    return [
      { part: 1, tag: 'clip stem and tip', geos: [
        A.cyl(0.8, p.stemR, p.tip, 0, 0, d.zTip),
        A.cyl(p.stemR, p.stemR, d.stemLen - p.tip, 0, 0, d.zTip + p.tip)
      ], ...clip },
      { part: 2, tag: 'push flange / actuator', geos: [
        A.cyl(p.headR, p.headR, p.headT, 0, 0, d.zF)
      ], ...clip },
      { part: 3, tag: 'fir-tree rib teeth / catch', geos: ribs, ...clip },
      { part: 4, tag: 'panel / keeper hole', geos: [
        A.extrude(A.poly(boardPts(p, d)), p.pth, 0)
      ], at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 160 + x * k, Z = z => 168 - (z + d.lift) * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const rect = (x, z, w, h, tok) => poly([[x, z], [x + w, z], [x + w, z + h], [x, z + h]], tok);
    let bits = rect(-p.pw / 2, -d.lift, p.pw, p.pth, '--p6');
    bits += rect(-p.hole, -d.lift, 2 * p.hole, p.pth, '--stage');
    bits += rect(-p.stemR, d.zTip, 2 * p.stemR, d.stemLen, '--p3');
    bits += rect(-p.headR, d.zF, 2 * p.headR, p.headT, '--p4');
    for (let i = 0; i < p.n; i++) {
      const u = ribZ(p, d, i), ro = folded(d, u.zTop, u.zBot) ? p.hole - d.c : u.r;
      bits += poly([[p.stemR, u.zBot], [ro, u.zBot + p.ribH * 0.62], [ro, u.zTop], [p.stemR, u.zTop]], '--p5');
      bits += poly([[-p.stemR, u.zBot], [-ro, u.zBot + p.ribH * 0.62], [-ro, u.zTop], [-p.stemR, u.zTop]], '--p5');
    }
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${bits}<path d="M${X(0)} ${Z(d.zTip) + 8} v12 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · load −Z on panel · β face on the back</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${d.hold ? 'HOLDING' : 'RELEASED'} · ${d.nBehind}/${p.n} ribs behind · +Y panel omitted</text>`;
  }
  Atlas.run({
    title: 'Fir-tree clip', eyebrow: 'design-library / latches / fir-tree-clip',
    blurb: 'A stem carrying six annular ribs of increasing diameter is pushed through a panel hole. Each rib folds to pass and springs out behind, so a panel of any thickness in range is gripped.',
    meta: [['Row', 'L2-13'], ['Exemplar', 'Toyota / GM interior trim clip'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> Panel pull-off (−Z). Each rib\'s upper (β) face bears on the panel back. Larger ribs sit nearer the flange; a thin panel is caught high, a thick panel by a lower, smaller rib. That ladder is the point.',
      '<b>Stroke.</b> s=0 is seated and holding. Stroke extracts the clip so successive ribs fold, pass the hole, and pop out the front. Insertion is decreasing Stroke — the same zipper run backwards. Ribs shrink in radius to pass; a real rib bends as a cone.',
      '<b>Click.</b> A zipper of rib pops, not a user-facing click you are asked to keep. overlapAt is when the tip-most rib loses the back face; clickAt is that pop. Extraction often ruins the tree; releasability was never the job.',
      '<b>Mould.</b> Profile split, side action N, or a 360° tree stripped (Mr). Commodity auto clips are 2-plate on the profile. Parting follows the side profile, off the β lands.',
      '<b>Print.</b> Stand the clip on the flange. Watch overhang on each rib underside and elephant foot on the β faces. A printed tree is a geometry coupon; PA66 in a steel hole is a different part. Force unmeasured.',
      '<b>Colour.</b> Stem --p3 Overture red PETG; flange --p4 Overture white PETG; ribs --p5 Overture green PETG; panel --p6 Anycubic clear PETG. Stem, flange and ribs are one moulding; Explode jumps them together through the section.'
    ],
    public: {
      title: 'Fir-tree clip', eyebrow: 'Moraine Works / latches / fir-tree clip',
      blurb: 'Six annular ribs of increasing diameter fold through a hole and spring out behind it. Different ribs catch different panel thicknesses.',
      meta: [['Catch', 'fir-tree annular ribs'], ['Release', 'pull, or destroy it'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A one-way panel or harness clip. Ribs of increasing diameter sit along the stem so a range of panel thicknesses is gripped without a second part.',
        '<b>How it holds.</b> Each rib is a cone with a shallow lead-in and a steeper back face. The back face bears on the panel. Stroke extracts the clip; watch each rib fold, pass the hole, and pop. Insertion is the reverse.',
        '<b>The ladder.</b> The near-flange ribs are the largest. A thin panel is caught by those; a thick panel is caught further down by a smaller rib that has already emerged. The +Y half of the panel is omitted so every rib is visible.',
        '<b>Making it.</b> A production tree is a profile split or a stripped 360° tool. Print a coupon standing on the flange and watch the rib undersides. This is a poor family for a cyclic button: extraction is often destruction.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — extract', min: 0, max: 1, step: 0.01, note: 'Pulls the clip out. Watch each rib fold through the hole. Decrease Stroke to insert.', affects: 'all' },
      { key: 'pth', label: 'Panel thickness', min: 1.6, max: 14, step: 0.2, unit: ' mm', note: 'Which rib catches: thin panels grip high, thick panels grip lower down the tree.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Round-in-round floor 0.05. Sets the folded rib fit in the hole.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.fit ? 'ok' : 'warn'],
      ['Ribs behind the panel', d.nBehind + '/' + p.n + (d.passing >= 0 ? ' · rib ' + (d.passing + 1) + ' passing' : ''), d.hold ? 'ok' : 'warn'],
      ['Click vs overlap', 'zipper: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Zipper', d.falseClick ? 'FALSE CLICK' : (Math.abs(p.s - d.clickAt) < 0.012 ? 'CLICK — tip rib popping the back' : (d.hold ? 'holding' : 'released')), d.falseClick ? 'warn' : 'ok'],
      ['Smallest rib capture', d.capture.toFixed(2) + ' mm past the hole', d.capture < 2 ? 'warn' : 'ok'],
      ['Tip past panel', d.tipClear.toFixed(2) + ' mm (positive = clear)', p.s === 1 && d.tipClear <= 0 ? 'warn' : 'ok'],
      ['Load / land', '−Z on the panel · each rib β face', 'ok']
    ],
    works: { touch: [['fir-tree', 'panel'], ['push flange', 'panel']], moves: ['clip stem', 'push flange', 'fir-tree'], stays: ['panel'] },
    parts: [
      { n: 1, name: 'Stem and tip', tok: '--p3' },
      { n: 2, name: 'Push flange — actuator', tok: '--p4' },
      { n: 3, name: 'Annular ribs — catch', tok: '--p5' },
      { n: 4, name: 'Panel — keeper hole', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, -4, 4], span: 72, theta: -0.35, phi: 1.15 }
  });
})();
