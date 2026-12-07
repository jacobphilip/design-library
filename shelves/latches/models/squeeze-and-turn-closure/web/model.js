// L3-05 — squeeze-and-turn closure; two-piece household-cleaner cap. Coupon, not a teardown.
// Two inputs, and NEITHER ALONE DOES ANYTHING. An outer shell with two flexible pads sits over an inner
// threaded closure carrying a ring of 12 sawtooth castellations. Each pad has an inward tab. At rest the tab
// reaches only the RAMP zone of the teeth, so an opening turn rides it up a ramp and drops it into the next
// slot — it ratchets, clicks, and the closure never moves. Squeeze the pads and the tab goes down past the
// ramp root into the slot, where its leading side face meets the 1.2 mm ROOT STEP of the next tooth (after
// `free`, the slot's slack): now the turn drives the closure and it unscrews. Tightening always drives — the
// tab's trailing face meets the steep drop face — and that is where it rests at s=0, bearing on that face.
// ⚠ NOT the ovalising cap (L2-18): there the squeeze deforms the shell to clear a bead; here it positions a tab.
// SECTION (round 2, 2026-09-23 — HARD.md H-03): a STEPPED section in the WORLD frame. The back half (y ≥ 0)
// is cut at y=0 full height; the front half is cut down to zStep, 1.5 mm above the teeth, so the tooth ring
// and both tabs are seen in plan riding the teeth. The two pads stand through that cut (a broken-out panel)
// so the squeeze can be seen. Pads start at the cut ends (0° and 180°) and turn with the shell. Round 1 kept
// a y-section with one pad mid-arc, behind the closure for the whole stroke: 0.00 % of the frame.
// Thread and the shell's retaining bead omitted; the closure rises lead·φ/2π once driven. Ratchet lift is a
// rigid radial move of the pad (a real pad bends about its top edge; the tab's travel is what is drawn).
// Controls: s and sq MOVE parts (rigid); d0 and travel are DIMENSIONS and rebuild the tab. clickAt 0.82 =
// overlapAt at defaults (first drop), no false click. Mould: shell stripped (Mr), the pads are slots in the
// skirt, no side action; closure 2-plate, castellations on the parting line. Force unknown.
(function () {
  const A = Atlas, PUB = A.public, D2R = Math.PI / 180;
  const P = { s: 0, sq: 0, clr: 0.20, d0: 1.4, travel: 1.4, turn: 36, lead: 8, rTip: 20, rRoot: 18.2, rSk: 17,
    zT0: 4, hT: 5, tabW: 4, pitch: 30, ramp: 8, flat: 6, rShI: 20.5, rShO: 23, zStep: 10.5 };
  const ZSH = 21.4;                                                   // underside of the shell's top disc
  const clamp = x => Math.max(0, Math.min(1, x)), mod = (x, m) => ((x % m) + m) % m;
  function rTooth(p, a0, th) {                                        // outer radius of tooth material at plan angle th (deg)
    const u = mod(th - a0, p.pitch);
    return u < p.ramp ? p.rRoot + (p.rTip - p.rRoot) * u / p.ramp : u < p.ramp + p.flat ? p.rTip : p.rSk;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), phi = p.s * p.turn;
    const hw = (p.tabW / 2) / (p.rTip - 1) / D2R;                     // tab half-width as an angle, set at r = rTip - 1
    const cAng = c / p.rTip / D2R;                                    // clr as an angle at the tooth tip
    const rRest = p.rTip - p.d0, rSq = rRest - p.sq * p.travel;       // tab radius unsqueezed / squeezed, before any ramp lift
    const drive = rSq <= p.rRoot - 0.3;
    // a0: tooth k's root step is at a0 + k·pitch. Chosen so a steep drop face sits clr behind the tab's trailing
    // edge at s=0 — where the last closing turn left it. Derived, not tuned: it follows tabW and clr.
    const a0 = mod(-(hw + p.ramp + p.flat + cAng), p.pitch);
    const free = p.pitch - p.ramp - p.flat - 2 * hw - 2 * cAng;       // slot minus tab: dead turn before a squeezed tab meets the next root step
    const off = drive ? Math.max(0, phi - free) : 0;                  // the closure's own rotation (world)
    const ang = phi, tAng = ang - off;                                // right pad (world; left is +180) · tab angle relative to the teeth
    let need = p.rSk; for (let t = -hw; t < hw; t += 0.25) need = Math.max(need, rTooth(p, a0, tAng + t));
    need = Math.max(need, rTooth(p, a0, tAng + hw));
    const deflect = drive ? 0 : Math.max(0, need + c - rSq);          // ramp lift: the tab rides clr above the highest tooth under it
    const rIn = rSq + deflect, u = rRest - rIn;                       // tab's inner radius · pad's inward move (negative = lifted out)
    const rise = p.lead * off / 360, clickAt = clamp((p.pitch - cAng) / p.turn);
    return { c, phi, hw, cAng, rRest, rSq, drive, a0, free, off, ang, tAng, need, deflect, u, rIn, rise, clickAt, overlapAt: clickAt, falseClick: false,
      depth: p.rTip - rIn, restBelowRoot: rRest <= p.rRoot, bottom: rRest - p.travel < p.rSk + c, ratchetLifted: deflect > 0.05 };
  }
  const arc = (r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D2R; o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  const sector = (r1, r2, a0, a1, z, h) => { const n = Math.max(3, Math.round((a1 - a0) / 4)); return A.extrude(A.poly(arc(r2, a0, a1, n).concat(arc(r1, a1, a0, n))), h, z); };
  const halfDisc = (r, z, h) => A.extrude(A.poly(arc(r, 0, 180, 40)), h, z);
  const disc = (r, z, h) => A.extrude(A.poly(arc(r, 0, 360, 80).slice(0, -1)), h, z);
  function split(a, b) {                                              // arc [a,b] cut by the world plane y=0 → [lo, hi, back]; back = the y ≥ 0 half, kept full height
    const o = []; let x = a;
    while (x < b - 0.3) { const nx = Math.min(b, x + 180 - mod(x, 180)); if (nx - x > 0.3) o.push([x, nx, mod((x + nx) / 2, 360) < 180]); x = nx; }
    return o;
  }
  const toothGeo = (p, a) => A.extrude(A.poly([[p.rSk, a], [p.rRoot, a], [p.rTip, a + p.ramp], [p.rTip, a + p.ramp + p.flat], [p.rSk, a + p.ramp + p.flat]]
    .map(([r, th]) => [r * Math.cos(th * D2R), r * Math.sin(th * D2R)])), p.hT, p.zT0);
  function pieces(p, d) {
    const rise = d.rise, zP0 = p.zT0 + p.hT + 0.3;                    // pad panel starts 0.3 above the tooth tops; the tab is its foot
    const teeth = []; for (let k = 0; k < Math.round(360 / p.pitch); k++) teeth.push(toothGeo(p, d.a0 + k * p.pitch + d.off));
    const pads = [d.ang, d.ang + 180], skirt = [];
    for (const [a, b] of [[pads[0] + 20, pads[1] - 20], [pads[1] + 20, pads[0] + 340]])                 // the skirt between the two pad windows
      for (const [lo, hi, back] of split(a, b)) skirt.push(sector(p.rShI, p.rShO, lo, hi, 1, back ? ZSH - 1 : p.zStep - 1 - rise));
    const pad = (g, name) => { const ca = Math.cos(g * D2R), sa = Math.sin(g * D2R);
      return { part: 4, tag: `pad and tab, ${name} / catch`, at: [-d.u * ca, -d.u * sa, rise], explode: [0, 0, 48],
        geos: [sector(p.rShI, p.rShO, g - 18, g + 18, zP0, ZSH - 0.15 - zP0), sector(d.rRest, p.rShO, g - d.hw, g + d.hw, p.zT0 + 0.2, zP0 - p.zT0 - 0.2)] }; };
    return [
      { part: 1, tag: 'bottle neck / body', geos: [sector(11, 14, 0, 180, 0, 18), sector(11, 14, 180, 360, 0, p.zStep), disc(24, -3, 3)], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'inner closure with castellations / keeper', at: [0, 0, rise], explode: [0, 0, 22],
        geos: [sector(14.3, p.rSk, 0, 180, 2, 16.2), halfDisc(p.rSk, 18.2, 3), sector(14.3, p.rSk, 180, 360, 2, p.zStep - 2 - rise), ...teeth] },
      { part: 3, tag: 'outer shell with pad windows / actuator', geos: [...skirt, halfDisc(p.rShO, ZSH, 3)], at: [0, 0, rise], explode: [0, 0, 48] },
      pad(pads[0], 'right'), pad(pads[1], 'left')
    ];
  }
  function elevation(svg, p, d) {
    const k = 3.3, X = x => 160 + x * k, Y = y => 104 - y * k, pt = (r, t) => [r * Math.cos(t * D2R), r * Math.sin(t * D2R)];
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const ring = (r, tok) => `<circle cx="160" cy="104" r="${r * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    let b = ring(p.rShO, '--p4') + ring(p.rShI, '--stage') + ring(p.rSk, '--p6') + ring(14, '--p3') + ring(11, '--stage');
    for (let q = 0; q < Math.round(360 / p.pitch); q++) { const a = d.a0 + q * p.pitch + d.off;
      b += poly([[p.rSk, a], [p.rRoot, a], [p.rTip, a + p.ramp], [p.rTip, a + p.ramp + p.flat], [p.rSk, a + p.ramp + p.flat]].map(([r, t]) => pt(r, t)), '--p6'); }
    for (const g of [d.ang, d.ang + 180]) { const ca = Math.cos(g * D2R), sa = Math.sin(g * D2R), sh = ([x, y]) => [x - d.u * ca, y - d.u * sa];
      b += poly(arc(p.rShO, g - 18, g + 18, 9).concat(arc(p.rShI, g + 18, g - 18, 9)).map(sh), '--p5');
      b += poly([pt(d.rRest, g - d.hw), pt(p.rShO, g - d.hw), pt(p.rShO, g + d.hw), pt(d.rRest, g + d.hw)].map(sh), '--p5'); }
    svg.setAttribute('viewBox', '0 0 320 200');
    svg.innerHTML = `${b}<line x1="${X(-26)}" y1="${Y(0)}" x2="${X(26)}" y2="${Y(0)}" stroke="var(--ink)" stroke-dasharray="2 2"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XY plan at the teeth · teeth on the closure · tabs on the pads · 3D: front half (below the line) cut at z=${p.zStep}</text>
      <text x="8" y="192" font-size="9" fill="var(--ink)">${d.drive ? 'DRIVE — tab under the ramp root' + (d.off > 0 ? ', turning the closure' : ', ' + d.free.toFixed(1) + '° of slack first') : (d.ratchetLifted ? 'RATCHET — tab riding a tooth, pad lifted ' + d.deflect.toFixed(2) + ' mm' : 'RATCHET — tab in a slot')} · tab in ${d.depth.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Squeeze-and-turn closure', eyebrow: 'design-library / latches / squeeze-and-turn-closure',
    blurb: 'An outer shell rides on an inner threaded closure. Its pads carry tabs that ratchet over the closure\'s castellations until squeezed down past the ramp root — then, and only then, a turn drives the closure open.',
    meta: [['Row', 'L3-05'], ['Exemplar', 'household-cleaner CR cap, two-piece'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> Torque, not tension. Opening torque on the shell goes tab side-face → root step of a castellation → closure → thread. Unsqueezed, the tab only reaches the ramp zone, so that path does not exist: the ramp lifts the tab and the shell spins. Closing torque always drives — the tab meets the steep drop face, and at s=0 it is resting against that face.',
      '<b>Stroke.</b> Turn is the stroke (' + P.turn + '° at s=1, not a multiple of the ' + P.pitch + '° pitch so the three strip frames differ). With Squeeze at 0 the shell turns and the closure stays: the tab climbs a ramp, the pad lifts, and it drops into the next slot. With Squeeze at 1 the tab is ' + (P.rTip - P.d0 - P.travel).toFixed(1) + ' mm from the axis, under the ' + P.rRoot + ' mm ramp root; after a few degrees of slack it meets a root step and the closure turns and rises with the shell.',
      '<b>Click.</b> The ratchet drop, only when unsqueezed — clickAt is the first slot the tab falls into. Driving has no click; a real cap adds a thread-end stop.',
      '<b>Distinguish.</b> The ovalising cap (L2-18) squeezes to deform a shell past a bead. This one squeezes to position a tab, and it is the second input — the turn — that does the work. Neither alone does anything.',
      '<b>Mould.</b> Shell: stripped (Mr), the pads are two slots in the skirt with the tab on the pad, no side action. Closure: two-plate, castellations on the parting line, thread on a collapsing core or unscrewed.',
      '<b>Print.</b> Shell open end down; the tab\'s underside is an overhang the width of the tab. Closure open end down, teeth are clean. Force unmeasured.',
      '<b>Colour and the cut.</b> Neck --p3; closure with its castellations --p6 (keeper); shell --p4 (actuator); the pads with their tabs --p5 (catch). For a bench print: neck in white PETG, closure green, shell red, pads clear. The pad is a separate piece so it can move; on the moulding it is the shell. The back half is a plain section; the front half is cut down to just above the teeth so the tabs are seen riding the tooth ring in plan, and the pads stand through that cut so the squeeze is visible.'
    ],
    public: {
      title: 'Squeeze-and-turn closure', eyebrow: 'Moraine Works / latches / squeeze-and-turn closure',
      blurb: 'Squeeze the two pads and turn: the pads push tabs down into slots so the turn can drive the cap. Turned without the squeeze it just clicks round.',
      meta: [['Catch', 'tab in a castellation slot'], ['Release', 'squeeze, then turn'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A child-resistant cap for cleaners and chemicals. An outer shell spins freely on the real cap unless two things happen at once.',
        '<b>How it works.</b> The inner cap has a ring of sawtooth teeth. The shell\'s pads carry tabs that, at rest, only reach the sloped part of the teeth — turn it and they click over. Squeeze the pads and the tabs drop into the slots, where a square face stops them: now the turn carries the inner cap.',
        '<b>Try it.</b> Turn with Squeeze at 0: the shell turns, the cap stays, the tab lifts over a tooth and clicks into the next slot. Set Squeeze to 1 and turn: the teeth turn with the pads and the cap rises.',
        '<b>Reading the cut.</b> The back half is sliced through the middle; the front half is cut down to just above the teeth, so you look down on the tooth ring with the two tabs riding it. The pads are left standing so you can see them move.',
        '<b>Making it.</b> The shell strips straight off its core with the pads as slots; the inner cap is a two-plate part. This model omits the thread and the bead that keeps the shell on.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — turn', min: 0, max: 1, step: 0.01, note: 'Turns the shell ' + P.turn + '° to open. Drives the closure only if Squeeze is in.', affects: 'all' },
      { key: 'sq', label: 'Squeeze', min: 0, max: 1, step: 0.05, note: 'Pushes the pads in. The tab must get under the ramp root before a turn does anything.', affects: 'all' },
      { key: 'd0', label: 'Tab engagement at rest', min: 0.4, max: 2.2, step: 0.1, unit: ' mm', note: 'How far the tab reaches into the teeth unsqueezed. Past the ramp root it opens without a squeeze.', affects: 'all' },
      { key: 'travel', label: 'Pad travel', min: 1, max: 2.6, step: 0.1, unit: ' mm', note: 'Squeeze stroke. Too much and the tab bottoms on the closure skirt.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 320 200',
    readouts: (p, d) => [
      ['Tab reach', d.depth.toFixed(2) + ' mm into a ' + (p.rTip - p.rSk).toFixed(1) + ' mm tooth · ramp root at ' + (p.rTip - p.rRoot).toFixed(1), 'ok'],
      ['Mode', d.drive ? 'DRIVE — turn opens the closure' : (p.sq > 0 ? 'squeeze short — still ratchets' : 'RATCHET — shell clicks round, closure stays'), 'ok'],
      ['Closure turn / lift', d.off.toFixed(1) + '° · ' + d.rise.toFixed(2) + ' mm off its seat' + (d.drive ? ' · ' + d.free.toFixed(1) + '° slack before pick-up' : ''), 'ok'],
      ['Click vs overlap', 'ratchet: click ' + d.clickAt.toFixed(2) + ' / overlap ' + d.overlapAt.toFixed(2), 'ok'],
      ['Ratchet', d.drive ? 'driving — no click' : (Math.abs(p.s - d.clickAt) < 0.015 ? 'CLICK — tab dropping into the next slot' : (d.ratchetLifted ? 'tab lifted ' + d.deflect.toFixed(2) + ' mm on a tooth' : 'tab in a slot')), 'ok'],
      ['Rest tab vs ramp root', d.restBelowRoot ? 'UNDER the root — opens without a squeeze' : (p.rRoot - d.rRest).toFixed(2) + ' mm above', d.restBelowRoot ? 'warn' : 'ok'],
      ['Pad bottoming', d.bottom ? 'tab hits the closure skirt' : 'clear', d.bottom ? 'warn' : 'ok'],
      ['Load / land', 'torque · tab side face on a root step · axial by thread (omitted)', 'ok']
    ],
    works: { touch: [['pad and tab, right', 'inner closure'], ['pad and tab, left', 'inner closure']],
      moves: ['outer shell', 'pad and tab, right', 'pad and tab, left'], stays: ['bottle neck', 'inner closure'] },
    parts: [
      { n: 1, name: 'Bottle neck — body', tok: '--p3' },
      { n: 2, name: 'Inner closure, castellated — keeper', tok: '--p6' },
      { n: 3, name: 'Outer shell — actuator', tok: '--p4' },
      { n: 4, name: 'Pads with tabs — catch', tok: '--p5' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    // Camera: pos = target + dist·(sinφ cosθ, sinφ sinθ, cosφ). θ = -0.95 stands it in front (−Y) and to +X, looking
    // into the y=0 cut: the back half's outer skirt is visible up to ~36°, so the right pad stays in view for the
    // whole 36° turn (at -1.1 it went behind the shell's cut face by s=1). φ = 0.85 (41° up) reads the tooth ring in plan.
    view: { center: [0, -2, 7], span: 56, theta: -0.95, phi: 0.85 },
    views: [{ label: 'Top — teeth and tabs', center: [0, -2, 7], span: 56, theta: -Math.PI / 2, phi: 0.2 },
      { label: 'Section straight on', center: [0, -2, 7], span: 56, theta: -Math.PI / 2, phi: 1.2 }]
  });
})();
