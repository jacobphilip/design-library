// L3-08 — lift-and-turn compression latch, Southco 62 vocabulary; Codex R3-06. Coupon, not a teardown.
// Load: the cam tongue under the frame lip bears UP on the lip; the shaft carries it up to the hinge pin → lever lobe → housing channel floor → door.
// So the door is pulled down onto the frame and the GASKET is the spring. Lifting the lever turns the eccentric lobe to its short radius, the shaft
// drops, the cam unloads — and only then can the assembly turn: the flat lever lies keyed in a channel across the housing until it is lifted clear.
// Click: none by design (the row's detent is optional and not fitted) — clickAt null. overlapAt .71 = the tongue's corner clearing the lip's inner edge.
// No flexure. Lever rotates about a real hinge pin; the lobe is an eccentric circle (offset e = lift) so the drop is e·sin(lift angle) — exact, not a script.
// Stroke: 0 latched and compressed; 0→.4 LIFT (lobe unloads at .15); .4→.85 TURN 90° with the cam 1 mm under the lip; .85→1 the door lifts off the gasket.
// Defaults: lift e 2.5, gasket 3.5 free / 2.0 compressed, clr .20. The warn cases: lift smaller than the squeeze (turn starts under load), lever not keyed, tongue short of the lip.
// Section: housing and door coupon cut on y=0, +Y kept, so the bore, the shaft, the channel wall and the lever in it are all on the cut face.
// Colour: door coupon and housing are one printed part (--p3). --p7 is the shaft with its hinge pin and nut (pin and nut bought). Handle return spring omitted; the gasket is --p1.
// Moulding (INDEX: M0 split cam body): housing draws along the shaft axis with the channel open-shut, PL on the flange; the lever is a 2-plate part, PL through its profile; cam stamped.
(function () {
  const A = Atlas, D2R = Math.PI / 180;
  const P = { s: 0, clr: .2, e: 2.5, rc: 5, th: 4, lt: 3, Lh: 24, pinR: 1, shaftR: 4.5, prongT: 2.5, chD: 8, flR: 12, flT: 2, barrelR: 5.5,
    td: 3, tf: 3, gF: 3.5, squeeze: 1.5, lipX0: 8, lipX1: 20, W: 26, doorY1: 22, camT: 3, camR: 6, tongueL: 16, tongueW: 6, nutT: 2.2, open: 6 };
  const seg = (r, y0, n = 24) => { const a0 = Math.asin(Math.min(1, y0 / r)), pts = [];             // circular segment y ≥ y0 of a disc r, CCW
    for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI - 2 * a0) * i / n; pts.push([r * Math.cos(a), r * Math.sin(a)]); } return A.poly(pts); };
  const halfRing = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, Math.PI), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), gC = p.gF - p.squeeze;
    const lam = p.s < .4 ? Math.PI / 2 * p.s / .4 : Math.PI / 2, tau = p.s < .4 ? 0 : p.s < .85 ? -Math.PI / 2 * (p.s - .4) / .45 : -Math.PI / 2;
    const drop = p.e * Math.sin(lam), g = gC + Math.min(drop, p.squeeze), rise = g - gC + (p.s > .85 ? p.open * (p.s - .85) / .15 : 0);
    const d = { c, gC, lam, tau, drop, g, rise, clickAt: null };
    d.zLipTop = p.tf; d.zDoor = p.tf + p.gF - p.squeeze + rise; d.zDoorTop = d.zDoor + p.td; d.zFloor = d.zDoorTop + p.flT;   // channel floor = flange top
    d.zPin = d.zFloor + p.rc - drop; d.zShaftTop = d.zPin + 5; d.zProng = d.zFloor + c + p.e - drop;                             // prongs never enter the bore
    d.zCamTop = -c + rise - drop;                                                                                               // tongue's top face, world
    d.unloadAt = p.e >= p.squeeze ? .4 * Math.asin(p.squeeze / p.e) / (Math.PI / 2) : null;
    const f = t => p.tongueL * Math.cos(t) + p.tongueW / 2 * Math.sin(t) - (p.lipX0 - c);                                       // tongue's max x under the lip edge
    let lo = 0, hi = Math.PI / 2; if (f(0) <= 0) d.overlapAt = null; else { for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } d.overlapAt = .4 + .45 * hi / (Math.PI / 2); }
    d.keyed = p.rc + p.th / 2 + c < p.chD; d.loadedTurn = p.e < p.squeeze; d.short = f(0) <= 0;
    d.camGap = -d.zCamTop - 0 + (p.s >= .85 ? 0 : 0);                                                                           // cam top below the lip bottom (z = 0)
    d.lipCover = Math.max(0, p.tongueL * Math.cos(tau) + p.tongueW / 2 * Math.sin(tau) - p.lipX0);
    return d;
  }
  function lever(p, d) {
    const a0 = Math.asin(p.th / 2 / p.rc), xr = p.e + Math.sqrt(p.rc * p.rc - p.th * p.th / 4), pts = [[xr, p.th / 2]];
    for (let i = 1; i < 32; i++) { const a = a0 + (2 * Math.PI - 2 * a0) * i / 32; pts.push([p.e + p.rc * Math.cos(a), p.rc * Math.sin(a)]); }
    pts.push([xr, -p.th / 2], [p.Lh, -p.th / 2], [p.Lh, p.th / 2]);
    const sh = A.poly(pts); sh.holes.push(A.circ(p.pinR + d.c));
    return A.extrude(sh, p.lt, 0).rotateX(Math.PI / 2).translate(0, p.lt / 2, 0).rotateY(-d.lam).translate(0, 0, d.zPin).rotateZ(d.tau);
  }
  function pieces(p, d) {
    const c = d.c, W = p.W;
    const lip = A.cube(p.lipX1 - p.lipX0, p.doorY1, p.tf, p.lipX0, 0, 0), gasket = A.cube(p.lipX1 - p.lipX0 - 2, p.doorY1 - 2, d.g, p.lipX0 + 1, 1, p.tf);
    const hr = p.barrelR + c, door = [[-W, 0], [-hr, 0]];                                                                     // door coupon, y ≥ 0, with a half hole for the barrel
    for (let i = 1; i < 16; i++) { const a = Math.PI - Math.PI * i / 16; door.push([hr * Math.cos(a), hr * Math.sin(a)]); }
    door.push([hr, 0], [W, 0], [W, p.doorY1], [-W, p.doorY1]);
    const bore = p.shaftR + c, wallShape = x0 => { const pts = [[x0, p.lt / 2 + 2 * c], [x0, Math.sqrt(p.flR * p.flR - x0 * x0)]];
      const a1 = Math.atan2(pts[1][1], x0), a2 = Math.asin((p.lt / 2 + 2 * c) / p.flR); for (let i = 1; i <= 10; i++) { const a = a1 + (a2 - a1) * i / 10; pts.push([p.flR * Math.cos(a), p.flR * Math.sin(a)]); } return A.poly(pts); };
    const wallShapeL = () => { const pts = wallShape(6).getPoints().map(q => [-q.x, q.y]); return A.poly(pts.reverse()); };
    const housing = [A.extrude(A.poly(door), p.td, d.zDoor), halfRing(p.flR, bore, p.flT, d.zDoorTop), halfRing(p.barrelR, bore, p.td + 1, d.zDoor - 1),
      A.extrude(wallShape(6), p.chD, d.zFloor), A.extrude(wallShapeL(), p.chD, d.zFloor)];
    const zSolid = d.zFloor - c, shaft = [A.cyl(p.shaftR, p.shaftR, zSolid - (d.zCamTop - p.camT - p.nutT - .2), 0, 0, d.zCamTop - p.camT - p.nutT - .2)];
    for (const sgn of [1, -1]) { const pr = seg(p.shaftR, p.lt / 2 + c); const g = A.extrude(pr, d.zProng - zSolid, zSolid); if (sgn < 0) g.rotateZ(Math.PI); shaft.push(g);
      const pl = A.poly([[-4, d.zProng], [4, d.zProng], [4, d.zShaftTop], [-4, d.zShaftTop]]); pl.holes.push(A.circ(p.pinR + c, 0, d.zPin));
      shaft.push(A.extrude(pl, p.prongT, 0).rotateX(Math.PI / 2).translate(0, sgn > 0 ? p.lt / 2 + c + p.prongT : -(p.lt / 2 + c), 0)); }
    shaft.forEach(g => g.rotateZ(d.tau));
    const camSh = A.poly([[p.camR - .5, -p.tongueW / 2], [p.tongueL, -p.tongueW / 2], [p.tongueL, p.tongueW / 2], [p.camR - .5, p.tongueW / 2]]);
    const camDisc = A.disc(p.camR); camDisc.holes.push(A.circ(p.shaftR + c));
    const cam = [A.extrude(camDisc, p.camT, d.zCamTop - p.camT).rotateZ(d.tau), A.extrude(camSh, p.camT, d.zCamTop - p.camT).rotateZ(d.tau)];
    const nut = A.tube(p.camR, p.shaftR + c, p.nutT, 0, 0, d.zCamTop - p.camT - p.nutT - c);
    const pin = A.cyl(p.pinR, p.pinR, p.lt + 2 * c + 2 * p.prongT + 2, 0, 0, 0).rotateX(-Math.PI / 2).translate(0, -(p.lt / 2 + c + p.prongT + 1), d.zPin).rotateZ(d.tau);
    return [
      { part: 1, tag: 'door coupon + latch housing (sectioned)', geos: housing, at: [0, 0, 0], stage: 2, explode: [0, 0, 30] },
      { part: 2, tag: 'lever with eccentric lobe (actuator)', geos: [lever(p, d)], at: [0, 0, 0], stage: 1, explode: [0, 0, 50] },
      { part: 3, tag: 'cam tongue (catch)', geos: cam, at: [0, 0, 0], stage: 1, explode: [0, 0, -16] },
      { part: 4, tag: 'frame lip (keeper)', geos: [lip], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 5, tag: 'gasket — the spring', geos: [gasket], at: [0, 0, 0], explode: [0, 26, 0] },
      { part: 6, tag: 'shaft with forked yoke', geos: shaft, at: [0, 0, 0], stage: 2, explode: [0, 0, 44] },
      { part: 6, tag: 'hinge pin (bought)', geos: [pin], at: [0, 0, 0], explode: [0, 30, 0] },
      { part: 6, tag: 'nut (bought)', geos: [nut], at: [0, 0, 0], explode: [0, 0, -22] }];
  }
  function elevation(svg, p, d) {                                     // XZ section on the shaft axis, from −Y
    const k = 5, X = x => 170 + x * k, Z = z => 200 - z * k, pl = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const rect = (x0, z0, x1, z1, tok) => pl([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], tok), b = p.shaftR + d.c;
    const a0 = Math.asin(p.th / 2 / p.rc), lob = [];
    for (let i = 0; i <= 32; i++) { const a = a0 + (2 * Math.PI - 2 * a0) * i / 32; lob.push([p.e + p.rc * Math.cos(a), p.rc * Math.sin(a)]); }
    const lev = [[p.Lh, p.th / 2], ...lob, [p.Lh, -p.th / 2]].map(([x, z]) => [x * Math.cos(d.lam) - z * Math.sin(d.lam), x * Math.sin(d.lam) + z * Math.cos(d.lam)]).map(([x, z]) => [x * Math.cos(d.tau), z + d.zPin]);
    const tx = p.tongueL * Math.cos(d.tau), tongue = tx > p.camR ? `<rect x="${X(p.camR)}" y="${Z(d.zCamTop)}" width="${(tx - p.camR) * k}" height="${p.camT * k}" fill="var(--p5)"/>` : '';
    svg.innerHTML = rect(p.lipX0, 0, p.lipX1, p.tf, '--p6') + rect(p.lipX0 + 1, p.tf, p.lipX1 - 1, p.tf + d.g, '--p1') + rect(-p.W, d.zDoor, -b - 1, d.zDoorTop, '--p3') + rect(b + 1, d.zDoor, p.W, d.zDoorTop, '--p3') +
      rect(-p.flR, d.zDoorTop, -b, d.zFloor, '--p3') + rect(b, d.zDoorTop, p.flR, d.zFloor, '--p3') + rect(-p.flR, d.zFloor, -6, d.zFloor + p.chD, '--p3') + rect(6, d.zFloor, p.flR, d.zFloor + p.chD, '--p3') +
      rect(-p.shaftR, d.zCamTop - p.camT, p.shaftR, d.zProng, '--p7') + rect(-4, d.zProng, 4, d.zShaftTop, '--p7') +
      rect(-p.camR, d.zCamTop - p.camT, p.camR, d.zCamTop, '--p5') + tongue + pl(lev, '--p4') +
      `<circle cx="${X(0)}" cy="${Z(d.zPin)}" r="${p.pinR * k}" fill="var(--p7)"/>` +
      `<path d="M${X(-20)} ${Z(-6)} v${-5 * k} m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>` +
      `<text x="8" y="14" font-size="9" fill="var(--ink)">XZ · lip, gasket, door, housing · the tongue bears UP on the lip and pulls the door DOWN</text>` +
      `<text x="8" y="272" font-size="9" fill="var(--ink)">${state(p, d)} · gasket ${d.g.toFixed(2)} mm · cam ${(-d.zCamTop).toFixed(1)} mm under the lip</text>`;
  }
  const state = (p, d) => p.s === 0 ? 'LATCHED · gasket compressed · lever keyed flat in the channel' : p.s < .4 ? (d.unloadAt != null && p.s >= d.unloadAt ? 'lifting · cam unloaded, gasket free' : 'lifting · gasket still under load')
    : p.s < .85 ? (d.overlapAt != null && p.s >= d.overlapAt ? 'turning · tongue clear of the lip' : 'turning · tongue still under the lip') : 'OPEN · door off the gasket';
  Atlas.run({
    title: 'Lift-and-turn compression latch', eyebrow: 'design-library / latches / lift-and-turn-latch',
    blurb: 'A gasketed door latch: a lever lies keyed in a channel; lifting it turns an eccentric lobe that lets the shaft drop and unloads the cam. Only then can the handle turn — a gasket under compression cannot be turned against.',
    meta: [['Row', 'L3-08'], ['Exemplar', 'Southco 62 lift-and-turn'], ['Click', 'none — by design'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> The cam tongue sits under the frame lip. With the lever flat, the lobe on its hinge holds the shaft pulled out, the tongue bears up on the lip and the door is drawn down onto the gasket. The flat lever lies in a channel across the housing, so it cannot turn.',
      '<b>Stroke.</b> 0 to 0.4 lifts the lever: the lobe rolls to its short radius, the shaft drops by lift·sin(angle), the gasket relaxes and the cam comes off the lip. 0.4 to 0.85 turns the whole assembly 90° with the tongue a millimetre under the lip. 0.85 to 1 the door lifts off.',
      '<b>Load.</b> Lip → tongue → shaft → hinge pin → lobe → channel floor → housing → door. The gasket is the spring; turning under its load is the failure the sequence exists to prevent. Set the lift smaller than the squeeze and the readout says the turn starts loaded.',
      '<b>What is drawn.</b> The housing and the door coupon are cut on the shaft axis so the bore, the shaft, the channel wall and the lever in it are all on the cut face. No handle return spring; no detent — this row has no click by design.',
      '<b>Print.</b> Door + housing --p3 Overture red PETG; lever --p4 Overture white PETG; cam --p5 Overture green PETG; lip --p6 Overture black PETG; gasket --p1 Anycubic grey PETG (a stand-in for foam or EPDM); pin and nut --p7 Anycubic purple PETG. Housing on its cut face, lever flat, cam flat.'],
    public: {
      title: 'Lift-and-turn latch', eyebrow: 'Moraine Works / latches / lift-and-turn latch',
      blurb: 'A compression latch for a gasketed door: lift the lever to unload the cam, then turn. The sequence is compulsory, and the model shows why.',
      meta: [['Mechanism', 'eccentric-lobe lever + cam tongue'], ['Click', 'none by design'], ['Force', 'unmeasured']],
      how: [
        '<b>Two motions, one order.</b> Lifting the lever rolls its lobe to a shorter radius, so the shaft drops and the cam stops pressing on the frame lip. Only then does the lever clear the channel it lies in, and only then can anything turn.',
        '<b>Stroke.</b> Lift first, turn second, then the door comes off the gasket. The readout says whether the cam is still loaded when the turn begins.',
        '<b>Load.</b> Frame lip → cam → shaft → hinge pin → lobe → housing → door, with the gasket as the spring in the loop.',
        '<b>What you are looking at.</b> The housing and door coupon are cut on the shaft axis. There is no click in this latch by design.',
        '<b>Making it.</b> Housing draws along the shaft axis with the channel open-shut; the lever is a two-plate part with the parting line through its profile; the cam and shaft are steel in service.']
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 latched; 1 open', min: 0, max: 1, step: .01, note: 'Lift to 0.4, turn to 0.85, then the door lifts.', affects: 'all' },
      { key: 'e', label: 'Lift — lobe eccentricity', min: .5, max: 3.2, step: .1, unit: ' mm', note: 'How far the shaft drops when the lever is up. Must exceed the squeeze or the turn starts under load.', affects: 'all' },
      { key: 'squeeze', label: 'Gasket squeeze', min: .5, max: 3, step: .1, unit: ' mm', note: 'Free minus compressed thickness. The load the lift has to remove.', affects: 'all' },
      { key: 'chD', label: 'Channel wall height', min: 3, max: 10, step: .5, unit: ' mm', note: 'Below the flat lever\'s top the lever is not keyed and the sequence is optional.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Shaft in bore, pin in holes, cam under the lip.', affects: 'all' }],
    derive,
    readouts: (p, d) => [
      ['Click vs overlap', `no click — by design · cam clears the lip at ${d.overlapAt == null ? 'never' : d.overlapAt.toFixed(2)}`, d.short ? 'warn' : 'ok'],
      ['Sequence', d.loadedTurn ? 'TURN STARTS UNDER LOAD — lift smaller than the squeeze' : `unloads at ${d.unloadAt.toFixed(2)}, turn begins at 0.40`, d.loadedTurn ? 'warn' : 'ok'],
      ['Keyed', d.keyed ? `lever top ${(p.chD - p.rc - p.th / 2).toFixed(1)} mm below the channel walls` : 'LEVER NOT KEYED — it can turn while flat', d.keyed ? 'ok' : 'warn'],
      ['State', state(p, d), 'ok'],
      ['Gasket', `${d.g.toFixed(2)} mm of ${p.gF.toFixed(1)} free · squeeze ${(p.gF - d.g).toFixed(2)}`, 'ok'],
      ['Cam under the lip', d.short ? 'TONGUE DOES NOT REACH THE LIP' : `${(-d.zCamTop).toFixed(2)} mm gap · ${d.lipCover.toFixed(1)} mm of tongue under it`, d.short ? 'warn' : 'ok'],
      ['Shaft drop', `${d.drop.toFixed(2)} mm of ${p.e.toFixed(1)}`, 'ok'],
      ['Fit per face', `${d.c.toFixed(2)} mm`, 'ok']],
    works: { touch: [['cam tongue', 'frame lip'], ['gasket', 'door coupon']], moves: ['lever', 'cam tongue', 'shaft', 'door coupon'], stays: ['frame lip'] },
    parts: [
      { n: 1, name: 'Door coupon with latch housing', tok: '--p3' },
      { n: 2, name: 'Lever with eccentric lobe', tok: '--p4' },
      { n: 3, name: 'Cam tongue', tok: '--p5' },
      { n: 4, name: 'Frame lip', tok: '--p6' },
      { n: 5, name: 'Gasket', tok: '--p1' },
      { n: 6, name: 'Shaft with forked yoke, hinge pin, nut', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    pieces, view: { center: [3, 3, 6], span: 58, theta: -1.3, phi: 1.15 }, elevation, elevationBox: '0 0 340 280'
  });
})();
