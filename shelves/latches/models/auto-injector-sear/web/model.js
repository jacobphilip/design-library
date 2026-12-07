// L1-09 — auto-injector safety-shroud sear, EpiPen class. INERT: geometry and sequence only —
// no needle, no drug, no dose. The plunger is a rod that never leaves the barrel.
// Load −Z: the compressed drive spring pushes the plunger; its shoulder bears on the top face of
// the sear hook; the hook is a cantilever arm moulded in the barrel wall (a window frees it on
// three sides); the arm's root carries the load into the barrel.
// Sequence: the shroud rises FREE for freeTravel, then its rim corner meets the chamfer on the
// arm's foot and cams the arm outward about its root; when the hook has cleared the shoulder by
// clr the plunger drives down to the end-stop ledge. Click = plunger on the ledge (row L1-09:
// "sear letting go, then the end-stop"), so clickAt 1.00 is always after overlapAt (≈0.55).
// The arm is a flexure: it is rotated rigidly about its root; a real beam curves, the angle is
// the chord. The barrel, shroud and cap are sectioned at y=0 (the half you look into is gone).
// Moulding: the arm needs a through-window with a shutoff, no slide; parting line on the barrel
// axis, off the hook's bearing face. Shroud return spring omitted for clarity, said in `how`.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, ro: 11, wall: 2, barrelH: 66, capT: 4, rodR: 3, collarR: 7, collarT: 4,
    collarZ: 40, rodBot: 16, travel: 14, ledgeT: 3, armW: 4, slot: 1.5, hookT: 4, bite: 2,
    rootZ: 58, footZ: 25.6, footH: 8, footOut: 17.5, shroudRi: 11.2, shroudRo: 16, shroudH: 31,
    shroudTop: 19, shroudTravel: 12, sShroud: .6, springRo: 6.5, springRi: 4.5, coils: 6, pinR: 1.25 };
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(PI / 2).translate(0, y0 + w, 0);
  const shell = (ro, ri, z0, h, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z0);
  const halfDisc = r => A.poly(Array.from({ length: 33 }, (_, i) => [r * Math.cos(i * PI / 32), r * Math.sin(i * PI / 32)]));
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.ro - p.wall, armX0 = ri, armX1 = p.ro, rootX = armX1;   // pivot: root's outer corner, so nothing swings up into the wall
    const rot = ([x, z], t) => { const dx = x - rootX, dz = z - p.rootZ, C = Math.cos(t), S = Math.sin(t);
      return [rootX + dx * C - dz * S, p.rootZ + dx * S + dz * C]; };
    const run = p.shroudRo + c - armX0;                      // the chamfer cuts the WHOLE arm section — nothing of the arm hangs beside the sleeve's path
    const chA = [armX0, p.footZ + run], chB = [p.shroudRo + c, p.footZ];   // chamfer: down and outward, faces down-in
    const rise = p.shroudTravel * clamp(p.s / p.sShroud), cornerZ = p.shroudTop + rise, cornerX = p.shroudRo;
    const freeTravel = p.footZ + c - p.shroudTop;
    // hold angle: the rim corner has ridden to the chamfer's top end; past it the rim would run into the arm above
    const solve = (g, lo, hi) => { for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
    const thHold = solve(t => rot(chA, t)[0] - p.shroudRo, 0, PI / 3);
    const lineZ = t => { const a = rot(chA, t), b = rot(chB, t); return a[1] + (cornerX - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
    let theta = 0;
    if (lineZ(0) < cornerZ) theta = Math.min(thHold, solve(t => lineZ(t) - cornerZ, 0, PI / 3));
    const tipX0 = p.collarR - p.bite, hookTop = p.collarZ - c;
    const noseOut = t => rot([tipX0, hookTop], t)[0] - tipX0;
    const clearAt = p.bite + c;                                // hook must move this far out to let the shoulder pass
    const noseMax = noseOut(thHold), releases = noseMax >= clearAt;
    const thRel = releases ? solve(t => noseOut(t) - clearAt, 0, thHold) : Infinity;
    const riseRel = releases ? lineZ(thRel) - p.shroudTop : Infinity;   // the rise at which the rim corner has tilted the arm to thRel
    const overlapAt = releases && riseRel <= p.shroudTravel ? p.sShroud * riseRel / p.shroudTravel : Infinity;
    const drop = isFinite(overlapAt) ? p.travel * clamp((p.s - overlapAt) / (1 - overlapAt)) : 0;
    const ledgeTop = p.collarZ - p.travel - c, capZ = p.barrelH - p.capT;
    const springLen = capZ - (p.collarZ + p.collarT - drop);
    const foul = (p.shroudTop + p.shroudTravel) - lineZ(thHold);   // travel past the chamfer top: the rim would hit the arm
    return { c, ri, armX0, armX1, rootX, rot, theta, thHold, rise, drop, freeTravel, chA, chB, run, releases,
      overlapAt, clickAt: 1, noseNow: noseOut(theta), noseMax, clearAt, ledgeTop, capZ, springLen, foul,
      windowA: Math.asin((p.armW / 2 + p.slot) / ri), hookTop };
  }
  function pieces(p, d) {
    const { c, ri } = d, wy = p.armW / 2 + p.slot, winZ0 = p.footZ - 2, cap = d.capZ;
    const body = [shell(p.ro, ri, 0, winZ0), shell(p.ro, ri, winZ0, p.rootZ - winZ0, d.windowA, PI), shell(p.ro, ri, p.rootZ, cap - p.rootZ),
      shell(ri + .01, p.rodR + c, d.ledgeTop - p.ledgeT, p.ledgeT)];                                   // end-stop ledge
    // the sear: a cantilever in the wall, hook inward under the shoulder, chamfered foot outward, rotated about its root
    const arm = [[d.armX0, p.rootZ], [d.armX0, d.hookTop], [p.collarR - p.bite, d.hookTop], [p.collarR - p.bite, d.hookTop - p.hookT],
      [d.armX0, d.hookTop - p.hookT], d.chA, d.chB, [p.footOut, p.footZ],
      [p.footOut, p.footZ + p.footH], [d.armX1, p.footZ + p.footH], [d.armX1, p.rootZ]];
    const sear = xz(arm, p.armW, -p.armW / 2).translate(-d.rootX, 0, -p.rootZ).rotateY(-d.theta).translate(d.rootX, 0, p.rootZ);
    const plunger = [A.cyl(p.rodR, p.rodR, p.collarZ - p.rodBot, 0, 0, p.rodBot), A.cyl(p.collarR, p.collarR, p.collarT, 0, 0, p.collarZ)];
    const spring = []; const s0 = p.collarZ + p.collarT - d.drop, pitch = (d.springLen - 2) / (p.coils - 1);
    for (let i = 0; i < p.coils; i++) spring.push(A.tube(p.springRo, p.springRi, 2, 0, 0, s0 + i * pitch));
    const shroud = [shell(p.shroudRo, p.shroudRi, p.shroudTop - p.shroudH, p.shroudH)];
    return [
      { part: 1, tag: 'barrel housing — sectioned, sear window, end-stop ledge', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'safety shroud sleeve — sectioned', geos: shroud, at: [0, 0, d.rise], explode: [0, 0, -(p.shroudH + 10)] },
      { part: 3, tag: 'sear: cantilever hook + chamfered foot, integral with the wall', geos: [sear], at: [0, 0, 0], explode: [p.shroudRo + 12, 0, 0] },
      { part: 4, tag: 'plunger with sear shoulder — inert rod', geos: plunger, at: [0, 0, -d.drop], stage: 2, explode: [[0, 0, p.barrelH - p.rodBot + 6], [p.ro + 16, 0, 0]] },
      { part: 5, tag: 'drive spring, coil envelope', geos: spring, at: [0, 0, 0], stage: 1, explode: [[0, 0, p.barrelH - p.collarZ + 10], [-(p.ro + 16), 0, 0]] },
      { part: 6, tag: 'end cap / spring seat — sectioned', geos: [A.extrude(halfDisc(p.ro), p.capT, cap)], at: [0, 0, 0], explode: [0, 0, p.barrelH * 1.5] }];
  }
  function elevation(svg, p, d) {
    const k = 3, X = x => 150 + x * k, Z = z => 262 - z * k, ri = d.ri;
    const rect = (x0, x1, z0, z1, tok) => `<rect x="${X(x0)}" y="${Z(z1)}" width="${(x1 - x0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const arm = [[d.armX0, p.rootZ], [d.armX0, d.hookTop], [p.collarR - p.bite, d.hookTop], [p.collarR - p.bite, d.hookTop - p.hookT], [d.armX0, d.hookTop - p.hookT],
      d.chA, d.chB, [p.footOut, p.footZ], [p.footOut, p.footZ + p.footH], [d.armX1, p.footZ + p.footH], [d.armX1, p.rootZ]].map(q => d.rot(q, d.theta));
    const cz = p.collarZ - d.drop, st = p.shroudTop - p.shroudH + d.rise, s0 = cz + p.collarT, pitch = (d.springLen - 2) / (p.coils - 1);
    let coils = ''; for (let i = 0; i < p.coils; i++) coils += rect(-p.springRo, p.springRo, s0 + i * pitch, s0 + i * pitch + 2, '--p1');
    svg.innerHTML = `${rect(-p.ro, -ri, 0, d.capZ, '--p3')}${rect(p.ro - p.wall, p.ro, 0, p.footZ - 2, '--p3')}${rect(p.ro - p.wall, p.ro, p.rootZ, d.capZ, '--p3')}
      ${rect(-ri, -p.rodR - d.c, d.ledgeTop - p.ledgeT, d.ledgeTop, '--p3')}${rect(p.rodR + d.c, ri, d.ledgeTop - p.ledgeT, d.ledgeTop, '--p3')}
      ${rect(-p.ro, p.ro, d.capZ, p.barrelH, '--p7')}${rect(-p.shroudRo, -p.shroudRi, st, st + p.shroudH, '--p4')}${rect(p.shroudRi, p.shroudRo, st, st + p.shroudH, '--p4')}
      ${rect(-p.rodR, p.rodR, p.rodBot - d.drop, cz, '--p6')}${rect(-p.collarR, p.collarR, cz, cz + p.collarT, '--p6')}${coils}${poly(arm, '--p5')}
      <path d="M${X(0)} ${Z(d.capZ - 3)} v18 m-4,-5 l4,5 l4,-5" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <path d="M${X(-p.shroudRo - 4)} ${Z(st + 2)} v-14 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">SECTION · spring drives −Z · shroud rises first, then the sear lets go</text>
      <text x="6" y="285" font-size="9" fill="var(--ink)">${p.s < d.overlapAt ? (d.rise < d.freeTravel ? 'shroud in free travel — sear untouched' : 'shroud camming the sear outward') : p.s > .99 ? 'CLICK — plunger on the end stop' : 'released — plunger driving down'} · hook out ${d.noseNow.toFixed(2)} mm of ${d.clearAt.toFixed(2)}</text>`;
  }
  Atlas.run({
    title: 'Auto-injector shroud sear', eyebrow: 'design-library / latches / auto-injector-sear',
    blurb: 'An inert auto-injector: a compressed drive spring held by a sear, a safety shroud that must travel before the sear can let go, and the plunger the spring then drives to its stop. Order is the teaching point.',
    meta: [['Row', 'L1-09'], ['Exemplar', 'EpiPen-class shroud release'], ['Force', 'unknown']],
    how: [
      '<b>Inert by design.</b> No needle, no drug, no dose — the plunger is a rod that stays inside the barrel. What is here is the ORDER: the shroud moves first, and only then does the sear release.',
      '<b>Load.</b> The drive spring is preloaded between the end cap and the plunger shoulder; the shoulder bears on the top face of the sear hook, and the hook is a cantilever arm moulded in the barrel wall, freed on three sides by a window. The arm root carries the load into the barrel.',
      '<b>Stroke.</b> 0–0.6 presses the shroud sleeve up the outside of the barrel. It travels free for the first few millimetres, then its rim corner meets the chamfer on the arm\'s foot and cams the arm outward; once the hook has cleared the shoulder by the clearance, the plunger drives down until the shoulder lands on the end-stop ledge — that landing is the click. The arm is rotated rigidly about its root; a real beam curves and this angle is the chord.',
      '<b>Teaching pose.</b> Barrel, shroud and cap are sectioned at the centre plane so the arm, the shoulder and the spring show. The shroud return spring is omitted for clarity. Explode pulls the arm outward only to name it — it is one moulding with the barrel.',
      '<b>Print.</b> Barrel upright on its open end; the arm prints as part of the wall with the window as a bridge-free slot. Sear hook across layers is the FDM risk. Barrel --p3 Overture red PETG, shroud --p4 Overture white PETG, sear --p5 Overture green PETG, plunger --p6 Overture black PETG, spring --p1 Anycubic grey PETG envelope, cap --p7 Anycubic clear PETG.',
      '<b>Mould.</b> Through-window with a shutoff — no slide — and the gate away from the arm root so the weld line lands in rigid wall. Parting line on the barrel axis, off the hook\'s bearing face.'],
    public: { title: 'Shroud-released sear', eyebrow: 'Moraine Works / latches / auto-injector sear',
      blurb: 'A stored-energy drive held by a sear that a safety shroud must travel to release — inert, geometry and sequence only.',
      meta: [['Mechanism', 'shroud cams a cantilever sear'], ['Parts', '6'], ['Force', 'unmeasured']],
      how: ['<b>Order.</b> The shroud slides first, free, for the first part of its travel. Only then does its rim reach the sear foot and cam the hook out from under the plunger shoulder.',
        '<b>Load.</b> The compressed spring bears on the plunger shoulder, the shoulder on the hook, the hook on its root in the barrel wall.',
        '<b>Click.</b> Two events: the sear letting go, then the plunger landing on the end-stop ledge. The click is the second one, so it always follows release.',
        '<b>Inert.</b> No needle and no dose are modelled; the plunger never leaves the barrel. Force and spring rate are unmeasured.',
        '<b>Making.</b> The sear is a flexure in the barrel wall behind a through-window; it needs no slide, but the gate must be away from its root.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Press the shroud; the sear lets go part-way; the plunger drives to the stop at 1.', affects: 'all' },
      { key: 'bite', label: 'Hook under shoulder', min: 1, max: 4, step: .25, unit: ' mm', note: 'How far the hook reaches under the shoulder. Too much and the shroud cannot cam it clear.', affects: 'all' },
      { key: 'shroudTravel', label: 'Shroud travel', min: 6, max: 16, step: .5, unit: ' mm', note: 'Too little never releases; too much runs the sleeve into the tilted arm.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Hook-to-shoulder, ledge, sleeve-to-barrel.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 300 292',
    readouts: (p, d) => [
      ['Sequence', `shroud free ${d.freeTravel.toFixed(1)} mm, then cams the sear`, d.freeTravel <= 0 ? 'warn' : 'ok'],
      ['Sear release', isFinite(d.overlapAt) ? `hook clears at stroke ${d.overlapAt.toFixed(2)}` : 'NEVER RELEASES — hook cannot clear the shoulder', isFinite(d.overlapAt) ? 'ok' : 'warn'],
      ['End-stop click', isFinite(d.overlapAt) ? `CLICK at 1.00 · ${p.s > .99 ? 'CLICK' : p.s >= d.overlapAt ? 'plunger travelling' : 'held'}` : 'no release, no click', 'ok'],
      ['Click vs overlap', isFinite(d.overlapAt) ? `click 1.00, released from ${d.overlapAt.toFixed(2)}` : 'n/a', 'ok'],
      ['Hook out', `${d.noseNow.toFixed(2)} of ${d.clearAt.toFixed(2)} mm needed · max ${d.noseMax.toFixed(2)}`, d.noseMax < d.clearAt ? 'warn' : 'ok'],
      ['Sleeve vs arm', d.foul > d.c ? `FOULS — sleeve ${d.foul.toFixed(1)} mm above the chamfer top` : 'sleeve stops at the chamfer top', d.foul > d.c ? 'warn' : 'ok'],
      ['Plunger travel to stop', `${p.travel} mm · spring ${d.springLen.toFixed(1)} mm, rate unknown`, 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['sear:', 'plunger']], moves: ['safety shroud', 'sear:', 'plunger'], stays: ['barrel', 'end cap'] },
    parts: [{ n: 1, name: 'Barrel housing, sectioned', tok: '--p3' }, { n: 2, name: 'Safety shroud sleeve', tok: '--p4' },
      { n: 3, name: 'Sear — cantilever hook, integral', tok: '--p5' }, { n: 4, name: 'Plunger with sear shoulder', tok: '--p6' },
      { n: 5, name: 'Drive spring', tok: '--p1' }, { n: 6, name: 'End cap / spring seat', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [1, 0, 26], span: 84, theta: -1.05, phi: 1.2 }
  });
})();
