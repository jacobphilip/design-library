// L1-22 — twin-hook spreader; toolbox-lid coupon, not a teardown.
// TWO hook flexures rise from the BASE floor, up through paired windows in the LID, and hook INWARD over the lid's
// centre land: load +Z on the lid is each tooth's underside bearing on its land. ONE button on a housing over the lid
// carries a point-down WEDGE that hangs between the two teeth with its faces ON both tooth tips at rest.
// Press: the wedge descends through a port between the two lands and its widening faces push both teeth outward
// about their roots, together. Each hook's angle is SOLVED FROM WEDGE CONTACT every frame — nothing is set by s.
// s=0–flex presses; a hook releases when its tooth's bottom inner corner clears the land edge (both strokes read
// out); after both, the lid, housing and button lift. Hooks are drawn held at full spread through the lift.
// Bias lengthens one tooth and shortens the other: the long one is preloaded by the wedge and releases early, the
// short one late — UNEQUAL RELEASE, the jam. Click: paired hook rebound on return at s=0 (INDEX L1-22).
// Section: the −Y walls of the base and the housing are omitted; the camera sits at −Y and looks in.
// Defaults: land ±10, overhang 4, tooth 6 tall with a 1.2 lead-in, wedge 37° half-angle, 6.5 mm travel. clr .20/face.
// Force unknown. Mould: Mw paired lid windows and the wedge port as through-shutoffs; hooks in the base's own PL; side action N.
(function () {
  const A = Atlas, PUB = A.public, rad = Math.PI / 180, clamp = x => Math.max(0, Math.min(1, x));
  const P = { s: 0, clr: 0.20, bias: 0, W: 60, D: 16, Hb: 12, wall: 2.4, lidT: 2.4, xw: 10, ov: 4, armT: 3.2, hkY: 8,
    hkT: 6, ch: 1.2, wedge: 37, wBot: 4, wY: 6, travel: 6.5, flex: 0.7, stemW: 4.8, btnW: 14, btnT: 3.2, liftMax: 5, ex: 22 };
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const alongY = (pts, y0, y1) => A.extrude(A.poly(pts), y1 - y0).rotateX(Math.PI / 2).translate(0, y1, 0);   // (x,z) profile, run y0→y1
  const rot = (x, z, cx, cz, a) => [cx + (x - cx) * Math.cos(a) + (z - cz) * Math.sin(a),                   // clockwise in XZ: the right hook opening outward
    cz - (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  const solve = (f, hi) => { let lo = 0; if (f(0) >= 0) return 0; if (f(hi) < 0) return Infinity;           // f rises through zero on [0,hi]
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  const hookAngle = (d, xt, press) =>                       // the tooth's contact corner (xt, ztc) rides the wedge face: the angle this press forces
    solve(th => { const [x, z] = rot(xt, d.ztc, d.xr, d.zr, th); return x - (d.wBot2 + (z - d.z0 + press) * d.k); }, 60 * rad);
  function derive(p) {
    const c = Math.max(0.05, p.clr), k = Math.tan(p.wedge * rad), wBot2 = p.wBot / 2, lidTop = p.Hb + p.lidT, zr = p.wall;
    const ztb = lidTop + c, ztt = ztb + p.hkT, ztc = ztt - p.ch, xa = p.xw + c, xr = xa + p.armT, xt0 = p.xw - p.ov;
    const rL = Math.max(1.5, p.ov + p.bias), rR = Math.max(1.5, p.ov - p.bias), xtL = p.xw - rL, xtR = p.xw - rR;
    const z0 = ztc - (xt0 - wBot2) / k;                     // wedge tip at rest: its faces pass through both nominal tooth corners — contact, not clearance
    const d = { c, k, wBot2, lidTop, zr, ztb, ztt, ztc, xa, xr, xt0, xtL, xtR, z0, rL, rR };
    const press = p.travel * clamp(p.s / p.flex), thFull = hookAngle(d, xt0, p.travel);
    const relPress = xt => {                                // press at which this tooth's bottom inner corner clears the land edge
      const th = solve(a => rot(xt, ztb, xr, zr, a)[0] - (p.xw + c), 60 * rad);
      if (th === Infinity) return Infinity;
      const [x, z] = rot(xt, ztc, xr, zr, th); return (x - wBot2) / k - (z - z0);
    };
    const pL = relPress(xtL), pR = relPress(xtR), oL = pL / p.travel * p.flex, oR = pR / p.travel * p.flex;
    const never = pL > p.travel || pR > p.travel, falseClick = pL <= 0 || pR <= 0;
    const unequal = !never && Math.abs(oL - oR) > 0.04, last = Math.max(oL, oR);
    const lift = (!never && p.s > p.flex) ? p.liftMax * (p.s - p.flex) / (1 - p.flex) : 0;
    const yh0 = p.D / 2 - p.hkY / 2, yh1 = p.D / 2 + p.hkY / 2, yw0 = p.D / 2 - p.wY / 2, yw1 = p.D / 2 + p.wY / 2;
    const zcFull = rot(xt0, ztc, xr, zr, thFull)[1], wH = zcFull + 2 - z0 + p.travel, wTop2 = wBot2 + wH * k;
    const roofZ = z0 + wH + c + 0.8, H = roofZ + p.wall, xwo = xr + (ztt - zr) * Math.sin(thFull) + c + 1, xhi = xwo + 1;
    const px = wBot2 + (lidTop - z0 + p.travel) * k + c;   // lid port: the wedge's width at the lid top at full press, plus clearance
    return Object.assign(d, { press, thL: hookAngle(d, xtL, press), thR: hookAngle(d, xtR, press), thFull, pL, pR, oL, oR, never,
      falseClick, unequal, last, lift, yh0, yh1, yw0, yw1, wH, wTop2, roofZ, H, xwo, xhi, px, ps: p.stemW / 2 + c,
      clickAt: 0, overlapAt: never ? 2 : last, land: p.xw - px, tipGap: Math.abs(xtL - xtR) });
  }
  function hookPts(p, d, side, xt, th) {                    // one hook: arm from the floor, tooth inward over the land, lead-in on the tip; rotated about its outer root corner
    const pts = [[d.xr, d.zr], [d.xr, d.ztt], [xt + p.ch, d.ztt], [xt, d.ztc], [xt, d.ztb], [d.xa, d.ztb], [d.xa, d.zr]]
      .map(([x, z]) => rot(x, z, d.xr, d.zr, th)).map(([x, z]) => [side * x, z]);
    return side < 0 ? pts.reverse() : pts;
  }
  function pieces(p, d) {
    const W2 = p.W / 2, t = p.wall, D = p.D, c = d.c, Hb = p.Hb, LT = d.lidTop, xho = d.xhi + t, up = [0, 0, d.lift];
    const zTip = d.z0 - d.press, zCap = d.H + c + p.travel - d.press, bw = p.btnW / 2;
    const base = [box(-W2, W2, 0, D, 0, t), box(-W2, -W2 + t, 0, D, t, Hb), box(W2 - t, W2, 0, D, t, Hb), box(-W2 + t, W2 - t, D - t, D, t, Hb)];
    const lid = [box(-W2, -d.xwo, 0, D, Hb, LT), box(d.xwo, W2, 0, D, Hb, LT), box(-p.xw, -d.px, 0, D, Hb, LT), box(d.px, p.xw, 0, D, Hb, LT),
      box(-d.px, d.px, 0, d.yw0 - c, Hb, LT), box(-d.px, d.px, d.yw1 + c, D, Hb, LT)];
    for (const s of [-1, 1]) lid.push(box(Math.min(s * p.xw, s * d.xwo), Math.max(s * p.xw, s * d.xwo), 0, d.yh0 - c, Hb, LT),
      box(Math.min(s * p.xw, s * d.xwo), Math.max(s * p.xw, s * d.xwo), d.yh1 + c, D, Hb, LT));
    const housing = [box(-xho, -d.xhi, 0, D, LT, d.H), box(d.xhi, xho, 0, D, LT, d.H), box(-d.xhi, d.xhi, D - t, D, LT, d.H),
      box(-d.xhi, -d.ps, 0, D, d.roofZ, d.H), box(d.ps, d.xhi, 0, D, d.roofZ, d.H),
      box(-d.ps, d.ps, 0, d.yw0 - c, d.roofZ, d.H), box(-d.ps, d.ps, d.yw1 + c, D, d.roofZ, d.H)];
    const btn = [alongY([[-d.wBot2, zTip], [d.wBot2, zTip], [d.wTop2, zTip + d.wH], [-d.wTop2, zTip + d.wH]], d.yw0, d.yw1),
      box(-p.stemW / 2, p.stemW / 2, d.yw0, d.yw1, zTip + d.wH, zCap), box(-bw, bw, d.yw0 - 2, d.yw1 + 2, zCap, zCap + p.btnT)];
    const hook = (side, xt, th) => alongY(hookPts(p, d, side, xt, th), d.yh0, d.yh1);
    return [
      { part: 1, tag: 'latch housing / sectioned: back and end walls on the lid, roof with the button port', geos: housing, at: up, explode: [0, 0, 0] },
      { part: 2, tag: 'button, stem and wedge / actuator — the wedge hangs between the two teeth', geos: btn, at: up, explode: [0, 0, p.ex], jump: true },
      { part: 3, tag: 'left hook / catch — flexure from the base floor, tooth inward over the land', geos: [hook(-1, d.xtL, d.thL)],
        at: [0, 0, 0], stage: 1, explode: [0, 0, -2 * p.ex], jump: true },
      { part: 3, tag: 'right hook / catch', geos: [hook(1, d.xtR, d.thR)], at: [0, 0, 0], stage: 1, explode: [0, 0, -2 * p.ex], jump: true },
      { part: 4, tag: 'lid / paired hook windows, two lands, wedge port between them', geos: lid, at: up, stage: 1, explode: [0, 0, -p.ex] },
      { part: 5, tag: 'base / floor and three walls the hooks grow from, sectioned', geos: base, at: [0, 0, 0], stage: 1, explode: [0, 0, -2 * p.ex] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.5, X = x => 160 + x * k, Z = z => 190 - z * k, W2 = p.W / 2, t = p.wall, LT = d.lidTop, lf = d.lift, xho = d.xhi + t;
    const pg = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const rect = (x0, x1, z0, z1, tok) => pg([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], tok);
    const zTip = d.z0 - d.press + lf, zCap = d.H + d.c + p.travel - d.press + lf, deg = a => (a / rad).toFixed(1) + '°';
    const state = d.never ? 'NEVER CLEARS' : d.unequal ? 'UNEQUAL RELEASE — jams' : p.s === 0 ? 'HOLDING · CLICK on return' : d.lift > 0 ? 'RELEASED — lid lifting' : 'spreading, both teeth on the wedge';
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${rect(-W2, W2, 0, t, '--p7')}${rect(-W2, -W2 + t, t, p.Hb, '--p7')}${rect(W2 - t, W2, t, p.Hb, '--p7')}
      ${rect(-W2, -d.xwo, p.Hb + lf, LT + lf, '--p6')}${rect(d.xwo, W2, p.Hb + lf, LT + lf, '--p6')}${rect(-p.xw, -d.px, p.Hb + lf, LT + lf, '--p6')}${rect(d.px, p.xw, p.Hb + lf, LT + lf, '--p6')}
      ${rect(-xho, -d.xhi, LT + lf, d.H + lf, '--p3')}${rect(d.xhi, xho, LT + lf, d.H + lf, '--p3')}${rect(-d.xhi, -d.ps, d.roofZ + lf, d.H + lf, '--p3')}${rect(d.ps, d.xhi, d.roofZ + lf, d.H + lf, '--p3')}
      ${pg([[-d.wBot2, zTip], [d.wBot2, zTip], [d.wTop2, zTip + d.wH], [-d.wTop2, zTip + d.wH]], '--p4')}${rect(-p.stemW / 2, p.stemW / 2, zTip + d.wH, zCap, '--p4')}${rect(-p.btnW / 2, p.btnW / 2, zCap, zCap + p.btnT, '--p4')}
      ${pg(hookPts(p, d, -1, d.xtL, d.thL), '--p5')}${pg(hookPts(p, d, 1, d.xtR, d.thR), '--p5')}
      <path d="M${X(0)} ${Z(zCap + p.btnT + 7)} v5 m-3,-3 l3,3 l3,-3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="12" font-size="8.5" fill="var(--ink)">XZ through the wedge · press −Z · load +Z on the lid, teeth on the lands</text>
      <text x="8" y="24" font-size="8.5" fill="var(--ink)">${state}</text>
      <text x="8" y="196" font-size="8.5" fill="var(--ink)">left ${deg(d.thL)} · right ${deg(d.thR)} · press ${d.press.toFixed(1)} of ${p.travel} mm · release s=${isFinite(d.oL) ? d.oL.toFixed(2) : '∞'} / ${isFinite(d.oR) ? d.oR.toFixed(2) : '∞'}</text>`;
  }
  Atlas.run({
    title: 'Twin-hook spreader', eyebrow: 'design-library / latches / twin-hook-spreader',
    blurb: 'Two hooks rise from the base through the lid and hook inward over its centre land. One button drives a wedge down between their tips, spreading both together so the lid releases on both sides at once. Make the hooks unequal and they let go at different strokes — unequal release is how this latch jams.',
    meta: [['Row', 'L1-22'], ['Exemplar', 'toolbox lid'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift (+Z). Each tooth\'s underside bears on its land — the strip of lid between the wedge port and that hook\'s window. The arm carries it down into the base floor. Force unknown.',
      '<b>Stroke.</b> s=0 holds, the wedge faces resting on both tooth tips. Pressing drives the wedge down through the port between the lands; its widening faces rotate both hooks outward about their roots. Each hook\'s angle is solved from wedge contact, so the wedge always touches what it drives. A hook has released when its tooth\'s bottom inner corner is past the land edge; the two strokes are read out. After both, the lid, housing and button lift — the hooks are drawn held at full spread; in the part they spring back once the lid is above the teeth, and the lead-in on each tip cams them open again when it closes.',
      '<b>Unequal release.</b> Bias lengthens the left tooth and shortens the right. The long one already sits on the wedge preloaded and clears early; the short one starts off the wedge and clears late. Between those two strokes one side is free and the other still holds — the lid racks and jams. The readout warns when the two strokes differ by more than 0.04.',
      '<b>Click.</b> Paired hook rebound on return, at s=0, after both teeth are back over their lands. The press is quiet.',
      '<b>Teaching pose.</b> The −Y wall of the base and of the housing are omitted so the two flexures, both teeth, the lands and the wedge between the tips are all visible at rest. Explode lifts the button clear of the roof, then drops the lid and the base with its hooks — the hooks jump because they leave the lid by spreading, not along a line.',
      '<b>Print and mould.</b> Base on its floor with the hooks vertical — a flexure printed in Z is the weak orientation, so a moulded part is the real answer. Lid flat. Mw: paired windows and the port as through-shutoffs. Base --p7 Anycubic grey PETG; housing --p3 Overture red PETG; button/wedge --p4 Overture white PETG; hooks --p5 Overture green PETG; lid --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'Twin-hook spreader', eyebrow: 'Moraine Works / latches / twin-hook spreader',
      blurb: 'One wedge between two hook tips. Press it down and both hooks let go together — or, if they are unequal, one at a time.',
      meta: [['Mechanism', 'wedge between paired hooks'], ['Failure', 'unequal release'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A toolbox lid that must open on both sides from one button. Two hooks come up through the lid and hook inward over it; the wedge hangs between their tips.',
        '<b>How it holds.</b> Each tooth sits on a strip of lid. Pressing the button drives the wedge down between the tips and pushes both hooks outward; watch both teeth clear the lid before it lifts.',
        '<b>The jam.</b> Unequal hooks release at different strokes. One side is free while the other still holds, and the lid racks. The Bias slider is there to show that.',
        '<b>Making it.</b> The hooks are flexures of the base; the lid has two windows and a port; the housing on the lid guides the button. Mould it — a flexure printed upright breaks along the layers.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — press', min: 0, max: 1, step: 0.01, note: 'Presses the button; the wedge spreads both hooks, then the lid lifts.', affects: 'all' },
      { key: 'bias', label: 'Hook bias', min: -2.5, max: 2.5, step: 0.1, unit: ' mm', note: 'Lengthens the left tooth and shortens the right. Unequal release is how this latch jams.', affects: 'all' },
      { key: 'wedge', label: 'Wedge half-angle', min: 25, max: 44, step: 1, unit: '°', note: 'Flatter spreads more per mm of press and needs less travel. Capped under the 45° lead-in on the tips: flatter than that and the face rides the chamfer, not the corner.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Windows, port and the tooth above its land. Loaded lands touch at zero.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Left / right release', (isFinite(d.oL) ? 's=' + d.oL.toFixed(2) : 'never') + ' / ' + (isFinite(d.oR) ? 's=' + d.oR.toFixed(2) : 'never'), d.unequal || d.never || d.falseClick ? 'warn' : 'ok'],
      ['Sync', d.never ? 'NEVER CLEARS — a tooth is still on its land at full press' : d.unequal ? 'UNEQUAL RELEASE — this latch jams' : 'synchronous — one wedge, both tips on it', d.unequal || d.never ? 'warn' : 'ok'],
      ['Wedge contact', d.tipGap < 0.01 ? 'both tooth tips on the wedge face at rest' : 'long tooth preloaded ' + (Math.max(hookAngle(d, d.xtL, 0), hookAngle(d, d.xtR, 0)) / rad).toFixed(1) + '°, short tooth ' + d.tipGap.toFixed(1) + ' mm off the face at rest', d.tipGap < 0.01 ? 'ok' : 'warn'],
      ['Spread', 'left ' + (d.thL / rad).toFixed(1) + '° · right ' + (d.thR / rad).toFixed(1) + '° · ' + (d.thFull / rad).toFixed(1) + '° at full press, wedge ' + p.wedge + '°', 'ok'],
      ['Click vs overlap', 'return: overlap ' + (d.never ? '—' : d.overlapAt.toFixed(2)) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Hook rebound', d.falseClick ? 'FALSE CLICK — a tooth does not reach its land' : p.s === 0 ? 'CLICK — paired rebound' : 'quiet on press; rebound at 0', d.falseClick ? 'warn' : 'ok'],
      ['Lid', d.lift > 0 ? 'lifted ' + d.lift.toFixed(2) + ' mm' : (p.s > p.flex ? 'held — a tooth is still on its land' : 'seated · lands ' + d.land.toFixed(1) + ' mm wide, teeth ' + d.rL.toFixed(1) + ' / ' + d.rR.toFixed(1) + ' mm over them'), p.s > p.flex && d.lift === 0 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['button, stem','left hook']], moves: ['button, stem','left hook','lid'] },
    parts: [
      { n: 1, name: 'Latch housing — sectioned, on the lid', tok: '--p3' },
      { n: 2, name: 'Button and wedge — actuator', tok: '--p4' },
      { n: 3, name: 'Hooks — catch, flexures of the base', tok: '--p5', qty: 2 },
      { n: 4, name: 'Lid — two windows, two lands, wedge port', tok: '--p6' },
      { n: 5, name: 'Base — sectioned', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 8, 21], span: 68, theta: -1.05, phi: 1.02 }
  });
})();
