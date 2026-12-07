// L4-17 — one-piece PP bag clip, the moulded chip clip; catalogue exemplar, unmeasured coupon.
// Load +Z peels the upper jaw; the hook nose's upward shoulder meets the catch boss underside.
// Choice: two solid bars with grip lips only at the tip, an empty wedge mouth behind them and
// a thin web closing the back; the hook wraps the tip outside, the boss sits on the end face.
// Teaching pose: `rest` tilts the closed upper jaw 5° so the mouth reads; 0 = flat on nothing.
// Hook tip rotates about its root; a real beam curves and this angle is its chord.
// Web = two equal rigid chords in a rhombus about a virtual pivot behind the mouth; the knee
// crosses the root-to-end line at theta = aC. That is the oil-can click, drawn not solved.
// Defaults: clr .20; nose clears the boss at overlapAt ≈ .12; web through centre at clickAt ≈ .73.
// Closing reverses those: the click precedes capture, so the sound is not closure; readout warns.
// One moulding: colours label regions; Explode separates regions to name them, not to assemble.
// Tool opens in ±Z across the width, PL down the side faces; hook, boss and lips draw straight,
// no side action. PP flow along the web. Print a coupon on a side face; PETG will not hinge.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: .2, rest: 5, L: 52, W: 16, t: 3.2, lipH: 2, lipLen: 5, web: .8,
    aC: 25, a1: 46, hookW: 8, ht: 2, catchLen: 3, catchH: 2.2, ramp: 1,
    phiMax: 45, peelEnd: .38, liftStart: .4, lift: 16, out: 10 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const rot = ([x, z], a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  // An XZ profile extruded across Y from y0, width w — same frame as rot(): x forward, z up.
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  // The upper jaw in its own frame: the lower jaw mirrored, plate z 0..t, lip hanging at the tip.
  const upperProfile = p => ({ plate: [[0, 0], [p.L, 0], [p.L, p.t], [0, p.t]],
    lip: [[p.L - p.lipLen, 0], [p.L, 0], [p.L, -p.lipH], [p.L - p.lipLen, -p.lipH]] });
  function derive(p) {
    const c = Math.max(0, p.clr), rest = p.rest * rad;
    const phi = p.phiMax * rad * clamp(p.s / p.peelEnd);
    const theta = p.a1 * rad * clamp((p.s - p.liftStart) / (1 - p.liftStart));
    // Rest pose: the upper lip's front-bottom corner sits 2·clr above the lower lip; jaw tilted back by rest.
    const Tf = [p.L, -p.lipH], Tw = [p.L, p.lipH + 2 * c];
    const restPose = q => add(Tw, rot(sub(q, Tf), -rest));
    const R = [0, 0], E0 = restPose([0, 0]);                              // web root (lower jaw), web end (upper jaw)
    const RE = sub(E0, R), D = Math.hypot(RE[0], RE[1]), half = p.aC * rad / 2;
    const r = D / (2 * Math.cos(half)), n = [-RE[1] / D, RE[0] / D];      // chord length; unit normal pointing back
    const Pv = add(mul(add(R, E0), .5), mul(n, r * Math.sin(half)));      // virtual pivot behind the mouth
    const jw = q => add(Pv, rot(sub(restPose(q), Pv), theta));
    const E = jw([0, 0]), knee = sub(add(R, E), Pv);
    const root = restPose([p.L, p.t]);                                     // hook root: upper jaw tip, top corner
    const drop = root[1] + p.catchH + c + p.ht, depth = drop - p.ht, a = p.catchLen + c;
    const hookLocal = [[0, 0], [a + p.ht, 0], [a + p.ht, -drop], [a - p.catchLen, -drop],
      [a - p.catchLen, -drop + p.ht], [a, -drop + p.ht], [a, -p.ht], [0, -p.ht]];
    const hk = q => jw(add([p.L, p.t], rot(q, phi + rest)));                // +rest: the hook stands upright at rest
    // The nose's inner-top corner (c, -depth) swings about the root; free once past the boss's outer face.
    const need = p.catchLen - (root[0] - p.L), rho = Math.hypot(c, depth);
    const clearAngle = need >= rho ? Infinity : Math.asin(need / rho) - Math.atan2(c, depth);
    const stuck = !(clearAngle < p.phiMax * rad);
    const overlapAt = stuck ? 1 : p.peelEnd * Math.max(0, clearAngle) / (p.phiMax * rad);
    const rise = stuck ? Infinity : c * Math.sin(clearAngle) + depth * (1 - Math.cos(clearAngle));
    const clickAt = p.liftStart + (1 - p.liftStart) * p.aC / p.a1;
    return { c, phi, theta, jw, hk, R, E, E0, Pv, knee, r, root, drop, hookLocal, a, stuck,
      overlapAt, clickAt, falseClick: clickAt < overlapAt, closingFalse: clickAt > overlapAt,
      bite: need - c, rise, lipGap: 2 * c, hingeGap: E0[1], pops: p.aC <= 0 };
  }
  function pieces(p, d) {
    const y = -p.W / 2, U = upperProfile(p);
    const upper = g => g.translate(-p.L, 0, p.lipH).rotateY(p.rest * rad).translate(p.L, 0, p.lipH + 2 * d.c)
      .translate(-d.Pv[0], 0, -d.Pv[1]).rotateY(-d.theta).translate(d.Pv[0], 0, d.Pv[1]);
    const lower = [A.cube(p.L, p.W, p.t, 0, y, -p.t), A.cube(p.lipLen, p.W, p.lipH, p.L - p.lipLen, y, 0)];
    const upperG = [xz(U.plate, p.W, y), xz(U.lip, p.W, y)].map(upper);
    const hook = [upper(xz(d.hookLocal, p.hookW, -p.hookW / 2).rotateY(-d.phi - p.rest * rad).translate(p.L, 0, p.t))];
    const boss = [xz([[p.L, -p.catchH], [p.L + p.catchLen, -p.catchH + p.ramp], [p.L + p.catchLen, 0], [p.L, 0]], p.W, y)];
    // Each chord is a rigid strip with its thickness on the outer (back) side of the chord line.
    const strip = (from, to) => {
      const v = sub(to, from), ang = Math.atan2(v[1], v[0]), len = Math.hypot(v[0], v[1]);
      return xz([[0, 0], [len, 0], [len, p.web], [0, p.web]], p.W, y).rotateY(-ang).translate(from[0], 0, from[1]);
    };
    const web = [strip(d.R, d.knee), strip(d.knee, d.E)];
    return [
      { part: 1, tag: 'lower jaw and grip lip', geos: lower, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'upper jaw and grip lip', geos: upperG, at: [0, 0, 0], explode: [0, 0, p.lift] },
      { part: 3, tag: 'integral hook', geos: hook, at: [0, 0, 0], explode: [[p.out, 0, 0], [0, 0, p.lift]] },
      { part: 4, tag: 'catch boss', geos: boss, at: [0, 0, 0], explode: [p.out * .8, 0, 0] },
      { part: 5, tag: 'living-hinge web', geos: web, at: [0, 0, 0], explode: [-p.out, 0, p.lift / 2] }];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 40 + x * k, Z = z => 192 - z * k, U = upperProfile(p);
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".5"/>`;
    const strip = (from, to) => { const v = sub(to, from), l = Math.hypot(v[0], v[1]), n = mul([-v[1] / l, v[0] / l], p.web);
      return [from, to, add(to, n), add(from, n)]; };
    const lower = [[0, -p.t], [p.L, -p.t], [p.L, 0], [0, 0]], lip = [[p.L - p.lipLen, 0], [p.L, 0], [p.L, p.lipH], [p.L - p.lipLen, p.lipH]];
    const boss = [[p.L, -p.catchH], [p.L + p.catchLen, -p.catchH + p.ramp], [p.L + p.catchLen, 0], [p.L, 0]];
    const tip = d.jw([p.L, p.t]), ax = X(tip[0]) - 14, az = Z(tip[1]) - 6;
    svg.setAttribute('viewBox', '0 0 300 230');
    svg.innerHTML = `${poly(lower, '--p3')}${poly(lip, '--p3')}${poly(boss, '--p6')}
      ${poly(U.plate.map(d.jw), '--p4')}${poly(U.lip.map(d.jw), '--p4')}
      ${poly(d.hookLocal.map(d.hk), '--p5')}
      ${poly(strip(d.R, d.knee), '--p1')}${poly(strip(d.knee, d.E), '--p1')}
      <path d="M${ax} ${az} v-16 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="15" font-size="10" fill="var(--ink)">SIDE PROFILE · peel load +Z ↑ · web at left, hook at right</text>
      <text x="8" y="216" font-size="9" fill="var(--ink)">${p.s < d.overlapAt ? 'HOOK CAPTURED' : 'HOOK CLEAR'} · ${p.s < d.clickAt ? 'web bowed into the mouth, before the snap' : 'web bowed out, past the snap'}</text>
      <text x="8" y="227" font-size="9" fill="var(--ink)">One moulding. Lips meet at the tip; the mouth opens back to the web.</text>`;
  }
  Atlas.run({
    title: 'One-piece over-centre bag clip',
    eyebrow: 'design-library / latches / bag-clip-living-hinge',
    blurb: 'Two jaws with grip lips at the tip, joined at the back by a thin web that snaps through centre. A hook on the upper jaw wraps the tip and catches under a boss on the lower.',
    meta: [['Row', 'L4-17'], ['Exemplar', 'moulded PP chip clip'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> A bag sits between the grip lips at the tip; the empty mouth behind them takes a rolled bag top. Peel on the upper jaw (+Z) is carried by the hook nose\'s upward shoulder bearing on the underside of the catch boss on the lower jaw\'s end face, and the boss carries it into the lower jaw.',
      '<b>Stroke.</b> 0 to 0.38 flexes the hook outward about its root until the nose is past the boss, riding under the lead-in ramp; 0.4 to 1 swings the upper jaw open. The web is two rigid chords in a rhombus about a virtual pivot; they pass through straight at the dead-centre angle, which is the oil-can click. No spring rate is implied.',
      '<b>Teaching pose.</b> The closed clip is drawn with the upper jaw tilted back by <i>rest</i> so the mouth and the web can be seen; set it to 0 for the clip as moulded, closed flat on nothing. Explode pulls the coloured regions apart so you can name them — they are one moulding and never come apart.',
      '<b>Tool and print.</b> Moulded PP, tool opening across the width with the parting line down the side faces; hook, boss and lips all draw straight, so no side action. The bars are shown solid; a production part is cored from the outside to a uniform wall. For a static FDM coupon lay a side face on the bed; the web prints but is not a hinge in PETG.',
      '<b>Colour.</b> Lower jaw --p3 Overture red PETG; upper jaw --p4 Overture white PETG; hook --p5 Overture green PETG; catch boss --p6 Overture black PETG; web --p1 Anycubic grey PETG. A real coupon is one material; the colours are labels.',
      '<b>Click.</b> The snap is in the hinge, not at the hook. On release it comes after the nose has cleared. Closing in reverse, the web snaps before the nose has recaptured, so the sound does not prove the bag is latched.'
    ],
    public: {
      title: 'One-piece bag clip', eyebrow: 'Moraine Works / latches / bag clip living hinge',
      blurb: 'Two jaws joined by a thin web that snaps through centre. A hook on the upper jaw wraps the tip and catches under a boss on the lower.',
      meta: [['Mechanism', 'over-centre living hinge'], ['Parts', 'one moulding'], ['Force', 'unmeasured']],
      how: [
        '<b>Use.</b> The grip lips at the tip close on the bag; the mouth behind them takes a rolled bag top. The hook on the upper jaw wraps round the tip and its shoulder catches under a boss on the lower jaw.',
        '<b>Release.</b> Stroke first flexes the hook outward past the boss, then swings the upper jaw open. The web is drawn as two chords passing through straight at the dead-centre angle — the oil-can snap of a living hinge.',
        '<b>Teaching pose.</b> The closed clip is tilted open a few degrees so the mouth and hinge read; at zero it closes flat on nothing. Explode separates the coloured regions for naming only; it is one moulding.',
        '<b>Making.</b> A moulded living hinge needs a hinge-capable resin and flow along the web. A printed coupon on its side face checks the shape; the printed web is not a working hinge.',
        '<b>Sound.</b> The click is in the hinge. Opening, it follows release; closing, it comes before the hook has caught, so it does not confirm closure. Force and fatigue life are unmeasured.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Flex the hook outward, then lift the jaw through the web snap.', affects: 'all' },
      { key: 'rest', label: 'Mouth at rest', min: 0, max: 10, step: 1, unit: '°', note: 'Teaching tilt of the closed upper jaw. 0 is the clip as moulded, flat on nothing.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Nose-to-boss and lip-to-lip clearance; twice this is the closed bag allowance.', affects: 'all' },
      { key: 'aC', label: 'Dead-centre angle', min: 0, max: 36, step: 1, unit: '°', note: 'How far past straight the web sits when closed. Zero has no closed over-centre reserve.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 230',
    readouts: (p, d) => [
      ['Hook', d.stuck ? 'NEVER CLEARS the boss' : p.s < d.overlapAt ? 'captured under the boss' : 'clear of the boss', d.stuck ? 'warn' : 'ok'],
      ['Release click / overlap', `click ${d.clickAt.toFixed(2)} · nose clears ${d.overlapAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Oil-can snap', d.falseClick ? 'FALSE CLICK — hook still captured' : Math.abs(p.s - d.clickAt) < .025 ? 'CLICK — web through centre' : p.s < d.clickAt ? 'before snap, web bowed into the mouth' : 'after snap, web bowed out', d.falseClick ? 'warn' : 'ok'],
      ['Closing in reverse', d.closingFalse ? 'FALSE CLICK — snaps before the hook recaptures' : 'capture precedes click', d.closingFalse ? 'warn' : 'ok'],
      ['Closed reserve', d.pops ? 'AT CENTRE — unstable' : p.aC + '° past centre', d.pops ? 'warn' : 'ok'],
      ['Nose under boss', d.bite.toFixed(2) + ' mm', d.bite <= 0 ? 'warn' : 'ok'],
      ['Nose swing vs lead-in', d.stuck ? 'n/a' : `rises ${d.rise.toFixed(2)} mm under a ${p.ramp} mm ramp`, d.rise > p.ramp + d.c ? 'warn' : 'ok'],
      ['Bag allowance at lips', d.lipGap.toFixed(2) + ' mm', 'ok'],
      ['Mouth behind the lips', `${(2 * p.lipH + d.lipGap).toFixed(1)} mm at the tip → ${d.hingeGap.toFixed(1)} mm at the web`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    partsTitle: 'Integral regions — one moulding',
    works: { touch: [['integral hook', 'catch boss']], moves: ['upper jaw', 'integral hook', 'living-hinge'], stays: ['lower jaw', 'catch boss'] },
    parts: [
      { n: 1, name: 'Lower jaw and grip lip', tok: '--p3' },
      { n: 2, name: 'Upper jaw and grip lip', tok: '--p4' },
      { n: 3, name: 'Integral hook, wraps the tip', tok: '--p5' },
      { n: 4, name: 'Catch boss on the lower jaw end face', tok: '--p6' },
      { n: 5, name: 'Living-hinge web, two chords', tok: '--p1' }
    ].map(x => ({ ...x, qty: 1, status: 'design', dims: 'integral region · mm' })),
    view: { center: [26, 0, 5], span: 74, theta: -1.9, phi: 1.25 }
  });
})();
