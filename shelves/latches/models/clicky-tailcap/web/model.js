// L1-15 — flashlight clicky tailcap, Surefire / Olight / McClicky class. Coupon, not a teardown.
// THE CLICK IS PURCHASED. Nothing in the moulded cap makes it. Bought snap-action switch.
// Load: electrical contact only; the cap is a housing, not a latch. Force unknown.
// Stroke 0 rest → 1 pressed. overlapAt null (no mechanical catch). clickAt = switch snap.
// Cap and tube sectioned +Y so the bought switch envelope is visible in its well.
// Boot stands proud so the press reads; a production boot sits in a well.
// Cap open-shut around the well; boot is a second (rubber) tool. Switch and spring bought.
// 2026-09-24 fix: at full press the nub passed THROUGH the switch flange (probe sweep, s=1). A real nub
// retracts into the switch, so the envelope now has a nub bore (nubR + clr) through the flange and boreD
// into the body. Also dropped a full-circle top ring that hid the nub — the top is +Y-sectioned like the rest.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: 0.20, ro: 18, tubeRo: 14.6, tubeRi: 12, tubeH: 16, capZ: 8, mouthH: 10,
    mouthRi: 14.9, wellRi: 13.2, topT: 3.2, holeR: 6.4, shelfT: 2.6, swR: 7, swH: 8, fl: 14, flT: 1.8,
    nubR: 2.5, nubH: 2.4, boreD: 2.4, stemR: 2.6, bootR: 8.4, bootT: 3.2, pre: 1.2, travel: 2.8, snap: 0.55,
    springR: 2.4, ex: 28 };
  const shell = (ro, ri, z, h, a0 = 0, a1 = PI) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  const ring = (ro, ri, h, z) => { const s = A.disc(ro); s.holes.push(A.circ(ri)); return A.extrude(s, h, z); };
  const boredSlab = (w, ri, h, z) => {
    const s = A.poly([[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]]);
    s.holes.push(A.circ(ri)); return A.extrude(s, h, z);
  };
  function derive(p) {
    const c = Math.max(0.05, p.clr), x = p.s * p.travel, nubDown = Math.max(0, x - p.pre), nubBore = p.nubR + c;
    const mouthTop = p.capZ + p.mouthH, shelfTop = mouthTop + p.shelfT, flZ = shelfTop;
    const swZ = flZ - p.swH, nubZ0 = flZ + p.flT, capTop = mouthTop + 16 + p.topT;
    const wellH = capTop - p.topT - mouthTop, padBot = capTop + p.travel + 0.2;
    const stemBot = nubZ0 + p.nubH + p.pre, stemL = padBot - stemBot;
    const contactAt = p.pre / p.travel, clickAt = (p.pre + p.snap * (p.travel - p.pre)) / p.travel;
    const wellHole = p.swR + c, tight = wellHole >= p.wellRi - 0.4;
    const boreTop = flZ + p.flT, boreBot = flZ - p.boreD, nubProud = p.nubH - nubDown;
    return { c, x, nubDown, nubBore, boreBot, mouthTop, shelfTop, flZ, swZ, nubZ0, capTop, wellH, padBot, stemBot, stemL,
      contactAt, clickAt, overlapAt: null, wellHole, tight, snapped: x >= p.pre + p.snap * (p.travel - p.pre),
      springH: Math.max(0.8, swZ - 2), padStop: padBot - x - capTop, nubProud,
      boreLeft: (nubZ0 - nubDown) - boreBot, boreTop };
  }
  function pieces(p, d) {
    const cap = [
      shell(p.ro, p.mouthRi, p.capZ, p.mouthH),
      shell(p.ro, p.wellRi, d.mouthTop, d.wellH),
      A.extrude(A.arcSector(p.ro, p.holeR, 0, PI), p.topT, d.capTop - p.topT),
      A.extrude(A.arcSector(p.wellRi, d.wellHole, 0, PI), p.shelfT, d.mouthTop)];
    const boot = [
      A.cyl(p.bootR, p.bootR, p.bootT, 0, 0, d.padBot),
      A.cyl(p.stemR, p.stemR, d.stemL, 0, 0, d.stemBot)];
    // Bought envelope with its nub bore: solid body below, a bored ring boreD deep, a bored flange on top.
    const sw = [
      A.cyl(p.swR, p.swR, p.swH - p.boreD, 0, 0, d.swZ),
      ring(p.swR, d.nubBore, p.boreD, d.boreBot),
      boredSlab(p.fl, d.nubBore, p.flT, d.flZ)];
    return [
      { part: 1, tag: 'sectioned tailcap housing / well and boot hole', geos: cap, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'rubber boot and stem', geos: boot, at: [0, 0, -d.x], explode: [0, 0, p.ex], stage: 1 },
      { part: 3, tag: 'bought snap-action switch envelope', geos: sw, at: [0, 0, 0],
        explode: [[0, 0, -p.ex], [p.ex, 0, 0]], jump: true, stage: 1 },
      { part: 4, tag: 'flashlight tube / keeper', geos: [shell(p.tubeRo, p.tubeRi, 0, p.tubeH)],
        at: [0, 0, 0], explode: [0, 0, -p.ex * 0.7], stage: 2 },
      { part: 5, tag: 'battery contact spring envelope — bought', geos: [A.cyl(p.springR, p.springR, d.springH, 0, 0, 2)],
        at: [0, 0, 0], explode: [0, 0, -p.ex * 0.45], stage: 2 },
      { part: 6, tag: 'bought switch nub', geos: [A.cyl(p.nubR, p.nubR, p.nubH, 0, 0, d.nubZ0)],
        at: [0, 0, -d.nubDown], explode: [[0, 0, p.ex], [p.ex * 0.5, 0, 0]], jump: true, stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 3.4, X = x => 150 + x * k, Z = z => 230 - z * k;
    const both = (r0, r1, z0, z1, tok) => {
      const h = (z1 - z0) * k, w = (r1 - r0) * k;
      return `<rect x="${X(r0)}" y="${Z(z1)}" width="${w}" height="${h}" fill="var(${tok})"/>` +
        `<rect x="${X(-r1)}" y="${Z(z1)}" width="${w}" height="${h}" fill="var(${tok})"/>`;
    };
    const x = d.x, nd = d.nubDown;
    svg.setAttribute('viewBox', '0 0 300 250');
    svg.innerHTML = both(p.tubeRi, p.tubeRo, 0, p.tubeH, '--p6') +
      both(p.mouthRi, p.ro, p.capZ, d.mouthTop, '--p3') +
      both(p.wellRi, p.ro, d.mouthTop, d.capTop - p.topT, '--p3') +
      both(p.holeR, p.ro, d.capTop - p.topT, d.capTop, '--p3') +
      both(d.wellHole, p.wellRi, d.mouthTop, d.shelfTop, '--p3') +
      both(0, p.swR, d.swZ, d.boreBot, '--p5') +
      both(d.nubBore, p.swR, d.boreBot, d.flZ, '--p5') +
      both(d.nubBore, p.fl / 2, d.flZ, d.flZ + p.flT, '--p5') +
      both(0, p.nubR, d.nubZ0 - nd, d.nubZ0 + p.nubH - nd, '--p7') +
      both(0, p.stemR, d.stemBot - x, d.padBot - x, '--p4') +
      both(0, p.bootR, d.padBot - x, d.padBot + p.bootT - x, '--p4') +
      both(0, p.springR, 2, 2 + d.springH, '--p1') +
      '<text x="8" y="16" font-size="10" fill="var(--ink)">SECTION · click is INSIDE the bought switch</text>' +
      `<text x="8" y="240" font-size="9" fill="var(--ink)">${d.snapped ? 'CLICK — bought switch snapped' : (p.s < d.contactAt ? 'pre-travel, stem above nub' : 'nub travelling, snap is inside')} · nothing in the plastic clicks</text>`;
  }
  Atlas.run({
    title: 'Clicky tailcap', eyebrow: 'design-library / latches / clicky-tailcap',
    blurb: 'A moulded cap over a bought snap-action switch. The click is purchased — nothing in the plastic makes it.',
    meta: [['Row', 'L1-15'], ['Exemplar', 'Surefire / Olight / McClicky class'], ['Click', 'bought switch'], ['Force', 'unknown']],
    how: [
      '<b>The teaching.</b> The click is PURCHASED. The moulded cap is a well and a boot hole. It does not snap, buckle, or detent. A flashlight that clicks has a bought switch in that well.',
      '<b>Stroke.</b> s=0 rest, boot proud so the press reads. The stem takes up pre-travel, then drives the switch nub. clickAt is the snap inside the bought envelope. overlapAt is null: there is no mechanical catch. Force unknown.',
      '<b>Load.</b> Electrical contact only. The cap is a housing, not a latch. The battery spring is a contact envelope, not a rate model.',
      '<b>Section.</b> Cap and tube are +Y halves so the switch envelope sits in a real well, not in a dark box. The switch envelope is drawn whole but for its nub bore — its internals are the part you buy.',
      '<b>Print.</b> Cap on its section face, boot pad down. The boot is rubber: a second tool, or a TPU stand-in. Buy the switch and the battery spring. Cap open-shut around the well; the thread on the mouth is omitted.',
      '<b>Colour.</b> Cap --p3 Overture red PETG; boot --p4 Overture white PETG; switch body --p5 Overture green PETG stand-in for the bought module; tube --p6 Overture black PETG; spring --p1 Anycubic grey PETG envelope; nub --p7 Anycubic purple PETG.'
    ],
    public: {
      title: 'Clicky tailcap', eyebrow: 'Moraine Works / latches / clicky tailcap',
      blurb: 'A moulded cap over a bought switch. The click is purchased — nothing in the plastic makes it.',
      meta: [['Mechanism', 'bought snap-action in a well'], ['Catch', 'none — electrical only'], ['Force', 'unmeasured']],
      how: [
        '<b>The click is purchased.</b> The cap is a well and a boot hole. It does not snap. A flashlight that clicks has a bought switch in that well.',
        '<b>Stroke.</b> Press the boot; after pre-travel the stem drives the switch nub. The snap happens inside the bought envelope. There is no mechanical catch.',
        '<b>See inside.</b> The cap is sectioned so the switch sits in a real well. The switch envelope is drawn whole but for the bore its nub retracts into — its internals are the part you buy.',
        '<b>Making it.</b> The cap moulds open-shut around the well. The boot is a second, rubber tool. Buy the switch. Force is unmeasured.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — press the boot', min: 0, max: 1, step: 0.01, note: 'Pre-travel, then the bought switch nub. The snap is inside the envelope.', affects: 'all' },
      { key: 'pre', label: 'Pre-travel', min: 0.4, max: 1.8, step: 0.1, unit: ' mm', note: 'Stem gap above the nub before the bought switch is touched.', affects: 'all' },
      { key: 'snap', label: 'Snap fraction of nub travel', min: 0.35, max: 0.8, step: 0.05, note: 'Where the bought switch snaps; illustrative, not a datasheet.', affects: 'all' },
      { key: 'clr', label: 'Well clearance', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Shelf hole around the switch body.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 250',
    readouts: (p, d) => [
      ['Click source', 'PURCHASED snap-action switch — nothing in the plastic clicks', 'ok'],
      ['Click vs overlap', 'click at ' + d.clickAt.toFixed(2) + '; overlapAt null — no mechanical catch', 'ok'],
      ['Phase', p.s < d.contactAt ? 'pre-travel, stem above nub' : (d.snapped ? (Math.abs(p.s - 1) < 0.02 ? 'PRESSED — CLICK was the bought switch' : 'CLICK zone — snap is inside the envelope') : 'nub travelling; snap still inside'), 'ok'],
      ['Nub travel', d.nubDown.toFixed(2) + ' mm into its bore, ' + d.nubProud.toFixed(2) + ' mm proud; ' + d.boreLeft.toFixed(2) + ' mm of bore left', d.boreLeft < 0 || d.nubProud < 0 ? 'warn' : 'ok'],
      ['Boot to cap', d.padStop.toFixed(2) + ' mm before the pad lands on the cap', d.padStop < 0 ? 'warn' : 'ok'],
      ['Well fit', d.tight ? 'switch flange hits the well wall' : d.c.toFixed(2) + ' mm around the switch body', d.tight ? 'warn' : 'ok'],
      ['Force', 'unknown — do not invent a switch rating', 'ok']
    ],
    // ⚠ touch is declared at s=1, not s=0. At rest this actuator is SUPPOSED to touch
    // nothing — `pre` is the pre-travel and standing the boot proud is the teaching point.
    // The contacts are real, they just happen at the bottom of the press.
    works: { touch: [{ a: 'rubber boot', b: 'bought switch nub', s: 1 },
                     { a: 'rubber boot', b: 'sectioned tailcap', s: 1 }],
      moves: ['rubber boot', 'switch nub'], stays: ['sectioned tailcap', 'flashlight tube', 'snap-action', 'battery contact'] },
    parts: [
      { n: 1, name: 'Tailcap housing, sectioned', tok: '--p3' },
      { n: 2, name: 'Boot and stem', tok: '--p4' },
      { n: 3, name: 'Snap-action switch — bought', tok: '--p5' },
      { n: 4, name: 'Flashlight tube', tok: '--p6' },
      { n: 5, name: 'Battery contact spring — bought', tok: '--p1' },
      { n: 6, name: 'Switch nub — bought', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 2, 24], span: 64, theta: -1.1, phi: 1.02 }
  });
})();
