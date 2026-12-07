// L4-21 — pull-ring indexing plunger; Elesa+Ganter vocabulary, not a teardown.
// Distinguished from L4-22 (pull-and-turn parked plunger): THIS ONE DOES NOT PARK.
// Load +X on the plate: hole wall bears on the pin; guide bores take the shear into the body.
// Stroke pulls the ring +Z and lifts the pin clear. Let go: the spring puts it straight back.
// That return-without-park is the safety property this plunger is chosen for.
// Click: pin entering the hole (L5-04). overlapAt ≈ .42, clickAt ≈ .29 at defaults (return seats after entry).
// No flexure. −Y half omitted; +Y kept. Plate hole and pin bores are coaxial voids. Flange at z=0 around the body.
// Mould: M0 body, axial cores, side action N; metal pin purchased. PL at the flange, off the guide lands.
// Force unknown. clr .20/face (round floor .05).
(function () {
  const A = Atlas, PUB = A.public, PI = Math.PI;
  const P = { s: 0, open: 0, clr: 0.20, bodyR: 9, noseH: 8, wellH: 16, capT: 3.2,
    flangeR: 14, flangeT: 3.2, pinR: 3, stick: 8, shT: 2.4, shR: 5.2, springR: 4.6,
    plateT: 4, plateW: 22, plateGap: 3, travel: 12, ringR: 7, ringT: 1.3 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const half = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);
  function derive(p) {
    const c = Math.max(0.05, p.clr), pull = p.travel * p.s;
    const pinHole = p.pinR + c, wellRi = p.shR + c, capZ = p.noseH + p.wellH;
    const zTip = -p.stick + pull, plateTop = -p.plateGap, plateBot = plateTop - p.plateT;
    const overlapAt = clamp((p.stick - p.plateGap) / p.travel);
    const clickAt = clamp((p.stick - p.plateGap - 1.5) / p.travel);
    const engaged = Math.max(0, Math.min(capZ + pull, plateTop) - Math.max(zTip, plateBot));
    const springBot = p.noseH + p.shT + pull, spring = capZ - springBot;
    const gap = zTip - plateTop;
    // ⭐⭐ CONTACT AS AN INVARIANT — 2026-09-19. The ring was a torus of major radius 7 and
    // minor 1.3, so a bore of 5.7, hung around a collar of radius 4.2: it floated 1.50 mm
    // clear of the one part it is captive on. A pull ring that does not touch its pin
    // cannot pull it. bears.js found it. The ring's bore is now the collar plus one
    // clearance, written once, so no parameter can open that gap again.
    const collarR = p.pinR + 1.2;                 // the collar the ring rides on
    const ringR = collarR + c + p.ringT;          // ...so the torus bore IS collar + clr
    const zRing = capZ + p.capT + ringR;
    return { c, pull, pinHole, wellRi, capZ, zTip, plateTop, plateBot, overlapAt, clickAt,
      collarR, ringR, zRing,
      falseClick: clickAt > overlapAt || p.stick <= p.plateGap, engaged, springBot, spring, gap,
      parked: false };
  }
  function pieces(p, d) {
    const ez = p.noseH + p.wellH + p.capT + 24, er = p.plateW + 8;
    const zR = d.zRing;
    // ⚠ 21 points, not 20: the profile must REPEAT its first point. A.lathe does not close
    // a profile for you, so 20 points around a circle leave the tube open along a slit —
    // and an open shell makes the probe's ray-parity test position-dependent, which is how
    // a latent hole sat here passing until an unrelated edit moved the ring.
    const torus = A.lathe(Array.from({ length: 21 }, (_, i) => {
      const a = i / 20 * 2 * PI;
      return [d.ringR + p.ringT * Math.cos(a), zR + p.ringT * Math.sin(a)];
    }), 32);
    // ⚠ the shaft runs the whole way to the top of its own collar — it used to stop 0.5 mm
    // short, which bears.js cannot see (same part) but the eye can: a floating collar.
    const pin = [A.cyl(p.pinR, p.pinR, p.stick + zR + 1.2, 0, 0, -p.stick),
      A.tube(p.shR, p.pinR, p.shT, 0, 0, p.noseH),
      A.cyl(d.collarR, d.collarR, 2.4, 0, 0, zR - 1.2)];
    return [
      { part: 1, tag: 'housing / sectioned stepped bore', geos: [
        half(p.flangeR, p.bodyR, p.flangeT, 0),
        half(p.bodyR, d.pinHole, p.noseH, 0),
        half(p.bodyR, d.wellRi, p.wellH, p.noseH),
        half(p.bodyR, d.pinHole, p.capT, d.capZ)
      ], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'pull ring / actuator', geos: [torus], at: [0, 0, d.pull], jump: true,
        explode: [[0, 0, ez], [er, 0, 0]] },
      { part: 3, tag: 'index pin and spring shoulder', geos: pin, at: [0, 0, d.pull],
        jump: true, explode: [[0, 0, ez], [er, 0, 0]], stage: 2 },
      { part: 4, tag: 'keeper plate / through hole', geos: [
        half(p.plateW / 2, d.pinHole, p.plateT, d.plateBot)
      ], at: [0, 0, -p.open], explode: [0, 0, -p.plateW] },
      { part: 5, tag: 'return spring envelope', geos: [
        half(p.springR, d.pinHole, Math.max(1.2, d.spring), d.springBot)
      ], at: [0, 0, 0], stage: 1, explode: [[0, 0, ez / 2], [0, -er, 0]] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3, X = x => 108 + x * k, Z = z => 188 - z * k;
    const box = (x, z, w, h, tok) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".3"/>`;
    const zR = d.capZ + p.capT + p.ringR + d.pull;
    let s = '';
    for (const side of [-1, 1]) {
      const e = (o, i) => side < 0 ? -o : i;
      s += box(e(p.flangeR, p.bodyR), 0, p.flangeR - p.bodyR, p.flangeT, '--p3');
      s += box(e(p.bodyR, d.pinHole), 0, p.bodyR - d.pinHole, p.noseH, '--p3');
      s += box(e(p.bodyR, d.wellRi), p.noseH, p.bodyR - d.wellRi, p.wellH, '--p3');
      s += box(e(p.bodyR, d.pinHole), d.capZ, p.bodyR - d.pinHole, p.capT, '--p3');
      s += box(e(p.plateW / 2, d.pinHole), d.plateBot - p.open, p.plateW / 2 - d.pinHole, p.plateT, '--p6');
      s += box(e(p.springR, d.pinHole), d.springBot, p.springR - d.pinHole, Math.max(1.2, d.spring), '--p1');
    }
    svg.setAttribute('viewBox', '0 0 340 230');
    svg.innerHTML = `${s}${box(-p.pinR, d.zTip, 2 * p.pinR, p.stick + d.capZ + p.capT + 4, '--p5')}
      ${box(-p.shR, p.noseH + d.pull, 2 * p.shR, p.shT, '--p5')}
      <circle cx="${X(0)}" cy="${Z(zR)}" r="${(p.ringR + p.ringT) * k}" fill="none" stroke="var(--p4)" stroke-width="${2 * p.ringT * k}"/>
      <path d="M${X(0)} ${Z(-p.stick + d.pull - 4)} v-10 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section · load +X · −Y omitted, +Y kept</text>
      <text x="8" y="218" font-size="9" fill="var(--ink)">${d.engaged > 0 ? 'LIVE — engaged' : 'LIVE — held retracted, NOT PARKED'} · gap ${d.gap.toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Pull-ring plunger', eyebrow: 'design-library / latches / pull-ring-plunger',
    blurb: 'Pull the ring and the pin leaves its hole. Let go and the spring puts it straight back — it cannot be left retracted. That is why this plunger is chosen over the parked kind.',
    meta: [['Row', 'L4-21'], ['Exemplar', 'Elesa+Ganter indexing plunger'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> The plate slides sideways (+X). Its hole wall bears on the pin; the guide bores take the shear into the body. Force unknown.',
      '<b>Stroke.</b> s=0 is engaged. Pulling the ring lifts the pin clear. There is no turn and no park slot: let go and the spring puts the pin straight back. L4-22 is the parked sibling; this one is the safety choice.',
      '<b>Click.</b> Pin entering the hole on return (L5-04). overlapAt is when the tip leaves the plate on the way up; clickAt is a little later on the way down, after the tip is in.',
      '<b>Teaching pose.</b> The −Y half of the body is omitted so the stepped bore, shoulder and spring show at rest. The plate hole and the pin bores are the same coaxial void. The ring is whole. Explode jumps the pin out through the guide bores.',
      '<b>Print and mould.</b> Body on its flange; plate flat; pin on its side. Working pin is metal; buy the spring. M0 axial cores, side action N, parting at the flange, off the guide lands. Housing --p3 Overture red PETG; ring --p4 Overture white PETG; pin --p5 Overture green PETG display stand-in; plate --p6 Overture black PETG; spring --p1 Anycubic grey PETG envelope.'
    ],
    public: {
      title: 'Pull-ring plunger', eyebrow: 'Moraine Works / latches / pull-ring plunger',
      blurb: 'Pull the ring, the pin leaves the hole. Let go and it goes straight back — it cannot be left retracted.',
      meta: [['Mechanism', 'L4-21 spring-return plunger'], ['Park', 'none — that is the point'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Index a plate against sideways motion with a pin that cannot be left out of the hole. Let go and the spring puts it back. The parked sibling (pull, turn, seat in a notch) is a different row.',
        '<b>Operation.</b> Pull the ring to lift the pin clear. There is no quarter-turn and no park slot. The readout stays LIVE even when you are holding it up.',
        '<b>Safety.</b> Because it does not park, a hand that lets go restores the index. That is why this body is chosen when a parked pin would be a hazard.',
        '<b>Construction.</b> Sectioned body with a stepped bore, shouldered pin, pull ring, bought spring, keeper plate. The working pin is metal. Print the body on its flange; check the guide bores for first-layer swelling.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — pull', min: 0, max: 1, step: 0.01, note: 'Pulls the ring and lifts the pin. Let go (Stroke back to 0) and it returns — it does not park.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 16, step: 1, unit: ' mm', note: 'Lowers the keeper for inspection; operating readouts use its working position.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.4, step: 0.05, unit: ' mm', note: 'Guide bores and plate hole; round floor 0.05. Shoulder sits on the nose step.', affects: 'all' },
      { key: 'stick', label: 'Pin stick-out', min: 4, max: 14, step: 0.5, unit: ' mm', note: 'Engagement below the body. Too short never enters the hole.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 230',
    readouts: (p, d) => [
      ['Park', 'NO PARK — let go and the spring puts it straight back', 'ok'],
      ['State', d.engaged > 0 ? 'LIVE — engaged' : 'LIVE — held retracted, not parked', 'ok'],
      ['Safety', 'Cannot be left retracted — that is why this plunger is chosen (not L4-22)', 'ok'],
      ['Click vs overlap', 'return 1→0: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Pin into hole', d.falseClick ? 'FALSE CLICK — pin never seats' : (Math.abs(p.s - d.clickAt) < 0.02 ? 'CLICK — pin entering the hole' : (d.engaged > 0 ? 'seated' : 'clear of the plate')), d.falseClick ? 'warn' : 'ok'],
      ['Engagement / tip gap', d.engaged.toFixed(2) + ' mm in hole · gap ' + d.gap.toFixed(2) + ' mm', p.s === 1 && d.gap <= 0 ? 'warn' : 'ok'],
      ['Spring length', d.spring.toFixed(2) + ' mm; rate unknown', d.spring <= 1.2 ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm/face', 'ok']
    ],
    works: { touch: [['index pin', 'keeper plate'], ['index pin', 'housing /'], ['pull ring', 'index pin']],
      moves: ['pull ring', 'index pin'], stays: ['housing /', 'keeper plate'] },
    parts: [
      { n: 1, name: 'Housing — sectioned stepped bore', tok: '--p3' },
      { n: 2, name: 'Pull ring — actuator', tok: '--p4' },
      { n: 3, name: 'Index pin and shoulder — catch', tok: '--p5' },
      { n: 4, name: 'Keeper plate — through hole', tok: '--p6' },
      { n: 5, name: 'Return spring — envelope', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, -2, 10], span: 72, theta: -0.45, phi: 1.12 }
  });
})();
