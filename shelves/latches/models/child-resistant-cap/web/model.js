// L3-04 — push-and-turn child-resistant closure, the Rx vial. Two inputs at once: the outer cap
// only drives the inner cap while it is PRESSED; turning alone spins over a lug gap.
// Load +Z (pulling the closure off): the inner cap's internal thread rib bears on the underside
// of the vial's thread rib; the neck carries it. The outer cap carries no closure load at all.
// Stroke: 0–0.3 presses the outer cap down `pushTravel` (spring shortens, lugs mesh); 0.3–1 turns
// the outer cap 45° CCW (one lug pitch); the inner cap follows once the lug faces meet (backlash
// 12°) and rises on its thread. At rest the lugs are `gap` apart, so a turn without a push does
// nothing — set pushTravel below gap and the inner cap stays still while the outer turns.
// Click: none on opening, by design (clickAt null); the ramped lug backs ratchet on CLOSING —
// the ramps are real lofted geometry here, the closing click is stated, not animated.
// Helix ribs are 16-step staircases; the stair error (0.44 mm) stays under the 0.7 mm groove
// clearance. Both caps are sectioned at y=0; the shells stay put and only lugs and rib blocks turn.
// Moulding: an unscrewing core or a stripped thread for both caps, PL across the skirt bottom;
// the lugs pull straight in Z. No slide.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: .2, sPush: .3, pushTravel: 6, gap: 2.5, turnMax: 45, lugN: 8, lugSpan: 15, lugTip: 6, backlash: 12,
    lugH: 5, lugRi: 6, lugRo: 12.5, roofT: 2.5, bodyRo: 14, bodyRi: 11.5, bodyH: 14, shoulderT: 3, neckRo: 10, neckRi: 7.5,
    neckTop: 22, ribH: 2, ribT: 2.6, lead: 7, turns: 1.25, ribZ0: 6, steps: 16, capRo: 14.5, capBot: 4, capRibTurn: 1,
    outRo: 17, outBot: 10, springRo: 5.5, springRi: 4, wire: 1.5, coils: 3 };   // 2026-10-03: 1.5-mm wire (was 2: 6.0 mm solid, pressed to 5.8 at full turn)
  const clamp = x => Math.max(0, Math.min(1, x));
  const shell = (ro, ri, z0, h, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z0);
  const halfDisc = r => A.poly(Array.from({ length: 33 }, (_, i) => [r * Math.cos(i * PI / 32), r * Math.sin(i * PI / 32)]));
  const pol = (r, a) => [r * Math.cos(a * rad), r * Math.sin(a * rad)];
  // a lug: an annular-sector footprint lofted to a narrower one — the flat drive face stays, the back becomes a ramp
  const lug = (p, a0, spanA, a1, spanB, zA, zB) => A.loft([pol(p.lugRi, a0), pol(p.lugRo, a0), pol(p.lugRo, a0 + spanA), pol(p.lugRi, a0 + spanA)], zA,
    [pol(p.lugRi, a1), pol(p.lugRo, a1), pol(p.lugRo, a1 + spanB), pol(p.lugRi, a1 + spanB)], zB, true, true);
  // helix rib as a staircase of arc blocks: angle a (deg, world or cap frame) -> z on the helix
  const helix = (p, ro, ri, zAt, aFrom, aTo) => { const out = [], da = 360 / p.steps;
    for (let a = aFrom; a < aTo - 1e-6; a += da) out.push(A.extrude(A.arcSector(ro, ri, a * rad, (a + da * 1.15) * rad), p.ribT, zAt(a)));
    return out; };
  function derive(p) {
    const c = Math.max(.05, p.clr), push = p.pushTravel * clamp(p.s / p.sPush);
    const roofTop = p.neckTop + c + p.roofT, lugTipIn = roofTop + p.lugH;                // inner cap roof top, inner lug tips
    const outRoofBot0 = lugTipIn + p.gap + p.lugH, outRoofBot = outRoofBot0 - push;       // outer roof underside at rest / now
    const mesh = p.pushTravel - p.gap, meshNow = Math.max(0, push - p.gap);
    const contactDeg = p.backlash - (c / p.lugRo) / rad;                                 // faces meet with clr left at the lug's outer radius
    const phiOut = p.turnMax * clamp((p.s - p.sPush) / (1 - p.sPush));
    const engaged = meshNow > 0, phiIn = engaged ? Math.max(0, phiOut - contactDeg) : 0;
    const rise = p.lead * phiIn / 360, springLen = outRoofBot - roofTop - rise, solid = p.coils * p.wire;   // solid: the coils touching
    const engageAt = p.sPush * p.gap / p.pushTravel, driveAt = p.sPush + (1 - p.sPush) * contactDeg / p.turnMax;
    // thread: the cap rib clears the neck rib when its lowest block has risen above the neck's highest block
    const capRibBot = p.ribZ0 + p.lead / 2, neckRibTop = p.ribZ0 + p.lead * p.turns + p.ribT;
    const turnsToFree = (neckRibTop - capRibBot) / p.lead;
    const skirtHit = p.outBot - p.pushTravel - (p.shoulderT + c), tipHit = (outRoofBot0 - p.pushTravel - p.lugH) - (roofTop + c);
    return { c, push, roofTop, lugTipIn, outRoofBot, outRoofBot0, mesh, meshNow, phiOut, phiIn, rise, springLen, solid, engaged, engageAt, driveAt,
      contactDeg, turnsToFree, skirtHit, tipHit, overlapAt: null, clickAt: null, capRibBot };
  }
  function pieces(p, d) {
    const c = d.c, roofBot = p.neckTop + c, lp = 360 / p.lugN, lugA = k => 4 + lp * k, lugB = k => lugA(k) + lp - p.lugSpan - p.backlash;
    const keep = (a, span, phi) => (((a + span / 2 + phi) % 360) + 360) % 360 < 180;   // feature centre in the kept half after turning
    const turn = (g, phi) => g.rotateZ(phi * rad);
    const vial = [A.tube(p.bodyRo, p.bodyRi, p.bodyH, 0, 0, -p.bodyH), A.tube(p.bodyRo, p.neckRi, p.shoulderT, 0, 0, 0),
      A.tube(p.neckRo, p.neckRi, p.neckTop - p.shoulderT, 0, 0, p.shoulderT)];
    const thread = helix(p, p.neckRo + p.ribH, p.neckRo, a => p.ribZ0 + p.lead * a / 360, 0, 360 * p.turns);
    // inner cap: the sectioned shell stays put (a shell is round — only its cut would have turned); rib blocks and lugs turn with phiIn
    const inner = [shell(p.capRo, p.neckRo + p.ribH + c, p.capBot, roofBot - p.capBot), A.extrude(halfDisc(p.capRo), p.roofT, roofBot)];
    const da = 360 / p.steps;
    for (let a = 0; a < 360 - 1e-6; a += da) if (keep(a, da, d.phiIn))
      inner.push(turn(A.extrude(A.arcSector(p.neckRo + p.ribH, p.neckRo + c, a * rad, (a + da * 1.15) * rad), p.ribT, d.capRibBot + p.lead * a / 360), d.phiIn));
    for (let k = 0; k < p.lugN; k++) if (keep(lugA(k), p.lugSpan, d.phiIn)) inner.push(turn(lug(p, lugA(k), p.lugSpan, lugA(k), p.lugTip, d.roofTop, d.lugTipIn), d.phiIn));
    // outer cap: fixed sectioned shell and roof at rest height (`at` presses it down); lugs hang from the roof and turn with phiOut
    const orb = d.outRoofBot0, outer = [shell(p.outRo, p.capRo + c, p.outBot, orb - p.outBot), A.extrude(halfDisc(p.outRo), p.roofT, orb)];
    for (let k = 0; k < p.lugN; k++) if (keep(lugB(k), p.lugSpan, d.phiOut)) outer.push(turn(lug(p, lugB(k) + p.lugSpan - p.lugTip, p.lugTip, lugB(k), p.lugSpan, orb - p.lugH, orb), d.phiOut));
    const spring = []; const pitch = (d.springLen - p.wire) / (p.coils - 1);
    for (let i = 0; i < p.coils; i++) spring.push(A.tube(p.springRo, p.springRi, p.wire, 0, 0, d.roofTop + d.rise + i * pitch));
    return [
      { part: 1, tag: 'vial body and neck', geos: vial, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'outer cap — sectioned, drive lugs under the roof', geos: outer, at: [0, 0, -d.push], explode: [0, 0, p.outRo * 3] },
      { part: 3, tag: 'inner cap — sectioned, thread rib and top lugs', geos: inner, at: [0, 0, d.rise], stage: 2, jump: true, explode: [[0, 0, p.neckTop + 8], [-(p.outRo + 14), 0, 0]] },
      { part: 4, tag: 'thread rib on the vial neck, integral', geos: thread, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 5, tag: 'lift spring between the roofs, coil envelope', geos: spring, at: [0, 0, 0], stage: 1, explode: [[0, 0, p.outRo * 2.5], [p.outRo + 12, 0, 0]] }];
  }
  function elevation(svg, p, d) {
    const k = 4.2, X = x => 150 + x * k, Z = z => 232 - z * k, c = d.c;
    const rect = (x0, x1, z0, z1, tok) => `<rect x="${X(x0)}" y="${Z(z1)}" width="${(x1 - x0) * k}" height="${(z1 - z0) * k}" fill="var(${tok})"/>`;
    const both = (r0, r1, z0, z1, tok) => rect(r0, r1, z0, z1, tok) + rect(-r1, -r0, z0, z1, tok);
    const roofBot = p.neckTop + c, orb = d.outRoofBot, rz = d.rise, rib = p.neckRo + p.ribH;
    let ribs = ''; for (let t = 0; t <= p.turns + .01; t += .5) { const z = p.ribZ0 + p.lead * t; if (t <= p.turns) ribs += rect(t % 1 ? -rib : p.neckRo, t % 1 ? -p.neckRo : rib, z, z + p.ribT, '--p6'); }
    let caprib = ''; for (let t = 0; t <= p.capRibTurn + .01; t += .5) { const z = d.capRibBot + p.lead * t + rz; caprib += rect(t % 1 ? -rib : p.neckRo + c, t % 1 ? -p.neckRo - c : rib, z, z + p.ribT, '--p5'); }
    let coils = ''; const pitch = (d.springLen - p.wire) / (p.coils - 1); for (let i = 0; i < p.coils; i++) coils += both(p.springRi, p.springRo, d.roofTop + rz + i * pitch, d.roofTop + rz + i * pitch + p.wire, '--p1');
    svg.innerHTML = `${both(p.bodyRi, p.bodyRo, -p.bodyH, 0, '--p3')}${both(p.neckRi, p.bodyRo, 0, p.shoulderT, '--p3')}${both(p.neckRi, p.neckRo, p.shoulderT, p.neckTop, '--p3')}${ribs}
      ${both(rib + c, p.capRo, p.capBot + rz, roofBot + rz, '--p5')}${rect(-p.capRo, p.capRo, roofBot + rz, d.roofTop + rz, '--p5')}${caprib}${both(p.lugRi, p.lugRo, d.roofTop + rz, d.lugTipIn + rz, '--p5')}
      ${both(p.capRo + c, p.outRo, p.outBot - d.push, orb, '--p4')}${rect(-p.outRo, p.outRo, orb, orb + p.roofT, '--p4')}${both(p.lugRi, p.lugRo, orb - p.lugH, orb, '--p4')}${coils}
      <path d="M${X(0)} ${Z(orb + p.roofT + 9)} v14 m-4,-5 l4,5 l4,-5" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="6" y="14" font-size="10" fill="var(--ink)">SECTION · PUSH ↓ then TURN ↻ · lugs meet only when pressed</text>
      <text x="6" y="252" font-size="9" fill="var(--ink)">${p.s < d.engageAt ? 'lugs apart — a turn now does nothing' : p.s < d.driveAt ? (d.engaged ? 'lugs meshed, taking up backlash' : 'not pressed enough to mesh') : d.engaged ? 'DRIVING — inner cap turns and rises' : 'outer cap spinning free'} · mesh ${d.meshNow.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Push-and-turn child-resistant cap', eyebrow: 'design-library / latches / child-resistant-cap',
    blurb: 'A prescription-vial closure: an outer cap whose drive lugs only reach the inner cap\'s lugs when it is pressed down. Turning alone spins free; press and turn together, and the inner cap unscrews.',
    meta: [['Row', 'L3-04'], ['Exemplar', 'Rx vial push-and-turn'], ['Force', 'unknown']],
    how: [
      '<b>Two inputs.</b> The inner cap is threaded on the vial and holds the closure; the outer cap floats above it on a lift spring with its lugs a gap above the inner lugs. Press, and the lugs mesh; then turn, and the outer drives the inner. Either input alone does nothing.',
      '<b>Load.</b> Pulling the closure up is carried by the inner cap\'s thread rib on the underside of the vial\'s rib. The outer cap is not in that load path at all — it is only a handle.',
      '<b>Stroke.</b> 0–0.3 presses the outer cap down; 0.3–1 turns it 45° anticlockwise. The inner cap follows once the flat lug faces meet, and rises on the thread lead. Set the push travel below the lug gap and watch the outer cap turn while the inner stays put — that is the child-resistance.',
      '<b>Click.</b> None on opening, by design. The lug backs are ramped, so on closing the outer lugs ratchet over the inner ones — that is the click the row names, and it is real geometry here even though the stroke only opens.',
      '<b>Print.</b> Caps open-end down, ribs as staircase helices (16 steps a turn); the vial upright. Vial --p3 Overture red PETG, outer cap --p4 Overture white PETG, inner cap --p5 Overture green PETG, thread rib --p6 Overture black PETG (integral with the neck, coloured to name it), spring --p1 Anycubic grey PETG envelope.',
      '<b>Mould.</b> Both caps need an unscrewing core or a stripped thread; the lugs draw straight in Z. Parting line across the skirt bottom. No slide.'],
    public: { title: 'Child-resistant cap', eyebrow: 'Moraine Works / latches / push-and-turn cap',
      blurb: 'Two caps, one on the other. The outer one only drives the inner one while it is pressed down.',
      meta: [['Mechanism', 'push-to-engage drive lugs'], ['Parts', '2 caps + spring'], ['Force', 'unmeasured']],
      how: ['<b>Two inputs.</b> Press, and the drive lugs under the outer cap reach the lugs on top of the inner cap. Turn, and the inner cap unscrews. Turning without pressing spins the outer cap over a gap.',
        '<b>Load.</b> The closure is held by the inner cap\'s thread on the vial neck; the outer cap carries none of it.',
        '<b>Click.</b> None on opening. The lug backs are ramped, so closing ratchets with a click.',
        '<b>Stroke.</b> Press first, then a 45° turn. Lower the push travel below the lug gap and the inner cap stops following.',
        '<b>Making.</b> Threads need an unscrewing core; the lugs draw straight. Force is unmeasured.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Press to 0.3, then turn 45°. The inner cap follows only after the push has meshed the lugs.', affects: 'all' },
      { key: 'pushTravel', label: 'Push travel', min: 0, max: 7, step: .5, unit: ' mm', note: 'Below the lug gap the turn drives nothing. Too much bottoms the outer skirt on the shoulder.', affects: 'all' },
      { key: 'gap', label: 'Lug gap at rest', min: 0, max: 4, step: .5, unit: ' mm', note: 'Zero means the lugs mesh without pressing — not child-resistant.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Cap-to-neck, cap-to-cap, lug faces.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 300 260',
    readouts: (p, d) => [
      ['Two inputs', `push ${p.pushTravel} mm, then turn ${p.turnMax}°`, 'ok'],
      ['Lug gap at rest', p.gap <= 0 ? 'MESHED AT REST — not child-resistant' : `${p.gap.toFixed(1)} mm · a turn alone drives nothing`, p.gap <= 0 ? 'warn' : 'ok'],
      ['Lug mesh when pressed', d.mesh <= 0 ? 'NONE — turning does nothing' : `${d.mesh.toFixed(1)} mm`, d.mesh <= 0 ? 'warn' : 'ok'],
      ['Drive', p.s < d.engageAt ? 'lugs apart' : p.s < d.driveAt ? (d.engaged ? 'meshed, taking up backlash' : 'not meshed') : d.engaged ? `ENGAGED — inner cap turned ${d.phiIn.toFixed(0)}°, up ${d.rise.toFixed(2)} mm` : 'outer cap spinning free', 'ok'],
      ['Click', 'no click on opening — by design; ramped lug backs ratchet on closing', 'ok'],
      ['Thread still holding', `${d.turnsToFree.toFixed(2)} turns to free — beyond this stroke`, 'ok'],
      ['Outer skirt vs shoulder', d.skirtHit < 0 ? 'BOTTOMS on the shoulder' : `${d.skirtHit.toFixed(1)} mm spare`, d.skirtHit < 0 ? 'warn' : 'ok'],
      ['Outer lug tips vs inner roof', d.tipHit < 0 ? 'HITS the inner roof' : `${d.tipHit.toFixed(1)} mm spare`, d.tipHit < 0 ? 'warn' : 'ok'],
      ['Spring length', `${d.springLen.toFixed(1)} mm, solid at ${d.solid.toFixed(1)}, rate unknown` + (d.springLen < d.solid + .2 ? ' — PRESSED SOLID' : ''), d.springLen < d.solid + .2 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']],
    works: { touch: [['inner cap', 'thread rib']], moves: ['outer cap', 'lift spring'], stays: ['vial body', 'thread rib'] },
    parts: [{ n: 1, name: 'Vial body and neck', tok: '--p3' }, { n: 2, name: 'Outer cap, sectioned', tok: '--p4' },
      { n: 3, name: 'Inner threaded cap, sectioned', tok: '--p5' }, { n: 4, name: 'Thread rib on the neck, integral', tok: '--p6' },
      { n: 5, name: 'Lift spring', tok: '--p1' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 12], span: 64, theta: -1.15, phi: 0.92 }
  });
})();
