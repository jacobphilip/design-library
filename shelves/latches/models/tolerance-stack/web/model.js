// L7-16 — Tolerance. Exhibit: the shelf control (L2-01 cantilever over a ledge) twice — GOOD at nominal, BAD with every
//   contributor at its adverse limit. INDEX: ±0.08 mm is a machining baseline PLUS a resin term, not a moulded-feature promise.
// Load: the beam is pulled −X; the tooth's vertical retention face stops on the ledge's −X face. Engagement = tooth drop below the ledge top.
// Click: none — a comparison exhibit; clickAt null, "no click — by design".
// The beam is rotated about its root as a chord for the release lift; a real beam curves.
// Three contributors, each ±tol (0.08): tooth length short, ledge edge low, beam seat high → BAD loses 3·tol = 0.24 mm of 0.30.
//   The row's resin term is named but not quoted, so it is NOT in the stack; it comes off the BAD side on top of this.
// ⭐ Engagement, tolerances and lift are DRAWN ×M (10): 0.30 mm reads as 3.0 mm; the readouts give the real numbers.
//   Everything else (beam, blocks) is coupon scale and not magnified.
// Stroke lifts both teeth the same real 0.47 mm: GOOD loses the ledge at overlapAt 0.64, BAD at 0.13. Both fully clear at s=1.
// exhibit: true — two specimens side by side; gaps between specimens are information, not floats.
// Mould: the snap itself is L2-01 (window shutoff, side action N, PL off the retention land). The lesson is that the
//   ±0.08 is per FEATURE per PART and stacks; first-article conditioning, not a datasheet, sets the real engagement.
// Choice 2026-09-24: specimens end to end along X, GOOD left (−X) and BAD right, so the side view shows both engagements in profile.
//   Retention face β = 90° on both — a back angle would hide the stack.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: 0.20, tol: 0.08, ov: 0.30, lift: 0.47, M: 10, xr: 32, t: 2.5, w: 8, gap: 6, base: 8, kb: 6, depth: 8, ex: 16 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(0.05, p.clr), ovD = p.ov * p.M, tolD = p.tol * p.M, liftD = p.lift * p.M;
    const thMax = Math.asin(Math.min(0.9, liftD / p.xr)), th = thMax * clamp(p.s);
    const spec = (k) => {                                        // k = 0 GOOD nominal, 1 BAD every contributor adverse
      const drop = ovD - k * tolD + c, ledge = k * tolD, seat = k * tolD;
      const top = -c - ledge, toothBot = -drop + seat, eng = top - toothBot;
      const rise = p.xr * Math.sin(th), remain = eng - rise;
      return { drop, ledge, seat, top, toothBot, eng, engReal: eng / p.M, rise, remain,
        overlapAt: eng > 0 ? Math.asin(Math.min(1, eng / p.xr)) / thMax : 0 };
    };
    return { c, ovD, tolD, liftD, thMax, th, good: spec(0), bad: spec(1), clickAt: null, overlapAt: spec(0).overlapAt };
  }
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  function pieces(p, d) {
    const out = [], c = d.c, w = p.w, y0 = -w / 2;
    for (const k of [0, 1]) {
      const S = k ? d.bad : d.good, label = k ? 'BAD' : 'GOOD', Ls = p.base + p.xr + c + p.kb,
        ox = k ? p.gap / 2 + p.base : -(Ls + p.gap / 2) + p.base;              // GOOD left, BAD right, end to end
      const rot = g => g.rotateY(-d.th).translate(0, 0, S.seat);
      const tl = Math.max(1.5, S.drop * 1.2), xk = p.xr + c;
      const beam = [A.cube(p.base, w, p.depth + 4, -p.base, y0, -p.depth),                      // door / base block, fixed
        rot(A.cube(p.xr, w, p.t, 0, y0, 0))];                                                    // cantilever from the root
      const tooth = [rot(xz([[p.xr - tl, 0], [p.xr, 0], [p.xr, -S.drop]], w, y0))];
      const keeper = [A.cube(p.kb, w, S.top + p.depth, xk, y0, -p.depth),                       // ledge block; top = ledge edge
        A.cube(xk + p.kb - c, w, 3, c, y0, -p.depth)];                                           // floor under the beam
      const removal = [[0, 0, 0.5 * p.ex], [-p.ex, 0, 0]];
      out.push({ part: 1, tag: label + ' base and cantilever beam', geos: beam, at: [ox, 0, 0], explode: removal, jump: true });
      out.push({ part: 2, tag: label + ' tooth', geos: tooth, at: [ox, 0, 0], explode: removal, jump: true });
      out.push({ part: 3, tag: label + ' keeper ledge', geos: keeper, at: [ox, 0, 0], explode: [0, 0, 0] });
    }
    return out;
  }
  const parts = [
    { n: 1, name: 'Base and cantilever beam (one moulding with the tooth)', tok: '--p4', qty: 2 },
    { n: 2, name: 'Tooth — retention face β = 90°, lead ramp', tok: '--p5', qty: 2 },
    { n: 3, name: 'Keeper with ledge — top edge is the engagement datum', tok: '--p6', qty: 2 }
  ].map(x => ({ ...x, status: 'design', dims: 'coupon mm; engagement drawn ×10' }));
  const readouts = (p, d) => {
    const g = d.good, b = d.bad, r = x => (x / p.M).toFixed(2);
    const state = S => S.eng <= 0 ? 'NO ENGAGEMENT' : S.remain > 0 ? 'holding, ' + r(S.remain) + ' mm left' : 'RELEASED, clear by ' + r(-S.remain) + ' mm';
    return [
      ['GOOD — nominal', 'engagement ' + r(g.eng) + ' mm real (drawn ' + g.eng.toFixed(1) + ') · ' + state(g), 'ok'],
      ['BAD — adverse stack', 'engagement ' + r(b.eng) + ' mm real (drawn ' + b.eng.toFixed(1) + ') · ' + state(b), b.eng <= 0 ? 'warn' : 'ok'],
      ['The stack', 'tooth −' + p.tol.toFixed(2) + ', ledge −' + p.tol.toFixed(2) + ', seat −' + p.tol.toFixed(2) + ' → −' + (3 * p.tol).toFixed(2) + ' mm of ' + p.ov.toFixed(2), 'ok'],
      ['Resin term', 'named by the row, not quoted — not in the stack; it comes off BAD on top of this', 'ok'],
      ['Lift', r(g.rise) + ' mm of ' + p.lift.toFixed(2) + ' mm real at the tooth (drawn ×' + p.M + ')', 'ok'],
      ['Click vs overlap', 'no click — by design; clickAt null; overlapAt GOOD ' + g.overlapAt.toFixed(2) + ' / BAD ' + b.overlapAt.toFixed(2), 'ok']
    ];
  };
  function elevation(svg, p, d) {
    const faces = [], project = ([x, y, z]) => [x - 0.3 * y, -z - 0.3 * y];
    for (const pc of pieces(p, d)) for (const g of pc.geos) {
      const a = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : a.count;
      for (let i = 0; i < n; i += 3) {
        const v = []; for (let j = 0; j < 3; j++) { const k = ix ? ix.getX(i + j) : i + j; v.push([a.getX(k) + pc.at[0], a.getY(k) + pc.at[1], a.getZ(k) + pc.at[2]]); }
        faces.push({ v: v.map(project), depth: v.reduce((t, q) => t + q[1], 0), tok: parts.find(q => q.n === pc.part).tok });
      }
    }
    const all = faces.flatMap(f => f.v), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, k = Math.min(650 / w, 250 / h);
    svg.innerHTML = faces.sort((a, b) => b.depth - a.depth).map(f => '<polygon points="' + f.v.map(q => (25 + (q[0] - x) * k) + ',' + (30 + (q[1] - y) * k)).join(' ') + '" fill="var(' + f.tok + ')" stroke="var(--ink)" stroke-width=".15"/>').join('') +
      '<text x="25" y="18" font-size="11" font-family="var(--f-mono)" fill="var(--muted)">side, from −Y · GOOD left, BAD right · ' + readouts(p, d)[0][1] + ' · ' + readouts(p, d)[1][1] + '</text>';
  }
  Atlas.run({
    eyebrow: 'design-library / latches / tolerance-stack',
    title: 'Tolerance',
    blurb: 'The same cantilever-over-ledge snap twice. Left is nominal. Right has its tooth short, its ledge low and its beam seated high, each by 0.08 mm. Engagement is drawn ten times life size; the readouts are real.',
    meta: [['Row', 'L7-16'], ['Exhibit', 'GOOD left · BAD right'], ['Per feature', '±0.08 mm + resin term'], ['Drawn', 'engagement ×10'], ['Force', 'unknown']],
    how: [
      '<b>The claim the row corrects.</b> ±0.08 mm is a machining baseline for the tool plus a resin term. It is not a promise about a moulded feature, and it is per feature, per part — so it stacks. Nobody quotes ±0.05 mm before conditioned first articles.',
      '<b>What is stacked.</b> Three features set the engagement of a snap: how far the tooth drops, where the ledge edge sits, and where the beam is seated. GOOD has all three at nominal: 0.30 mm of engagement. BAD has each at its adverse limit: 0.30 − 3 × 0.08 = 0.06 mm. The resin term the row names is not quoted, so it is left out; it would come off BAD on top.',
      '<b>Drawn ×10.</b> A 0.30 mm engagement is a hairline at coupon scale, so the tooth drop, the ledge offset, the seat offset and the release lift are all drawn ten times life size. Beam, blocks and clearances are not. Every readout is in real millimetres.',
      '<b>Stroke.</b> Lifts both beams the same real 0.47 mm at the tooth, rotated about the root as a chord (a real beam curves). GOOD keeps the ledge until 64 % of the stroke; BAD has lost it by 13 %. At s=1 both are clear. There is no click; this is a comparison, and the control on this shelf is L2-01.',
      '<b>What to do about it.</b> Design the engagement so the adverse stack still holds — here 0.30 is not enough for three contributors at 0.08 — and set the number from a conditioned first article, not from the tolerance table. The Tol slider shows how fast the margin goes.',
      '<b>Making it.</b> The snap is L2-01: beam and tooth one moulding, keeper the other, window shutoff, no side action, parting line off the retention land. Base and beam --p4, tooth --p5, keeper --p6.'
    ],
    public: {
      title: 'Tolerance', eyebrow: 'Moraine Works / latches / tolerance',
      blurb: 'The same snap twice: at nominal, and with three features each off by 0.08 mm the wrong way. Engagement is drawn ten times life size.',
      meta: [['Row', 'L7-16'], ['Exhibit', 'GOOD left · BAD right'], ['Drawn', 'engagement ×10']],
      how: [
        '<b>The lesson.</b> A quoted ±0.08 mm is per feature and stacks. Three features set how deep a snap tooth engages; three adverse limits turn 0.30 mm of hold into 0.06 mm.',
        '<b>Stroke.</b> Lifts both teeth by the same amount. The nominal one holds most of the way; the adverse one lets go almost at once.',
        '<b>Drawn ×10.</b> The engagement region is magnified so it can be seen; the numbers on the readouts are real.',
        '<b>What to do.</b> Size the engagement for the adverse stack, then confirm it on a conditioned first article. A tolerance table is not a measurement.',
        '<b>Making it.</b> Beam and tooth are one moulding, the keeper the other. No side action.'
      ]
    },
    exhibit: true, params: P, derive, readouts, parts, pieces,
    controls: [
      { key: 's', label: 'STROKE — lift both beams', min: 0, max: 1, step: 0.01, affects: 'all', note: 'Same 0.47 mm real lift on both. GOOD releases at 0.64, BAD at 0.13.' },
      { key: 'tol', label: 'TOL — per-feature limit, mm', min: 0, max: 0.12, step: 0.01, affects: 'BAD', note: 'Three contributors each at this limit. Above 0.10 the adverse snap never engages.' }
    ],
    works: { touch: [['GOOD tooth', 'GOOD keeper'], ['BAD tooth', 'BAD keeper']],
      moves: ['GOOD base and cantilever', 'GOOD tooth', 'BAD base and cantilever', 'BAD tooth'], stays: ['GOOD keeper', 'BAD keeper'] },
    view: { center: [0, 0, -2], span: 100, theta: -Math.PI / 2 + 0.2, phi: 1.4 },
    elevation, elevationBox: '0 0 700 300'
  });
})();
