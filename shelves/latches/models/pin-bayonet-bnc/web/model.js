// L3-02 — BNC pin bayonet; Codex R3-01 vocabulary. Coupon ~2× a real 10 mm jack. Every part is a closed sector extrude — a section with no open lathe.
// Load: a pull on the cable is +Z on the body → spring washer → sleeve's rear lip → sleeve → the J-slot's LOWER wall in the hook → stud → jack. The hook's side walls stop rotation.
// Click: L5-16 — the sprung ring snapping the sleeve rearward as the studs drop into the hook of the J. The centre pin seating during the push is a second, quieter event and is not the snick.
// No flexure. The sleeve turns 90° and rides its own ramp; the body does not turn. The spring is four rings whose pitch tracks the gap; rate unknown.
// Stroke: 0 locked; 0→.15 sleeve pushed forward, studs out of the hook (clickAt .15); .15→.75 twist back 90° down the ramp; .75→1 plug pulled off (overlapAt .75, the last axial hold).
// Defaults: hook 1.5, ramp rise 1.2 over the quarter turn, clr .20; spring gap 6.2 locked, 4.6 at the hook end of the run, 5.8 at the entry. Ramp is a 12-step stair; slot widened by the stair error.
// Section: body, spring and pin are cut on y=0 (−8°…188° kept); the JACK and SLEEVE are cut on a second plane (−80°…188°) so the near stud at −45° and its J
// stay on the outer surface the camera sees, beside the open section. The second stud and slot at 135° are real but sit in the far wall.
// Colour: the sleeve is actuator AND catch (the hook is a feature of it), so --p5 is unused. Jack + studs = keeper.
// Moulding: production is turned/stamped metal. A moulded teaching sleeve needs a side action for the closed J (L7-04), or splits on the run's centre plane.
(function () {
  const A = Atlas, D2R = Math.PI / 180;
  const P = { s: 0, clr: .2, Rj: 6, RjI: 4.4, jackH: 14, floor: 2, postR: 2.6, bore: 1.7, studZ: 9, studR: 1.2, studA: -45, pinR: 1.5, tubeZ: 3, tubeT: 1.2,
    flT: 3, neckR: 4, bodyTop: 34, wallT: 2.2, sleeveL: 20, lipT: 2, zr0: 6, rise: 1.2, hook: 1.5, steps: 12, a0: -8, a1: 188, b0: -80, b1: 188, pull: 13, rings: 4, ringT: .8 };
  const sec = (ro, ri, h, z, lo, hi) => A.extrude(A.arcSector(ro, ri, lo * D2R, hi * D2R), h, z);
  const halfDisc = (r, h, z, lo, hi) => A.extrude(A.poly([[0, 0], ...Array.from({ length: 25 }, (_, i) => { const a = (lo + (hi - lo) * i / 24) * D2R; return [r * Math.cos(a), r * Math.sin(a)]; })]), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), sRi = p.Rj + c, sRo = sRi + p.wallT, wsH = p.studR + c, stair = p.rise / p.steps;
    const zr = u => p.zr0 + p.rise * u / (Math.PI / 2);                       // run centre line, sleeve-local, u = angle from the entry toward the hook
    const d = { c, sRi, sRo, wsH, stair, zr, ha: (p.studR + c) / sRi, studA: p.studA * D2R };
    const zHook = p.studZ - zr(Math.PI / 2), zLock = zHook + p.hook, zEntry = p.studZ - zr(0);
    let twist, zSl, zB = 0;
    if (p.s < .15) { twist = 0; zSl = zLock - p.hook * p.s / .15; }
    else if (p.s < .75) { twist = Math.PI / 2 * (p.s - .15) / .6; zSl = p.studZ - zr(Math.PI / 2 - twist); }
    else { twist = Math.PI / 2; zB = p.pull * (p.s - .75) / .25; zSl = zEntry + zB; }
    d.phi = d.studA + Math.PI / 2 - twist;                                     // world angle of the entry; the hook is 90° clockwise of it
    Object.assign(d, { twist, zSl, zB, zLock, zHook, zEntry, clickAt: .15, overlapAt: .75, uStud: Math.PI / 2 - twist });
    d.zFl = p.jackH + c + zB; d.flTop = d.zFl + p.flT; d.lipZ = zSl + p.sleeveL;
    d.gap = d.lipZ - d.flTop; d.gapLock = zLock + p.sleeveL - (p.jackH + c + p.flT); d.gapRun = d.gapLock - p.hook; d.gapEntry = zHook + p.rise + p.sleeveL - (p.jackH + c + p.flT);
    d.edgeCover = p.studZ - p.studR - zLock;                                  // sleeve front edge below the stud when locked
    d.noClick = p.hook < 2 * c; d.springTight = Math.min(d.gapLock, d.gapRun, d.gapEntry) < 2 * c + p.rings * p.ringT;
    d.studOut = d.edgeCover < .5 || zr(0) - wsH < .5;
    return d;
  }
  function sleeveGeos(p, d) {                              // the wall as sectors that miss both J-slots: entry open at the front edge, run as a stair, hook notch at the end
    const A0 = p.b0 * D2R, A1 = p.b1 * D2R, L = p.sleeveL, ha = d.ha, out = [], cuts = [A0, A1];
    for (const k of [0, 1]) { const b = d.phi + k * Math.PI; cuts.push(b - ha, b + ha, b - Math.PI / 2 - ha, b - Math.PI / 2 + ha);
      for (let i = 1; i < p.steps; i++) cuts.push(b - ha - (Math.PI / 2 - 2 * ha) * i / p.steps); }
    const B = cuts.filter(a => a >= A0 - 1e-9 && a <= A1 + 1e-9).sort((u, v) => u - v);
    const uOf = w => { const r = d.phi - w; return r - Math.PI * Math.round(r / Math.PI); };   // slot-local angle, both slots folded onto one
    const wall = (u, v, z0, z1) => { if (z1 - z0 > 1e-6 && v - u > 1e-6) out.push(A.extrude(A.arcSector(d.sRo, d.sRi, u, v), z1 - z0, d.zSl + z0)); };
    for (let i = 1; i < B.length; i++) {
      const w0 = B[i - 1], w1 = B[i], um = uOf((w0 + w1) / 2);
      if (Math.abs(um) <= ha) wall(w0, w1, d.zr(ha) + d.wsH, L);
      else if (Math.abs(um) >= Math.PI / 2 - ha) { const zc = d.zr(Math.PI / 2); wall(w0, w1, 0, zc - d.wsH - p.hook); wall(w0, w1, zc + d.wsH, L); }
      else if (um > ha) wall(w0, w1, 0, d.zr(uOf(w1)) - d.wsH), wall(w0, w1, d.zr(uOf(w0)) + d.wsH, L);
      else wall(w0, w1, 0, L);
    }
    out.push(A.extrude(A.arcSector(d.sRo, p.neckR + d.c, A0, A1), p.lipT, d.zSl + L));
    return out;
  }
  function pieces(p, d) {
    const c = d.c, stud = ang => A.cyl(p.studR, p.studR, d.sRo - .2 - (p.Rj - 1), 0, 0, 0).rotateX(-Math.PI / 2).translate(0, p.Rj - 1, p.studZ).rotateZ(ang - Math.PI / 2);
    const jack = [sec(p.Rj, p.RjI, p.jackH - p.floor, p.floor, p.b0, p.b1), sec(p.Rj, p.bore, p.floor, 0, p.b0, p.b1), sec(p.postR, p.bore, p.jackH - p.floor - 2, p.floor, p.b0, p.b1),
      stud(d.studA), stud(d.studA + Math.PI)];
    const tubeRo = p.RjI - c, body = [sec(tubeRo, tubeRo - p.tubeT, p.jackH + c - p.tubeZ, p.tubeZ + d.zB, p.a0, p.a1),
      sec(p.Rj, p.postR + c, p.flT, d.zFl, p.a0, p.a1), sec(p.neckR, p.pinR + c, p.bodyTop - d.flTop, d.flTop, p.a0, p.a1)];
    const ringRo = d.sRi - c, span = d.gap - 2 * c, rings = [];
    for (let i = 0; i < p.rings; i++) rings.push(sec(ringRo, p.neckR + c, p.ringT, d.flTop + c + span * (i + .5) / p.rings - p.ringT / 2, p.a0, p.a1));
    const pin = halfDisc(p.pinR, p.bodyTop - 4 - p.tubeZ, p.tubeZ + d.zB, p.a0, p.a1);
    return [
      { part: 1, tag: 'plug body / outer contact tube', geos: body, at: [0, 0, 0], stage: 1, explode: [0, 0, 30] },
      { part: 2, tag: 'coupling sleeve with J-slots (actuator + catch)', geos: sleeveGeos(p, d), at: [0, 0, 0], jump: true, explode: [0, 0, 40] },
      { part: 3, tag: 'jack body with bayonet studs (keeper)', geos: jack, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 4, tag: 'spring washer stack', geos: rings, at: [0, 0, 0], stage: 1, explode: [0, 0, 40] },
      { part: 5, tag: 'centre pin (bought)', geos: [pin], at: [0, 0, 0], stage: 1, explode: [0, 0, 54] }];
  }
  function elevation(svg, p, d) {                           // one J unrolled: angle from the entry across, sleeve-local z up; the stud where it sits now
    const kx = 2.6, kz = 8, X = u => 40 + u * kx, Z = z => 230 - z * kz, L = p.sleeveL, ha = d.ha / D2R, w = d.wsH, zr = u => d.zr(u * D2R);
    const J = [[-ha, -.5], [ha, -.5], [ha, zr(ha) - w]];
    for (let i = 1; i <= 8; i++) { const u = ha + (90 - 2 * ha) * i / 8; J.push([u, zr(u) - w]); }
    J.push([90 - ha, zr(90) - w], [90 - ha, zr(90) - w - p.hook], [90 + ha, zr(90) - w - p.hook], [90 + ha, zr(90) + w]);
    for (let i = 8; i >= 0; i--) { const u = ha + (90 - 2 * ha) * i / 8; J.push([u, zr(u) + w]); }
    J.push([-ha, zr(ha) + w]);
    svg.innerHTML = `<rect x="${X(-30)}" y="${Z(L)}" width="${150 * kx}" height="${L * kz}" fill="var(--p4)"/>` +
      `<polygon points="${J.map(([u, z]) => X(u) + ',' + Z(z)).join(' ')}" fill="var(--stage)"/>` +
      `<circle cx="${X(d.uStud / D2R)}" cy="${Z(p.studZ - d.zSl)}" r="${p.studR * kz}" fill="var(--p6)"/>` +
      `<line x1="${X(-30)}" y1="${Z(0)}" x2="${X(120)}" y2="${Z(0)}" stroke="var(--ink)" stroke-dasharray="3 3"/>` +
      `<path d="M${X(-20)} ${Z(-3)} v${-4 * kz} m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>` +
      `<text x="8" y="14" font-size="9" fill="var(--ink)">SLEEVE UNROLLED · entry at 0°, hook at 90° · dashed line is the front edge · cable pull +Z ↑</text>` +
      `<text x="8" y="252" font-size="9" fill="var(--ink)">${state(p, d)} · turned ${(d.twist / D2R).toFixed(0)}° · spring gap ${d.gap.toFixed(1)} mm</text>`;
  }
  const state = (p, d) => p.s === 0 ? 'LOCKED · studs in the hook · spring holds the sleeve back' : p.s < .15 ? 'pushing forward · studs climbing out of the hook'
    : Math.abs(p.s - .15) < .01 ? 'CLICK LET GO · studs at the run' : p.s < .75 ? 'twisting back down the ramp' : p.s < 1 ? 'pulling off · studs leaving the entry' : 'RELEASED · plug clear of the jack';
  Atlas.run({
    title: 'Pin bayonet — BNC', eyebrow: 'design-library / latches / pin-bayonet-bnc',
    blurb: 'A BNC coupling cut open: a J-shaped slot in the sleeve rides a stud on the jack. Push, twist a quarter turn, and a spring washer snaps the sleeve back so the stud drops into the hook of the J.',
    meta: [['Row', 'L3-02'], ['Exemplar', 'BNC plug and jack'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> The jack carries two studs. The plug\'s sleeve has two J-slots: an axial entry, a quarter-turn run with a slight ramp, and a hook at the end. The ramp compresses a spring washer between the body flange and the sleeve lip; at the hook the sleeve snaps back and the stud is captured.',
      '<b>Stroke.</b> 0 is locked. 0 to 0.15 pushes the sleeve forward so the stud climbs out of the hook — the detent letting go. 0.15 to 0.75 twists back down the ramp. 0.75 to 1 pulls the plug off; the stud leaves the entry.',
      '<b>Load.</b> A pull on the cable goes body → spring → sleeve lip → sleeve → the slot\'s lower wall in the hook → stud → jack. The hook\'s side walls stop the sleeve turning under vibration; that is what the snap buys.',
      '<b>What is drawn.</b> Two cuts: the body, spring and pin on one plane, the jack and sleeve on a second, so the near stud and its J stay on the outside you can see. The ramp is a 12-step stair and the slot is widened by the stair error. The spring is four rings whose pitch tracks the gap.',
      '<b>Print.</b> Body --p3 Overture red PETG; sleeve --p4 Overture white PETG; jack --p6 Overture black PETG; spring --p1 Anycubic grey PETG; pin --p7 Anycubic purple PETG. Print each on its cut face. A working sleeve needs the closed J — a two-part sleeve split on the run, or a side action.'],
    public: {
      title: 'BNC bayonet', eyebrow: 'Moraine Works / latches / BNC bayonet',
      blurb: 'The connector on every oscilloscope, cut open: push, quarter-turn, and a spring snaps the stud into the hook of a J-shaped slot.',
      meta: [['Mechanism', 'pin bayonet + spring washer'], ['Force', 'unmeasured']],
      how: [
        '<b>The J.</b> An axial entry, a quarter-turn run with a slight ramp, and a hook at the end. The ramp loads a spring washer; at the hook the sleeve snaps back and the stud drops in. That snap is the click.',
        '<b>Stroke.</b> 0 is locked. The first part of the stroke pushes the sleeve forward so the stud climbs out of the hook; then the sleeve twists back down the ramp; then the plug pulls off.',
        '<b>Load.</b> A pull on the cable is carried through the spring and the sleeve to the slot\'s lower wall, into the stud and the jack. The hook\'s side walls keep the sleeve from turning on its own.',
        '<b>What you are looking at.</b> Two section cuts: the inner parts on one plane, the jack and sleeve on another, so the near stud and its slot stay on the outside. The spring is drawn as rings; its rate is not modelled.',
        '<b>Making it.</b> Production BNCs are turned and stamped metal. A moulded sleeve needs a side action for the closed J, or a two-part sleeve split along the run.']
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 locked; 1 pulled off', min: 0, max: 1, step: .01, note: 'Push forward, twist back a quarter turn, pull off.', affects: 'all' },
      { key: 'hook', label: 'Hook depth', min: 0, max: 3, step: .1, unit: ' mm', note: 'How far the sleeve snaps back. Zero is no detent: a bayonet that will unwind.', affects: 'all' },
      { key: 'rise', label: 'Ramp rise over the quarter turn', min: 0, max: 2.5, step: .1, unit: ' mm', note: 'Draws the sleeve forward against the spring during the twist.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Stud in slot, sleeve on jack, pin in bore.', affects: 'all' }],
    derive,
    readouts: (p, d) => [
      ['Click vs overlap', `click lets go at ${d.clickAt.toFixed(2)}, axial hold until ${d.overlapAt.toFixed(2)}`, 'ok'],
      ['Detent', d.noClick ? 'NO CLICK — hook shallower than the clearance' : state(p, d), d.noClick ? 'warn' : 'ok'],
      ['Snap-back', `${p.hook.toFixed(1)} mm — the sleeve\'s jump into the hook`, d.noClick ? 'warn' : 'ok'],
      ['Spring gap', `${d.gap.toFixed(2)} mm now · ${d.gapLock.toFixed(1)} locked / ${d.gapRun.toFixed(1)} at the hook end of the run / ${d.gapEntry.toFixed(1)} at the entry`, d.springTight ? 'warn' : 'ok'],
      ['Stud in the sleeve', d.studOut ? 'STUD OUTSIDE THE SLEEVE — front edge above the stud' : `front edge ${d.edgeCover.toFixed(1)} mm below the stud when locked`, d.studOut ? 'warn' : 'ok'],
      ['Sleeve turn', `${(d.twist / D2R).toFixed(0)}° of 90°`, 'ok'],
      ['Fit per face', `${d.c.toFixed(2)} mm · slot +${d.stair.toFixed(2)} stair error`, 'ok'],
      ['Second event', 'centre pin seats during the push — quiet, not the snick', 'ok']],
    works: { touch: [['coupling sleeve','jack body']], moves: ['coupling sleeve','plug body','spring washer','centre pin'], stays: ['jack body'] },
    parts: [
      { n: 1, name: 'Plug body — contact tube, flange, neck', tok: '--p3' },
      { n: 2, name: 'Coupling sleeve with two J-slots', tok: '--p4' },
      { n: 3, name: 'Jack with two bayonet studs', tok: '--p6' },
      { n: 4, name: 'Spring washer stack', tok: '--p1' },
      { n: 5, name: 'Centre pin', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    pieces, view: { center: [1, 1, 15], span: 44, theta: -1.15, phi: 1.2 }, elevation, elevationBox: '0 0 340 260'
  });
})();
