// L3-13 — NEMA L5-15 locking plug; dead teaching coupon, not a live connector.
// Two curved blades enter two curved slots, then twist so each blade sits behind its keyway.
// Load +Z (cable pull-out): blade TOPS → keyway UNDERSIDES (the face). Contacts omitted (bought).
// Click: INDEX “lug dropping behind the slot” — the blade fully captured behind the face.
// clickAt ≈ .19, overlapAt ≈ .53 at defaults. Ground pin omitted; two blades carry the lesson.
// Stroke 0 locked; 0–0.58 twists 42° onto the slots; 0.58–1 withdraws. Sectioned +Y cup.
// The near wall is gone so the blade behind the remaining keyway is the cut. No lathe.
// clr .20/face. Body open-shut around insert-moulded pins (INDEX). Unpowered; force unknown.
(function () {
  const A = Atlas, PI = Math.PI, D2R = PI / 180;
  const P = { s: 0, clr: .20, ro: 28, wall: 3.6, H: 16, floor: 3.4, faceT: 3.4, faceZ: 12,
    spigotR: 8, bore: 3.2, bladeRo: 18.5, bladeH: 7.4, bladeZ: 4.4,
    slot1: 48, slot2: 125, slotHalf: 16, bladeHalf: 12, twist: 42, turnEnd: .58, withdraw: 18,
    plugR: 22, plugH: 9, exZ: 32, exR: 26 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const band = (ro, ri, h, z) => A.extrude(A.arcSector(ro, ri, 0, PI), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), ri = p.ro - p.wall;
    const s1 = p.slot1 * D2R, s2 = p.slot2 * D2R, sh = p.slotHalf * D2R, bh = p.bladeHalf * D2R;
    const twist = p.twist * D2R, need = sh + bh, rm = (p.spigotR + p.bladeRo) / 2;
    const rot = twist * clamp(p.s / p.turnEnd), lift = p.withdraw * clamp((p.s - p.turnEnd) / (1 - p.turnEnd));
    const remain = twist - rot, land = Math.max(0, remain - (sh - bh)) * rm;
    const clickAt = twist > need ? p.turnEnd * (1 - need / twist) : 0;
    const overlapAt = p.turnEnd * (1 - Math.max(0, sh - bh) / twist);
    const adequateAt = p.turnEnd * (1 - Math.min(1, (sh - bh + p.minLand / rm) / twist));
    // ⭐⭐ CONTACT AS AN INVARIANT — 2026-09-19. faceRo was bladeRo + 2.2 = 20.7 against a
    // cup bore of 24.4, so the keyway plate floated 3.7 mm inside the receptacle and the
    // RECEPTACLE ITSELF touched nothing in the model — the one part everything else is
    // supposed to react against. bears.js found it. The keyway IS the receptacle's front
    // face, so its outer edge is the bore, not a number of its own.
    const faceRi = p.spigotR + c, faceRo = ri, plugZ = p.faceZ + p.faceT + c;
    return { c, ri, s1, s2, sh, bh, twist, rot, lift, remain, land, clickAt, overlapAt,
      adequateAt, falseClick: clickAt > adequateAt, faceRi, faceRo, plugZ,
      captured: remain + 1e-6 >= need, aligned: remain <= sh - bh + 1e-6 };
  }
  P.minLand = 2;
  function pieces(p, d) {
    const cup = [
      band(p.ro, 6.5, p.floor, 0),
      band(p.ro, d.ri, p.faceZ - p.floor, p.floor),
      band(p.ro, d.ri, p.H - p.faceZ, p.faceZ)
    ];
    const lands = [[0, d.s1 - d.sh], [d.s1 + d.sh, d.s2 - d.sh], [d.s2 + d.sh, PI]];
    const face = lands.filter(([a, b]) => b - a > .04).map(([a, b]) =>
      A.extrude(A.arcSector(d.faceRo, d.faceRi, a, b), p.faceT, p.faceZ));
    const lock1 = d.s1 + d.twist, lock2 = d.s2 + d.twist;
    const blade = (cen) => A.extrude(A.arcSector(p.bladeRo, p.spigotR, cen - d.bh, cen + d.bh), p.bladeH, p.bladeZ);
    const plug = [
      band(p.spigotR, p.bore, d.plugZ + p.plugH - p.bladeZ, p.bladeZ),
      band(p.plugR, p.spigotR, p.plugH, d.plugZ)
    ];
    const rot = g => g.rotateZ(-d.rot), up = g => g.translate(0, 0, d.lift);
    return [
      { part: 1, tag: 'receptacle housing / sectioned cup bore', geos: cup, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'plug actuator / hollow spigot', geos: plug.map(rot).map(up), at: [0, 0, 0], jump: true,
        explode: [[0, 0, p.exZ], [p.exR, 0, 0]] },
      { part: 3, tag: 'curved blades / catch', geos: [blade(lock1), blade(lock2)].map(rot).map(up), at: [0, 0, 0], jump: true,
        explode: [[0, 0, p.exZ], [-p.exR, 0, 0]] },
      { part: 4, tag: 'face keyway / keeper', geos: face, at: [0, 0, 0], explode: [0, 0, p.exZ * .45], stage: 1 }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.8, ox = 86, oy = 96, X = x => 210 + x * k, Z = z => 168 - (z + d.lift) * k, Zf = z => 168 - z * k;
    const shape = (ro, ri, a, b, tok) => {
      const pts = [], n = Math.max(2, Math.ceil(Math.abs(b - a) * 24 / PI));
      for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([ro * Math.cos(t), ro * Math.sin(t)]); }
      for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; pts.push([ri * Math.cos(t), ri * Math.sin(t)]); }
      return `<polygon points="${pts.map(([x, y]) => `${ox + x * k},${oy - y * k}`).join(' ')}" fill="var(${tok})"/>`;
    };
    const box = (r0, r1, z0, z1, tok, zfn) =>
      `<rect x="${X(Math.min(r0, r1))}" y="${zfn(Math.max(z0, z1))}" width="${Math.abs(r1 - r0) * k}" height="${Math.abs(z1 - z0) * k}" fill="var(${tok})"/>`;
    const c1 = d.s1 + d.twist - d.rot, c2 = d.s2 + d.twist - d.rot;
    svg.setAttribute('viewBox', '0 0 340 230');
    svg.innerHTML = `${shape(p.ro, d.ri, 0, PI, '--p3')}
      ${shape(d.faceRo, d.faceRi, 0, d.s1 - d.sh, '--p6')}
      ${shape(d.faceRo, d.faceRi, d.s1 + d.sh, d.s2 - d.sh, '--p6')}
      ${shape(d.faceRo, d.faceRi, d.s2 + d.sh, PI, '--p6')}
      ${shape(p.bladeRo, p.spigotR, c1 - d.bh, c1 + d.bh, '--p5')}
      ${shape(p.bladeRo, p.spigotR, c2 - d.bh, c2 + d.bh, '--p5')}
      ${shape(p.spigotR, p.bore, 0, PI, '--p4')}
      ${box(d.ri, p.ro, 0, p.H, '--p3', Zf)}${box(d.faceRi, d.faceRo, p.faceZ, p.faceZ + p.faceT, '--p6', Zf)}
      ${box(p.bore, p.spigotR, p.bladeZ, d.plugZ + p.plugH, '--p4', Z)}
      ${box(p.spigotR, p.bladeRo, p.bladeZ, p.bladeZ + p.bladeH, '--p5', Z)}
      <path d="M248 40 v-16 m-4 5 l4-5 4 5" fill="none" stroke="var(--ink)"/>
      <g fill="var(--ink)" font-size="9"><text x="8" y="14">PLAN · curved blades in curved slots</text>
      <text x="200" y="14">SECTION +Y · blade behind keyway</text>
      <text x="8" y="204">${d.captured ? 'CAPTURED behind the face' : d.aligned ? 'aligned with slots' : 'turning'} · land ${d.land.toFixed(1)} mm</text>
      <text x="8" y="220">hidden engagement is the mechanism · contacts omitted</text></g>`;
  }
  const state = (p, d) => p.s === 0 ? 'LOCKED · blades behind keyways'
    : p.s < d.clickAt ? 'un-twisting · still fully captured'
    : Math.abs(p.s - d.clickAt) < .02 ? 'CLICK · blade leaving full capture'
    : p.s < d.overlapAt ? 'twisting · land remaining'
    : p.s < p.turnEnd ? 'aligned with slots · axial hold gone'
    : p.s < 1 ? 'withdrawing through the slots' : 'RELEASED · blades clear';
  Atlas.run({
    title: 'Twist-lock plug', eyebrow: 'design-library / latches / twist-lock-plug',
    blurb: 'A NEMA L5-15 locking plug: curved blades enter curved slots, then twist so each blade sits behind its keyway. That hidden engagement is the hold.',
    meta: [['Row', 'L3-13'], ['Exemplar', 'NEMA L5-15'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Cable pull-out is +Z. Blade tops bear on the underside of the face keyway. Contacts are omitted — bought metal, not this coupon. Force unknown.',
      '<b>Stroke.</b> s=0 is locked. 0 to 0.58 twists the blades back 42° onto the entry slots. 0.58 to 1 withdraws through the slots. Reverse to assemble. Explode jumps because a seated blade cannot pull straight out.',
      '<b>Click.</b> The blade dropping fully behind the keyway (INDEX). clickAt is that capture on closing; on release it is the same coordinate letting go. Not a sprung pin, not L3-01\'s moulded bump.',
      '<b>Section.</b> The receptacle is a +Y cup with the near wall gone, so the blade sitting behind the remaining face is the cut. That hidden land is the whole mechanism.',
      '<b>Print and mould.</b> Body open-shut around insert-moulded pins. Print the cup on its cut, the face on its back, the plug on its cap. This coupon is unpowered geometry, not a mains connector.',
      '<b>Colour.</b> Receptacle --p3 Overture red PETG; plug --p4 Overture white PETG; blades --p5 Overture green PETG; face keyway --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'Twist-lock plug', eyebrow: 'Moraine Works / latches / twist-lock plug',
      blurb: 'Curved blades enter curved slots and twist behind a keyway. The hold is hidden until the housing is cut away.',
      meta: [['Mechanism', 'curved-blade twist lock'], ['Exemplar', 'locking mains plug'], ['Force', 'unmeasured']],
      how: [
        '<b>Holding.</b> After the twist, each blade sits behind the face. A pull on the cable is a blade top against a keyway underside.',
        '<b>Stroke.</b> Twist until the blades line up with the slots, then pull out. Reverse to assemble: align, insert, twist.',
        '<b>The click.</b> The blade seating fully behind the keyway. It is not a sprung pin.',
        '<b>What you are looking at.</b> The receptacle is sectioned so the hidden land is visible. Contacts are omitted. This coupon is not a live connector, and force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Twist to align the slots, then withdraw. Reverse to lock.', affects: 'all' },
      { key: 'twist', label: 'Lock twist', min: 24, max: 60, step: 1, unit: '°', note: 'How far the blades run behind the keyway. Too little never captures.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Blade in slot, spigot in the face hole, plug on the face.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 230',
    readouts: (p, d) => [
      ['Click vs overlap', `clickAt ${d.clickAt.toFixed(2)}, overlapAt ${d.overlapAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Detent', d.falseClick ? 'FALSE CLICK — capture before 2 mm land' : state(p, d), d.falseClick ? 'warn' : 'ok'],
      ['Keyway land', d.land.toFixed(2) + ' mm behind the face', d.land < p.minLand && p.s < p.turnEnd ? 'warn' : 'ok'],
      ['Twist now', (d.rot / D2R).toFixed(0) + '° of ' + p.twist + '°', 'ok'],
      ['Withdrawal', d.lift > 0 ? d.lift.toFixed(2) + ' mm through the slots' : 'twist to align, then lift', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['curved blades', 'face keyway'], ['face keyway', 'receptacle housing']],
      moves: ['plug actuator', 'curved blades'], stays: ['receptacle housing', 'face keyway'] },
    parts: [
      { n: 1, name: 'Receptacle / sectioned cup', tok: '--p3' },
      { n: 2, name: 'Plug / hollow spigot', tok: '--p4' },
      { n: 3, name: 'Curved blades', tok: '--p5', qty: 2 },
      { n: 4, name: 'Face keyway', tok: '--p6' }
    ].map(x => ({ qty: x.qty || 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 8, 10], span: 70, theta: -1.32, phi: 1.08 }
  });
})();
