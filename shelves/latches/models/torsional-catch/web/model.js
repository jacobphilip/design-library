// L2-06 — torsional catch; automotive fuse-box / printer access-door cover. Coupon, not a teardown.
// ONE moulding on the door: a uniform rectangular BAR clamped in an anchor block at EACH END, a hook arm just
// inboard of each anchor, a press pad at one end. The run between the arms turns as a body; the two END SEGMENTS
// (anchor → arm) are the springs and are drawn twisted — the compliance is IN THE BAR, not at the hooks.
// Load −Y (door pull-off): each tooth's square back face bears on its sill, the wall below its window. Force unknown.
// Press the pad (−Z at −Y): the run rotates θ about the bar axis, both teeth lift together, each end segment twists θ.
// s=0–0.65 twists; then the door withdraws −Y. Click: L5-14, both teeth hitting their sills on return, at s=0.
// Section: the box is its window wall with a stub of floor and two ends BEHIND it, no roof, wall 2.5 mm above the
// windows; the door is its lower edge only — so bar, anchors, arms and pad stand clear in front and read broadside.
// The teeth sit behind the wall; the YZ elevation shows them on the sill. Arms are deeper than the bar on purpose.
// Defaults: bar 70 × 4.5 × 3.5, twist 12 mm each end, arms 6 × 5.5 × 16 long, tooth 4 behind the wall, ov 3, clr .20.
// Mould: bar in the PL as a uniform rectangle, arms and pad in the same profile, side action N.
(function () {
  const A = Atlas, PUB = A.public, clamp = x => Math.max(0, Math.min(1, x));
  const P = { s: 0, clr: 0.20, barL: 70, spring: 12, barY: 4.5, barZ: 3.5, armT: 6, armH: 5.5, reach: 9, tw: 4, ov: 3, ch: 1.5,
    wall: 3.2, floor: 2.4, back: 6, padL: 14, padW: 12, padT: 2.5, ancW: 6, doorT: 3, doorH: 5, zB: 14, travel: 18, thMax: 14 };
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const alongX = (pts, x0, x1) => A.extrude(A.poly(pts.map(([y, z]) => [-z, y])), x1 - x0, x0).rotateY(Math.PI / 2);   // (y,z) profile, run x0→x1
  const aboutX = (g, d, a) => g.translate(0, 0, -d.zC).rotateX(a).translate(0, 0, d.zC);                                 // about the bar axis
  function derive(p) {
    const c = Math.max(0.05, p.clr), thM = p.thMax * Math.PI / 180, flex = 0.65;
    const xA = p.barL / 2, xo = xA - p.spring, xArm = xo - p.armT / 2, aw = p.armT / 2 + c;
    const zC = p.zB + p.barZ / 2, yBar = p.barY / 2, yWall = yBar + p.reach, yOuter = yWall + p.wall;
    const yBack = yOuter + c, yTip = yBack + p.tw, xD = xA + p.ancW, W = xD + c + p.wall;
    const dx = yBack, dz = p.zB - p.ov - zC, R = Math.hypot(dx, dz), C = p.zB - c - zC, phi = Math.atan2(dz, dx);
    const thClear = Math.abs(C) > R ? Infinity : Math.asin(C / R) - phi;
    const theta = thM * clamp(p.s / flex), pull = p.travel * clamp((p.s - flex) / (1 - flex));
    const zBot = zC + dx * Math.sin(theta) + dz * Math.cos(theta), remain = p.zB - c - zBot;
    const winTop = zC + yTip * Math.sin(thM) + (p.zB + p.armH - zC) * Math.cos(thM) + 1, H = winTop + 2.5;
    return { c, thM, flex, xA, xo, xArm, aw, zC, yBar, yWall, yOuter, yBack, yTip, xD, W, theta, pull, zBot, remain, winTop, H,
      overlapAt: flex * Math.min(1, thClear / thM), clickAt: 0, falseClick: p.ov - c < 0.3, jam: thClear > thM,
      rate: p.thMax / p.spring, lift: p.ov + 1 };
  }
  function twist(p, d, x0, a0, x1, a1) {                 // one end segment: the same rectangle, rotated a0 at x0 and a1 at x1 — a ruled twist
    const sec = a => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
      const y = u * d.yBar, z = v * p.barZ / 2, cs = Math.cos(a), sn = Math.sin(a);
      return [-(d.zC + y * sn + z * cs), y * cs - z * sn]; });
    return A.loft(sec(a0), x0, sec(a1), x1, true, true).rotateY(Math.PI / 2);
  }
  function armPts(p, d) {                                // hook arm in YZ: root on the bar's +Y face, deeper than the bar; tooth behind the wall, lead-in on the tip
    const zT = p.zB + p.armH;
    return [[d.yBar, zT], [d.yTip, zT], [d.yTip, p.zB - p.ov + p.ch], [d.yTip - p.ch, p.zB - p.ov], [d.yBack, p.zB - p.ov], [d.yBack, p.zB], [d.yBar, p.zB]];
  }
  function pieces(p, d) {
    const th = d.theta, W = d.W, w = p.wall, f = p.floor, yP = -d.yBar, zT = p.zB + p.barZ, door = [0, -d.pull, 0];
    const path = end => [[0, 0, d.lift], [0, -34, 0], end];             // lift the teeth over the sills, out through the windows, then a third leg of equal length (the offset is length-proportional)
    const L0 = -d.xArm - d.aw, L1 = -d.xArm + d.aw, R0 = d.xArm - d.aw, R1 = d.xArm + d.aw, yE = d.yOuter + p.back;
    const arm = x1 => aboutX(alongX(armPts(p, d), x1 - p.armT, x1), d, th);
    return [
      { part: 1, tag: 'box / sectioned: the window wall, floor and two ends behind it', geos: [
        box(-W, W, d.yWall, yE, 0, f), box(-W, -W + w, d.yWall, yE, f, d.H), box(W - w, W, d.yWall, yE, f, d.H),
        box(-W + w, L0, d.yWall, d.yOuter, f, d.H), box(L1, R0, d.yWall, d.yOuter, f, d.H), box(R1, W - w, d.yWall, d.yOuter, f, d.H),
        box(L0, L1, d.yWall, d.yOuter, d.winTop, d.H), box(R0, R1, d.yWall, d.yOuter, d.winTop, d.H)], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'press pad / lever off the −Y face at one end', geos: [
        aboutX(box(d.xo - p.padW, d.xo, yP - p.padL, yP, p.zB, zT), d, th),
        aboutX(box(d.xo - p.padW, d.xo, yP - p.padL, yP - p.padL + 6, zT, zT + p.padT), d, th)], at: door, explode: path([0, -22, 0]) },
      { part: 3, tag: 'hook arms / one at each end of the run, teeth behind the wall', geos: [arm(-d.xo + p.armT), arm(d.xo)],
        at: door, explode: path([0, 0, 22]) },
      { part: 4, tag: 'keeper sills / the wall below each window', geos: [
        box(L0, L1, d.yWall, d.yOuter, f, p.zB - d.c), box(R0, R1, d.yWall, d.yOuter, f, p.zB - d.c)], at: [0, 0, 0], explode: [0, 12, 0] },
      { part: 5, tag: 'torsion bar / uniform rectangle anchor to anchor — end segments twist, the run turns', geos: [
        twist(p, d, -d.xA, 0, -d.xo, th), aboutX(box(-d.xo, d.xo, -d.yBar, d.yBar, p.zB, zT), d, th), twist(p, d, d.xo, th, d.xA, 0)],
        at: door, explode: path([0, -22, 0]) },
      { part: 6, tag: 'door edge / strip with an anchor block clamping each bar end', geos: [
        box(-d.xD, d.xD, -p.doorT, 0, 0, p.doorH),
        box(-d.xD, -d.xA, -p.doorT, d.yBar, 0, zT + 3), box(d.xA, d.xD, -p.doorT, d.yBar, 0, zT + 3)],
        at: door, explode: path([0, -22, 0]) }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.1, Y = y => 128 + y * k, Z = z => 112 - z * k, X = x => 160 + x * 3.1, Z2 = z => 196 - z * 2.4;
    const pg = (pts, tok, o = 1) => `<polygon points="${pts.map(([a, b]) => a.toFixed(1) + ',' + b.toFixed(1)).join(' ')}" fill="var(${tok})" fill-opacity="${o}" stroke="var(--ink)" stroke-width=".4"/>`;
    const yz = (pts, tok, o) => pg(pts.map(([y, z]) => [Y(y), Z(z)]), tok, o), xz = (pts, tok, o) => pg(pts.map(([x, z]) => [X(x), Z2(z)]), tok, o);
    const rect = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const rr = ([y, z]) => { const dz = z - d.zC, cs = Math.cos(d.theta), sn = Math.sin(d.theta); return [y * cs - dz * sn - d.pull, d.zC + y * sn + dz * cs]; };
    const yP = -d.yBar, zT = p.zB + p.barZ, hRun = (p.barZ / 2) * Math.cos(d.theta) + d.yBar * Math.sin(d.theta), deg = (d.theta * 180 / Math.PI).toFixed(1);
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${yz(rect(d.yWall, d.yOuter + p.back, 0, p.floor), '--p3')}${yz(rect(d.yWall, d.yOuter, d.winTop, d.H), '--p3')}${yz(rect(d.yWall, d.yOuter, p.floor, p.zB - d.c), '--p6')}
      ${yz(rect(-p.doorT - d.pull, -d.pull, 0, p.doorH), '--p7')}${yz(rect(-d.yBar, d.yBar, p.zB, zT).map(rr), '--p1')}
      ${yz(rect(yP - p.padL, yP, p.zB, zT).map(rr), '--p4')}${yz(rect(yP - p.padL, yP - p.padL + 6, zT, zT + p.padT).map(rr), '--p4')}${yz(armPts(p, d).map(rr), '--p5')}
      ${xz(rect(-d.xD, d.xD, 0, p.doorH), '--p7')}${xz(rect(-d.xD, -d.xA, 0, zT + 3), '--p7')}${xz(rect(d.xA, d.xD, 0, zT + 3), '--p7')}
      ${xz([[-d.xA, p.zB], [-d.xo, d.zC - hRun], [-d.xo, d.zC + hRun], [-d.xA, zT]], '--p1', .5)}${xz(rect(-d.xo, d.xo, d.zC - hRun, d.zC + hRun), '--p1')}${xz([[d.xo, d.zC - hRun], [d.xA, p.zB], [d.xA, zT], [d.xo, d.zC + hRun]], '--p1', .5)}
      ${xz(rect(d.xo - p.padW, d.xo, p.zB, zT + p.padT), '--p4')}${xz(rect(-d.xo, -d.xo + p.armT, p.zB, p.zB + p.armH), '--p5', .6)}${xz(rect(d.xo - p.armT, d.xo, p.zB, p.zB + p.armH), '--p5', .6)}
      <text x="8" y="12" font-size="8.5" fill="var(--ink)">YZ at the pad · press −Z, both teeth lift · load −Y on the tooth’s back face</text>
      <text x="206" y="40" font-size="8.5" fill="var(--ink)">${d.remain > 0 ? 'HOLDING' : 'RELEASED'}</text>
      <text x="206" y="52" font-size="8.5" fill="var(--ink)">${d.remain > 0 ? d.remain.toFixed(1) + ' mm on the sill' : 'teeth clear'}</text>
      <text x="206" y="64" font-size="8.5" fill="var(--ink)">run + both ends: ${deg}°</text>
      <text x="8" y="134" font-size="8.5" fill="var(--ink)">XZ · anchor · twist ${p.spring} mm · run ${(2 * d.xo).toFixed(0)} mm turns as one · twist ${p.spring} mm · anchor</text>`;
  }
  Atlas.run({
    title: 'Torsional catch', eyebrow: 'design-library / latches / torsional-catch',
    blurb: 'One uniform bar clamped at both ends carries two hook arms and a press pad. Press the pad and the run between the arms turns; the two end segments twist; both teeth lift together — the bar is the spring.',
    meta: [['Row', 'L2-06'], ['Exemplar', 'fuse-box / printer access door'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Door pull-off (−Y). Each tooth hangs behind the wall and its square back face bears on the sill below its window. Force unknown.',
      '<b>Stroke.</b> s=0 holds. Pressing the pad turns the whole run between the arms about the bar axis, so both teeth lift together and by the same amount. After both clear (s≈' + '0.5), the door withdraws −Y.',
      '<b>The bar.</b> One rectangle of uniform section from anchor to anchor. The anchors clamp it; the run between the arms is stiff in torsion because it carries only the small torque that lifts a free hook; the two end segments carry the whole reaction torque and are what twists. They are drawn as ruled twists so you can see it. A weld line or a notch across an end segment is how a moulded one dies.',
      '<b>Click.</b> L5-14 both hooks hitting their sills on return, at s=0. They move together; unequal release is not this family.',
      '<b>Print and mould.</b> Bar in the bed plane so torsion is across roads, not Z. Profile is open-shut, side action N. Rim --p3 Overture red PETG; pad --p4 Overture white PETG; hooks --p5 Overture green PETG; sills --p6 Anycubic clear PETG; bar --p1 Anycubic grey PETG; door edge --p7 — one moulding with the bar, arms and pad, coloured apart only to name the regions.'
    ],
    public: {
      title: 'Torsional catch', eyebrow: 'Moraine Works / latches / torsional catch',
      blurb: 'One bar, clamped at both ends, with a hook near each end. Press one end and both teeth let go together — the bar twists.',
      meta: [['Mechanism', 'torsion bar'], ['Parts', 'one moulded cover'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A fuse-box or printer door that must unlatch at two windows from one press.',
        '<b>How it holds.</b> Each tooth sits behind a sill. Pressing the pad turns the bar; watch both teeth clear before the door comes off.',
        '<b>Where it bends.</b> The bar is a uniform rectangle clamped at each end. The stretch between the hooks turns as one piece; the short lengths between each hook and its anchor are what twist. The hooks themselves are rigid.',
        '<b>Making it.</b> The bar, both arms, the pad and the anchors are one parting-line profile. Print the bar in the bed plane. Do not put a weld line across an end segment.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — press', min: 0, max: 1, step: 0.01, note: 'Presses the pad, turns the run and twists both end segments, then withdraws the door.', affects: 'all' },
      { key: 'barL', label: 'Bar length, anchor to anchor', min: 50, max: 90, step: 1, unit: ' mm', note: 'The arms stay a fixed twist length inside each anchor; the run between them grows.', affects: 'all' },
      { key: 'spring', label: 'Twist length per end', min: 6, max: 18, step: 1, unit: ' mm', note: 'Anchor to arm. This is the spring: longer is softer for the same angle.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Windows, sills and the tooth behind the wall. Loaded faces touch at zero.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Bar', p.barL.toFixed(0) + ' × ' + p.barY.toFixed(1) + ' × ' + p.barZ.toFixed(1) + ' mm, uniform rectangle, clamped at both ends', 'ok'],
      ['Twist', (d.theta * 180 / Math.PI).toFixed(1) + '° over ' + p.spring + ' mm at each end · ' + d.rate.toFixed(2) + ' °/mm at full press', 'ok'],
      ['Overlap remaining', d.jam ? 'NEVER CLEARS — full press leaves ' + d.remain.toFixed(2) + ' mm on the sill' : d.remain > 0 ? d.remain.toFixed(2) + ' mm, both teeth' : 'clear, both teeth', d.jam ? 'warn' : 'ok'],
      ['Click vs overlap', 'click at ' + d.clickAt.toFixed(2) + ' on return; overlap lost at ' + d.overlapAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Hook rebound', d.falseClick ? 'FALSE CLICK — inadequate seated overlap' : p.s === 0 ? 'CLICK — both hooks, return only' : 'quiet on press; two hooks, one twist', d.falseClick ? 'warn' : 'ok'],
      ['Tooth behind the wall', p.tw.toFixed(1) + ' mm, ' + (p.ov - d.c).toFixed(2) + ' mm below the sill top', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['hook arms', 'keeper sills'], ['hook arms', 'torsion bar'], ['torsion bar', 'door edge']], moves: ['press pad', 'hook arms', 'torsion bar', 'door edge'], stays: ['box', 'keeper sills'] },
    parts: [
      { n: 1, name: 'Box rim — sectioned, two windows', tok: '--p3' },
      { n: 2, name: 'Press pad — actuator', tok: '--p4' },
      { n: 3, name: 'Hook arms — catch', tok: '--p5', qty: 2 },
      { n: 4, name: 'Keeper sills', tok: '--p6', qty: 2 },
      { n: 5, name: 'Torsion bar — uniform rectangle, end segments twist', tok: '--p1' },
      { n: 6, name: 'Door edge — anchor block at each bar end', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 5, 10], span: 76, theta: -1.15, phi: 0.95 }
  });
})();
