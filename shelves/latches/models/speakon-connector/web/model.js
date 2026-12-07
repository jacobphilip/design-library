// L3-12 — Speakon, Neutrik NL2/NL4 vocabulary; Grok R3-07. Coupon ~1.3× a real NL4; contacts omitted (bought).
// Load: a pull on the cable is +Z on the plug → two lugs on the plug → the UPPER wall of the socket's L-runs → socket wall → chassis flange. That is the axial hold.
// The latch finger holds nothing axially: it stops the plug UN-TURNING. Finger in notch → notch side wall → socket. The two holds are different parts, on purpose.
// Click: L5-04 — a sprung finger dropping into a hole. The finger SLIDES axially in a pocket on the plug shell, spring-pushed forward; it rides the socket rim
// during the turn and drops into the notch when it arrives. The thumb tab is the same part, pulled back to release. No flexure anywhere.
// Stroke: 0 locked; 0→.3 tab pulled back, finger out of the notch (clickAt .3); .3→.7 plug turned back 30°, finger riding the rim; .7→1 plug pulled out 14 mm
// (overlapAt .7 — the lugs reach the axial entries and the axial hold is gone); the finger springs forward again as the plug leaves.
// Defaults: notch 4 deep, turn 30°, clr .20; spring pocket 8 mm, 3.7 at full retraction. Warns: notch shallower than the clearance, spring crushed, lug band vs run band.
// No section: every working surface here is on the OUTSIDE of the shells — the L-slots are through-cuts with the lugs visible in them, the pocket is open
// radially, the notch is open at the rim. A cut would show only the empty bore. Camera looks at the latch side.
// Moulding (INDEX: shell mouldable, latch separate): plug shell draws along its axis with the pocket open-shut; the socket's L-run is an internal undercut — side action or a two-part cup.
(function () {
  const A = Atlas, D2R = Math.PI / 180, TAU = 2 * Math.PI;
  const P = { s: 0, clr: .2, Rb: 11, wall: 2.5, H: 24.5, floor: 2.5, flange: 30, flT: 2.5, Rp: 10.8, pkDepth: 3, pkZ0: 25, pkZ1: 46, plugZ0: 6, plugZ1: 48,
    lugA: 50, lugZ: 12, lugW: 3, lugH: 3, turn: 30, nd: 4, fw: 5, fingerT: 2.3, barL: 12, barZ: 26, tabL: 3, springR: 1.4, pull: 14, boot: 8, bore: 6 };
  function derive(p) {
    const c = Math.max(.05, p.clr), Ro = p.Rb + p.wall, pkR = p.Rp - p.pkDepth, d = { c, Ro, pkR, clickAt: .3, overlapAt: .7 };
    d.hf = p.fw / 2 / p.Rb; d.hn = d.hf + c / p.Rb; d.hl = (p.lugW / 2 + c) / p.Rb; d.hlug = p.lugW / 2 / p.Rb;
    d.hb = 2.5 / (pkR + p.pkDepth / 2); d.hp = d.hb + c / pkR;
    const xsMax = p.nd + .3, rotMax = p.turn * D2R;
    if (p.s < .3) { d.xs = xsMax * p.s / .3; d.rot = 0; d.lift = 0; }
    else if (p.s < .7) { d.xs = xsMax; d.rot = rotMax * (p.s - .3) / .4; d.lift = 0; }
    else { const u = (p.s - .7) / .3; d.xs = xsMax * (1 - u); d.rot = rotMax; d.lift = p.pull * u; }
    d.fingerZ = p.H - p.nd + c + d.xs + d.lift;                                        // finger's bottom face, world
    d.springLen = (p.pkZ1 - c) - (p.barZ + p.barL + d.xs + c);
    d.springFree = (p.pkZ1 - c) - (p.barZ + p.barL + c);
    d.noClick = p.nd < 2 * c; d.springCrushed = d.springFree - xsMax < 1; d.rimGap = d.fingerZ - p.H;
    d.lugClear = p.H - (p.lugZ + p.lugH / 2 + c);                                     // wall left above the run — the axial hold
    return d;
  }
  function socketGeos(p, d) {                              // cup wall as sectors that miss two L-slots and the finger notch; floor; square flange
    const H = p.H, zLo = p.lugZ - p.lugH / 2 - d.c, zHi = p.lugZ + p.lugH / 2 + d.c, turn = p.turn * D2R, out = [];
    const feats = [{ k: 'notch', a0: -d.hn, a1: d.hn }];
    for (const base of [p.lugA * D2R, p.lugA * D2R + Math.PI]) feats.push({ k: 'run', a0: base - d.hl, a1: base + turn + d.hl }, { k: 'entry', a0: base + turn - d.hl, a1: base + turn + d.hl });
    const cuts = [0, TAU]; feats.forEach(f => cuts.push(f.a0, f.a1)); const B = cuts.map(a => (a + TAU) % TAU).concat([TAU]).sort((u, v) => u - v);
    const wallSec = (u, v, z0, z1) => { if (z1 - z0 > 1e-6 && v - u > 1e-6) out.push(A.extrude(A.arcSector(d.Ro, p.Rb, u, v), z1 - z0, z0)); };
    const inF = (m, f) => { const r = ((m - f.a0) % TAU + TAU) % TAU; return r <= ((f.a1 - f.a0) % TAU + TAU) % TAU; };
    for (let i = 1; i < B.length; i++) {
      const u = B[i - 1], v = B[i], m = (u + v) / 2, F = feats.filter(f => inF(m, f)).map(f => f.k);
      if (F.includes('entry')) wallSec(u, v, 0, zLo);
      else if (F.includes('run')) { wallSec(u, v, 0, zLo); wallSec(u, v, zHi, H); }
      else if (F.includes('notch')) wallSec(u, v, 0, H - p.nd);
      else wallSec(u, v, 0, H);
    }
    const fl = A.rrect(p.flange, p.flange, 3); fl.holes.push(A.circ(d.Ro + .05));
    out.push(A.extrude(A.disc(p.Rb + .05), p.floor, 0), A.extrude(fl, p.flT, H - p.flT - 2));
    return out;
  }
  function pieces(p, d) {
    const c = d.c, z = p.plugZ0 + d.lift, sec = (ro, ri, a0, a1, h, z0) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z0);
    const shell = [A.tube(p.Rp, p.bore, p.pkZ0 - p.plugZ0, 0, 0, p.plugZ0), sec(p.Rp, d.pkR, d.hp, TAU - d.hp, p.pkZ1 - p.pkZ0, p.pkZ0),   // hollow: the contact insert lives in the bore
      A.tube(d.pkR, p.bore, p.pkZ1 - p.pkZ0, 0, 0, p.pkZ0), A.tube(p.Rp, p.bore, p.plugZ1 - p.pkZ1, 0, 0, p.pkZ1), A.tube(6, 3, p.boot, 0, 0, p.plugZ1)];
    const bz = p.barZ + d.xs, slider = [sec(p.Rp - c, d.pkR + c, -d.hb, d.hb, p.barL, bz),
      sec(p.Rp + p.fingerT + .2, p.Rp + c, -d.hf, d.hf, bz - (p.H - p.nd + c + d.xs), p.H - p.nd + c + d.xs),
      sec(p.Rp + p.fingerT + .2, d.pkR + c, -d.hf, d.hf, 3, bz), sec(p.Rp + p.fingerT + .4, d.pkR + c, -d.hb, d.hb, p.tabL, bz + p.barL - p.tabL)];
    const lugs = [0, Math.PI].map(k => sec(p.Rp + p.fingerT + .2, p.Rp + c, p.lugA * D2R + k - d.hlug, p.lugA * D2R + k + d.hlug, p.lugH, p.lugZ - p.lugH / 2));
    const spring = A.cyl(p.springR, p.springR, d.springLen, d.pkR + p.pkDepth / 2, 0, bz + p.barL + c);
    const rotZ = g => g.rotateZ(d.rot), up = g => g.translate(0, 0, d.lift);
    [...shell, ...slider, ...lugs, spring].forEach(rotZ); [...shell, ...slider, ...lugs, spring].forEach(up);
    return [
      { part: 1, tag: 'plug shell with latch pocket', geos: shell, at: [0, 0, 0], stage: 2, jump: true, explode: [0, 0, 40] },
      { part: 2, tag: 'latch slider — finger + thumb tab (actuator)', geos: slider, at: [0, 0, 0], stage: 1, explode: [[0, 0, 6], [16, 0, 0]] },
      { part: 3, tag: 'bayonet lugs (catch)', geos: lugs, at: [0, 0, 0], stage: 2, jump: true, explode: [0, 0, 40] },
      { part: 4, tag: 'chassis socket with L-slots and notch (keeper)', geos: socketGeos(p, d), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 5, tag: 'latch spring', geos: [spring], at: [0, 0, 0], explode: [24, 0, 0] }];
  }
  function elevation(svg, p, d) {                           // socket wall unrolled: angle across, z up; lugs and finger where they are now
    const kx = 300 / 360, kz = 7, X = a => 20 + ((a % 360) + 360) % 360 * kx, Z = z => 215 - z * kz, H = p.H, zLo = p.lugZ - p.lugH / 2 - d.c, zHi = p.lugZ + p.lugH / 2 + d.c;
    const rect = (a0, a1, z0, z1, tok) => `<rect x="${X(a0)}" y="${Z(z1)}" width="${(a1 - a0) * kx}" height="${(z1 - z0) * kz}" fill="var(${tok})"/>`;
    let s = rect(0, 360, 0, H, '--p6'), hl = d.hl / D2R;
    for (const base of [p.lugA, p.lugA + 180]) s += rect(base - hl, base + p.turn + hl, zLo, zHi, '--stage') + rect(base + p.turn - hl, base + p.turn + hl, zLo, H + 1, '--stage')
      + rect(base + d.rot / D2R - d.hlug / D2R, base + d.rot / D2R + d.hlug / D2R, p.lugZ - p.lugH / 2 + d.lift, p.lugZ + p.lugH / 2 + d.lift, '--p5');
    s += rect(360 - d.hn / D2R, 360, H - p.nd, H + 1, '--stage') + rect(0, d.hn / D2R, H - p.nd, H + 1, '--stage');
    const fa = d.rot / D2R, fh = d.hf / D2R; s += (fa - fh < 0 ? rect(360 + fa - fh, 360, d.fingerZ, d.fingerZ + 5, '--p4') : '') + rect(Math.max(0, fa - fh), fa + fh, d.fingerZ, d.fingerZ + 5, '--p4');
    svg.innerHTML = s + `<path d="M${X(180)} ${Z(H + 3)} v${-4 * kz} m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>` +
      `<text x="8" y="14" font-size="9" fill="var(--ink)">SOCKET WALL UNROLLED · angle → · rim at top · lugs in the L-runs carry the pull; the finger in its notch stops the turn</text>` +
      `<text x="8" y="240" font-size="9" fill="var(--ink)">${state(p, d)} · plug turned ${(d.rot / D2R).toFixed(0)}° · finger ${d.rimGap >= 0 ? d.rimGap.toFixed(1) + ' mm above the rim' : (-d.rimGap).toFixed(1) + ' mm into the notch'}</text>`;
  }
  const state = (p, d) => p.s === 0 ? 'LOCKED · finger in the notch · lugs under the run' : p.s < .3 ? 'thumb tab pulled back · finger lifting out'
    : Math.abs(p.s - .3) < .01 ? 'CLICK LET GO · finger on the rim' : p.s < .7 ? 'turning back · finger riding the rim · lugs in the run' : p.s < 1 ? 'pulling out · lugs up the entry · finger springing forward' : 'RELEASED · plug clear';
  Atlas.run({
    title: 'Speakon connector', eyebrow: 'design-library / latches / speakon-connector',
    blurb: 'A Speakon plug in its chassis socket: two lugs turn under L-runs to take the pull, and a sprung latch finger on the plug drops into a notch in the socket rim to stop it turning back. The thumb tab is the finger.',
    meta: [['Row', 'L3-12'], ['Exemplar', 'Neutrik NL2/NL4'], ['Force', 'unknown']],
    how: [
      '<b>What it is.</b> The plug pushes in with its lugs in the socket\'s axial entries and turns 30°; the lugs run under the L-runs and that is what holds the cable pull. A latch slider on the plug shell, spring-pushed forward, rides the socket rim during the turn and drops into a notch as it arrives. The notch stops the plug un-turning.',
      '<b>Stroke.</b> 0 is locked. 0 to 0.3 pulls the thumb tab back against the spring and lifts the finger out of the notch — the detent letting go. 0.3 to 0.7 turns the plug back with the finger riding the rim. 0.7 to 1 pulls the plug out; the lugs climb the entries and the finger springs forward again.',
      '<b>Two holds, two parts.</b> The lugs (green) carry the axial load into the run\'s upper wall. The finger (orange) carries none of it; it only stops rotation. Confusing the two is the usual mistake with this connector, so they are separate colours here.',
      '<b>What is drawn.</b> No section: the L-slots are through-cuts with the lugs visible in them, the pocket is open on the outside of the shell, the notch is open at the rim. Contacts are omitted. The spring is a cylinder whose length tracks the tab; rate unknown.',
      '<b>Print.</b> Plug shell --p3 Overture red PETG; slider --p4 Overture white PETG; lugs --p5 Overture green PETG (moulded with the shell in production, separate here to show the load path); socket --p6 Overture black PETG; spring --p1 Anycubic grey PETG. Socket on its flange, plug on its back, slider on its side.'],
    public: {
      title: 'Speakon connector', eyebrow: 'Moraine Works / latches / Speakon',
      blurb: 'The loudspeaker connector: push, turn, and a sprung finger drops into a notch so it cannot turn back. Two lugs, not the finger, carry the pull.',
      meta: [['Mechanism', 'bayonet lugs + sprung latch finger'], ['Force', 'unmeasured']],
      how: [
        '<b>Two holds.</b> The lugs turn under L-runs in the socket wall and take the cable pull. The latch finger drops into a notch in the rim and only stops the plug turning back. They are different parts and different colours here.',
        '<b>Stroke.</b> Pull the thumb tab back to lift the finger out of the notch, turn the plug back, pull it out. The finger rides the rim during the turn and springs forward once the plug is clear.',
        '<b>The click.</b> A sprung finger dropping into a hole — it fires when the turn brings the finger over the notch, which is after the lugs are under the runs.',
        '<b>What you are looking at.</b> Everything that works is on the outside of the shells, so nothing is cut away: the slots are through-cuts and the latch pocket is open. Contacts are not modelled.',
        '<b>Making it.</b> The plug shell and the slider draw straight; the socket\'s L-run is an internal undercut and wants a side action or a two-part cup.']
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 locked; 1 pulled out', min: 0, max: 1, step: .01, note: 'Pull the tab, turn back 30°, pull out.', affects: 'all' },
      { key: 'nd', label: 'Notch depth', min: 0, max: 6, step: .25, unit: ' mm', note: 'How far the finger drops. Zero is no detent: the plug can turn back on its own.', affects: 'all' },
      { key: 'turn', label: 'Lock turn', min: 20, max: 45, step: 1, unit: '°', note: 'Length of the L-run. The finger rides the rim for exactly this arc.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Lug in slot, finger in notch, slider in pocket, plug in bore.', affects: 'all' }],
    derive,
    readouts: (p, d) => [
      ['Click vs overlap', `finger lets go at ${d.clickAt.toFixed(2)}, lugs hold until ${d.overlapAt.toFixed(2)}`, 'ok'],
      ['Detent', d.noClick ? 'NO CLICK — notch shallower than the clearance' : state(p, d), d.noClick ? 'warn' : 'ok'],
      ['Axial hold', `lugs under ${d.lugClear.toFixed(1)} mm of wall above the run · the finger carries none of the pull`, d.lugClear < 2 ? 'warn' : 'ok'],
      ['Finger', d.rimGap >= 0 ? `${d.rimGap.toFixed(2)} mm above the rim` : `${(-d.rimGap).toFixed(2)} mm into the notch`, 'ok'],
      ['Latch spring', `${d.springLen.toFixed(1)} mm of ${d.springFree.toFixed(1)} free · rate unknown`, d.springCrushed ? 'warn' : 'ok'],
      ['Plug turn', `${(d.rot / D2R).toFixed(0)}° of ${p.turn}°`, 'ok'],
      ['Fit per face', `${d.c.toFixed(2)} mm`, 'ok']],
    works: { touch: [['bayonet lugs', 'chassis socket'], ['latch slider', 'chassis socket']], moves: ['plug shell', 'latch slider', 'bayonet lugs', 'latch spring'], stays: ['chassis socket'] },
    parts: [
      { n: 1, name: 'Plug shell with latch pocket', tok: '--p3' },
      { n: 2, name: 'Latch slider — finger and thumb tab', tok: '--p4' },
      { n: 3, name: 'Bayonet lugs', tok: '--p5', qty: 2 },
      { n: 4, name: 'Chassis socket', tok: '--p6' },
      { n: 5, name: 'Latch spring', tok: '--p1' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    pieces, view: { center: [2, 0, 22], span: 60, theta: .6, phi: 1.2 }, elevation, elevationBox: '0 0 340 250'
  });
})();
