// L4-01 — ITW Nexus / Duraflex side-release buckle: two U-arm prongs snap into side windows.
// Load: male strap pulls −X; square shoulder rear faces bear on the windows' +X-facing lands.
// Choice: two actual mouldings; roof inspection cutaways expose BOTH arms, keeping window rims.
// Female cavity, paired side windows and strap slots are real voids; no dark substitute solids.
// The tips rotate about their roots; a real U-arm curves, and the tip angle here is the chord.
// Stroke squeezes both arms (0–0.65), then pulls −X only if both shoulders have cleared.
// L5-14 click is outward rebound on RETURN: overlapAt≈0.44, clickAt=0 (decreasing s).
// Defaults: clr=0.20 mm, shoulder overlap=4.00 mm; full squeeze clears by about 2.06 mm.
// Mw: no side action; PL through prong profile, window shutoffs, jog off bearing lands (L7-02/03).
// Roof cutaways are explanatory, not a claim about the exemplar's tooling; force remains unknown.
// Scope choice: only model.js may change, so the requested separate review is delivered in the reply.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, armL: 24, armT: 2.4, H: 8, uOut: 7, yRoot: 14,
    outerL: 16, shL: 8, shOut: 4.2, nose: 4, tipLand: 2, wall: 2.6, angle: 22,
    travel: 38, prongW: 3.5, prongExtra: 6, base: 12, mouth: 8, lipInset: 1,
    releaseMargin: 0.6, holdMin: 0.3, squeezeEnd: 0.65 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function profiles(p) {
    const L = p.armL, T = p.armT, U = p.uOut, x = L - p.tipLand - p.shL;
    return {
      arm: [[-T, 0], [L, 0], [L, U], [L - p.outerL, U], [L - p.outerL, U - T],
        [L - T, U - T], [L - T, T], [-T, T]],
      hook: [[x, U], [x + p.shL, U], [x + p.shL - p.nose, U + p.shOut], [x, U + p.shOut]]
    };
  }
  function derive(p) {
    const c = Math.max(0, p.clr), a = p.angle * Math.PI / 180;
    const shX = p.armL - p.tipLand - p.shL, yInner = p.yRoot + p.uOut + c;
    const theta = a * clamp(p.s / p.squeezeEnd), b = p.uOut + p.shOut;
    // The rear OUTER corner clears last, not the leading tip of the shoulder.
    const overlap = t => p.yRoot + b * Math.cos(t) - shX * Math.sin(t) - yInner;
    const threshold = amount => Math.acos(Math.max(-1, Math.min(1,
      (p.uOut + c + amount) / Math.hypot(shX, b)))) - Math.atan2(shX, b);
    const overlapAt = p.squeezeEnd * threshold(0) / a;
    const holdAt = p.squeezeEnd * threshold(p.holdMin) / a, clickAt = 0;
    const margin = -overlap(a), canRelease = margin >= p.releaseMargin;
    const pull = canRelease ? p.travel * clamp((p.s - p.squeezeEnd) / (1 - p.squeezeEnd)) : 0;
    const xWin0 = shX - c, xWin1 = p.armL + p.uOut + c;
    const xEnd = Math.max(xWin1 + p.wall, p.armL + p.prongExtra + c);
    return { c, a, theta, pull, shX, yInner, yOuter: yInner + p.wall, xWin0, xWin1, xEnd,
      overlapAt, holdAt, clickAt, margin, canRelease, remain: overlap(theta),
      falseClick: clickAt >= holdAt, proud: p.shOut - c - p.wall,
      centreGap: p.yRoot - p.armL * Math.sin(a) - p.prongW / 2,
      roofW: p.prongW + 2 * p.wall, baseY: p.yRoot + p.armT };
  }
  function armPoints(pts, p, d, sign) {
    const c = Math.cos(d.theta), s = Math.sin(d.theta);
    return pts.map(([x, y]) => [x * c + y * s, sign * (p.yRoot - x * s + y * c)]);
  }
  function pieces(p, d) {
    const female = [], male = [], zB = -d.c - p.wall, zT = p.H + d.c;
    const add = (list, x, y, z, w, h, t) => list.push(A.cube(w, h, t, x, y, z));
    // Floor, end wall, side posts: the insertion cavity and both side windows remain empty.
    add(female, p.mouth, -d.yOuter, zB, d.xEnd - p.mouth, 2 * d.yOuter, p.wall);
    add(female, d.xEnd, -d.yOuter, zB, p.wall, 2 * d.yOuter, p.H + 2 * d.c + 2 * p.wall);
    for (const sign of [-1, 1]) {
      const y = sign > 0 ? d.yInner : -d.yOuter;
      add(female, p.mouth, y, -d.c, d.xWin0 - p.mouth, p.wall, p.H + 2 * d.c);
      add(female, d.xWin1, y, -d.c, d.xEnd - d.xWin1, p.wall, p.H + 2 * d.c);
      add(female, d.xWin0, y, zT, d.xWin1 - d.xWin0, p.wall, p.wall);
    }
    // Two roof cutaways retain the centre bridge and the complete frames around the side windows.
    add(female, p.mouth, -d.yOuter, zT, d.xWin0 - p.mouth, 2 * d.yOuter, p.wall);
    add(female, d.xWin1, -d.yOuter, zT, d.xEnd - d.xWin1, 2 * d.yOuter, p.wall);
    add(female, d.xWin0, -d.roofW / 2, zT, d.xWin1 - d.xWin0, d.roofW, p.wall);
    // Strap frames at both ends: actual slots, not solid attachment slabs.
    add(male, -p.base, -d.baseY, 0, p.wall, 2 * d.baseY, p.H);
    add(male, -p.wall, -d.baseY, 0, p.wall, 2 * d.baseY, p.H);
    for (const sign of [-1, 1]) {
      const y = sign > 0 ? d.baseY - p.wall : -d.baseY;
      add(male, -p.base + p.wall, y, 0, p.base - 2 * p.wall, p.wall, p.H);
      add(female, d.xEnd + p.wall, y, 0, p.base - p.wall, p.wall, p.H);
    }
    add(female, d.xEnd + p.base, -d.baseY, 0, p.wall, 2 * d.baseY, p.H);
    add(male, 0, -p.prongW / 2, p.lipInset / 2,
      p.armL + p.prongExtra, p.prongW, p.H - p.lipInset);
    const shape = profiles(p);
    for (const sign of [-1, 1]) {
      male.push(A.extrude(A.poly(armPoints(shape.arm, p, d, sign)), p.H, 0));
      male.push(A.extrude(A.poly(armPoints(shape.hook, p, d, sign)), p.H - 2 * p.lipInset, p.lipInset));
    }
    return [
      { part: 1, tag: 'female shell with two window keepers', geos: female, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'male strap frame, guide and paired U-arms', geos: male,
        at: [-d.pull, 0, 0], explode: [[-Math.max(p.travel, p.armL + p.prongExtra + p.uOut + p.shOut), 0, 0], [0, 2 * d.yOuter, 0]], jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.4, X = x => 140 + x * k, Y = y => 94 - y * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const r = (x, y, w, h, tok) => poly(rect(x, y, w, h), tok);
    let out = '';
    for (const sign of [-1, 1]) {
      const y = sign > 0 ? d.yInner : -d.yOuter;
      out += r(p.mouth, y, d.xWin0 - p.mouth, p.wall, '--p3');
      out += r(d.xWin1, y, d.xEnd - d.xWin1, p.wall, '--p3');
      const strapY = sign > 0 ? d.baseY - p.wall : -d.baseY;
      out += r(-p.base + p.wall - d.pull, strapY, p.base - 2 * p.wall, p.wall, '--p4');
      out += r(d.xEnd + p.wall, strapY, p.base - p.wall, p.wall, '--p3');
      for (const pts of Object.values(profiles(p)))
        out += poly(armPoints(pts, p, d, sign).map(([x, y]) => [x - d.pull, y]), '--p4');
    }
    out += r(d.xEnd, -d.yOuter, p.wall, 2 * d.yOuter, '--p3');
    out += r(d.xEnd + p.base, -d.baseY, p.wall, 2 * d.baseY, '--p3');
    out += r(-p.base - d.pull, -d.baseY, p.wall, 2 * d.baseY, '--p4');
    out += r(-p.wall - d.pull, -d.baseY, p.wall, 2 * d.baseY, '--p4');
    out += r(-d.pull, -p.prongW / 2, p.armL + p.prongExtra, p.prongW, '--p4');
    svg.setAttribute('viewBox', '0 0 300 190');
    svg.innerHTML = `${out}<path d="M${X(-p.base - d.pull)} ${Y(0)} h-16 m4,-3 l-4,3 l4,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--muted)">PLAN SECTION · roof omitted · load −X</text>
      <text x="8" y="182" font-size="9" fill="var(--ink)">${d.remain > 0 ? 'HOLDING' : 'CLEAR'} · shoulder overlap ${d.remain.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    eyebrow: 'design-library / latches / side-release-buckle', title: 'Side-release buckle',
    blurb: 'Two U-arms snap through opposite side windows. Roof cutaways expose both arms; squeeze them inward, then pull the male half out.',
    meta: [['Row', 'L4-01'], ['Exemplar', 'ITW Nexus / Duraflex'], ['Force', 'unknown'], ['View', 'roof cutaway']],
    how: [
      '<b>Load.</b> Strap tension pulls the male −X. The square rear faces of both shoulders bear on the mouth-side window lands; the ramps face insertion, +X.',
      '<b>Stroke.</b> Both U-arms rotate inward about their roots as a stand-in for bending. Withdrawal starts only after clearance. The window rims remain; two roof cutaways expose the paired flexures.',
      '<b>Click.</b> On return (decreasing stroke), overlap returns before the shoulders rebound into their seats at s=0. Squeezing has no separate click. Force and spring rate are unknown.',
      '<b>Print.</b> Lay the male broad face on the bed, U profiles in XY; put the female floor on the bed. Watch roof bridges and layer damage at flexure roots. The two halves assemble along X; Explode jumps the captive snap apart.',
      '<b>Colour.</b> Female --p3: Overture red PETG; complete male --p4: Overture white PETG. Arms and keepers are integral features, not extra printed pieces.'
    ],
    public: {
      eyebrow: 'Moraine Works / latches / side-release buckle', title: 'Side-release buckle',
      blurb: 'Squeeze two sprung arms through their side windows to release a strap buckle. Two roof cutaways reveal the mechanism inside.',
      meta: [['Mechanism', 'paired U-arm squeeze'], ['Parts', 'two mouldings'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> A releasable strap connection. Each shoulder catches the mouth-side edge of its window under tension.',
        '<b>Operation.</b> Squeeze both shoulders inward, then withdraw the male half. The centre guide keeps the halves aligned. Ramps guide insertion; square rear faces retain the load.',
        '<b>View.</b> Two roof cutaways reveal both U-arms and the hollow female shell. Root rotation represents bending; there are no mechanical hinges.',
        '<b>Click.</b> The arms rebound outward into their windows on closure, after holding overlap is restored. Release itself has no separate detent.',
        '<b>Making.</b> Print the male broad face and female floor on the bed; inspect bridges and flexure roots. Tooling uses window shutoffs and a profile parting line, kept off the bearing lands.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Explore the buckle' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Squeeze both arms, then withdraw only when clear; reverse to seat.', affects: 'all' },
      { key: 'armL', label: 'Arm length', min: 22, max: 28, step: 1, unit: ' mm', note: 'Moves shoulders, windows and housing end with the U-arm reach.', affects: 'all' },
      { key: 'shOut', label: 'Shoulder projection', min: 2.4, max: 5.5, step: 0.1, unit: ' mm', note: 'Trades retention overlap against the squeeze needed to release.', affects: 'all' },
      { key: 'angle', label: 'Squeeze chord', min: 18, max: 24, step: 1, unit: '°', note: 'Inward root rotation representing arm bending.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.5, step: 0.05, unit: ' mm', note: 'Gap at the arm envelope, window rear edge and shell floor/roof.', affects: 'all' }
    ],
    derive,
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Shoulder overlap', d.remain.toFixed(2) + ' mm · each side', p.s === 0 && d.remain < p.holdMin ? 'warn' : 'ok'],
      ['Full squeeze clearance', d.margin.toFixed(2) + ' mm' + (d.canRelease ? ' · withdrawal enabled' : ' · withdrawal blocked'), d.canRelease ? 'ok' : 'warn'],
      ['Arm / centre guide gap', d.centreGap.toFixed(2) + ' mm at full squeeze', d.centreGap < d.c ? 'warn' : 'ok'],
      ['Click vs overlap', `RETURN s↓: overlap ${d.overlapAt.toFixed(2)}, holds ${d.holdAt.toFixed(2)}, click ${d.clickAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Window snap', d.falseClick ? 'FALSE CLICK' : p.s === 0 ? 'CLICK seat on return · both shoulders engaged' : 'quiet release; click only on return', d.falseClick ? 'warn' : 'ok'],
      ['Thumb access', d.proud.toFixed(2) + ' mm proud of shell', d.proud < p.holdMin ? 'warn' : 'ok']
    ],
    works: { touch: [['female shell', 'male strap']], moves: ['male strap'], stays: ['female shell'] },
    parts: [
      { n: 1, name: 'Female shell and window keepers', tok: '--p3' },
      { n: 2, name: 'Male strap frame, guide and U-arm catches', tok: '--p4' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'coupon mm' })),
    pieces, view: { center: [15, 0, 4], span: 96, theta: -1.1, phi: 0.65 },
    elevation, elevationBox: '0 0 300 190'
  });
})();
