// L3-01: all-plastic bayonet + moulded bump detent; Canon EW lens-hood exemplar.
// Choice: two integral mouldings, three sector lugs, axial entry slots, no bought parts.
// Load +Z: lug TOPS bear against female roof UNDERSIDES; the bump only resists twist.
// L5-11 click: moulded bump on an axial tongue drops into an open-top wall notch.
// The tongue is rotated about its root; a real beam curves, and this angle is its chord.
// Flexure shown seated or fully cammed inward; the short edge transition is idealised.
// s=0 locked; 0–0.65 turns 45 degrees; 0.65–1 withdraws 16 mm along +Z.
// Default radial/axial clr .20 mm (round floor .05); slot edge margin 1.00 mm.
// Release coordinates: clickAt ~.08, overlapAt ~.59; closing runs these in reverse.
// Mould: axial open-shut, no side action; roof undersides accessible from open bottom.
// PL at lug/roof top perimeter, bearing faces within one half; notch/slits open to draw.
// Coupon proportions, not a measured hood. No force, fatigue, draft or shrink prediction.
(function () {
  const A = Atlas, PUB = A.public, TAU = 2 * Math.PI, rad = Math.PI / 180;
  const P = { s: 0, clr: .20, R: 14, wall: 2.2, lug: 3.2, lugW: 7, lugH: 2.4,
    lugZ: 6, base: 3, roofT: 2.4, owall: 2.8, height: 22, spigotZ: 3.2,
    bumpH: 1.6, bumpW: 1.6, bumpT: 1.2, tongueRoot: 19, relief: .3,
    withdraw: 16, twist: 45, turnEnd: .65, notch: 16, slotMargin: .8, minLand: 2, sides: 96 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function sector(ro, ri, a, b, h, z, p) {
    const n = Math.max(2, Math.ceil(p.sides * (b - a) / TAU)), pts = [];
    for (let i = 0; i <= n; i++) {
      const t = a + (b - a) * i / n; pts.push([ro * Math.cos(t), ro * Math.sin(t)]);
    }
    for (let i = n; i >= 0; i--) {
      const t = a + (b - a) * i / n; pts.push([ri * Math.cos(t), ri * Math.sin(t)]);
    }
    return A.extrude(A.poly(pts), h, z);
  }
  function ring(ro, ri, h, z, p) {
    const polygon = r => A.poly(Array.from({ length: p.sides }, (_, i) =>
      [r * Math.cos(i * TAU / p.sides), r * Math.sin(i * TAU / p.sides)]));
    const shape = polygon(ro); shape.holes.push(polygon(ri)); return A.extrude(shape, h, z);
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), twist = p.twist * rad, theta = twist * clamp(p.s / p.turnEnd);
    const lift = p.withdraw * clamp((p.s - p.turnEnd) / (1 - p.turnEnd));
    const ri = p.R + c, rw = p.R + p.lug + c, ro = rw + p.owall;
    const roofZ = p.lugZ + p.lugH + c, H = roofZ + p.roofT;
    const lugHalf = Math.atan(p.lugW / (2 * (p.R + p.lug / 2)));
    const slotHalf = lugHalf + (c + p.slotMargin) / ri, winHalf = p.notch * rad / 2;
    const slitHalf = Math.atan((p.bumpW / 2 + p.relief) / (p.R - p.wall));
    const bumpHalf = Math.asin((p.bumpW / 2) / (rw - c));
    const clickAt = p.turnEnd * Math.max(0, winHalf - bumpHalf) / twist;
    const overlapAt = p.turnEnd * (twist - slotHalf + lugHalf) / twist;
    const flank = lugHalf - slitHalf, need = p.minLand / ri;
    const adequateAt = overlapAt - p.turnEnd * (need + (need > flank ? 2 * slitHalf : 0)) / twist;
    const edge = twist - slotHalf - theta;
    const covered = Math.max(0, Math.min(2 * lugHalf, edge + lugHalf));
    const gap = Math.max(0, Math.min(2 * slitHalf, edge + slitHalf));
    const overlap = (covered - gap) * ri;
    // Solve the rigid tongue's outer corner onto the bore, including polygon sag.
    const root = p.R - p.wall / 2, tip = p.R + p.lug + p.bumpH;
    const safeR = rw * Math.cos(Math.PI / p.sides) - c;
    const target = Math.sqrt(safeR * safeR - (p.bumpW / 2) ** 2);
    const dx = tip - root, dz = p.tongueRoot - p.lugZ - p.bumpT;
    const flex = Math.acos((target - root) / Math.hypot(dx, dz)) - Math.atan2(dz, dx);
    const riding = p.s > clickAt && p.lugZ + lift < H + c;
    return { c, twist, theta, lift, ri, rw, ro, roofZ, H, lugHalf, slotHalf, slitHalf,
      winHalf, clickAt, overlapAt, adequateAt, overlap, root, phi: riding ? flex : 0,
      falseClick: clickAt > adequateAt, capture: p.lug - c,
      released: p.lugZ + lift - H, slotGap: (slotHalf - lugHalf) * ri };
  }
  function pieces(p, d) {
    const third = TAU / 3;
    // No floor beneath the inward roofs: the bore and tool access are genuinely open.
    const female = [ring(d.ro, d.rw, p.base, 0, p),
      sector(d.ro, d.rw, d.winHalf, TAU - d.winHalf, d.H - p.base, p.base, p)];
    for (let i = 0; i < 3; i++) female.push(sector(d.rw, d.ri,
      i * third + d.twist + d.slotHalf, (i + 1) * third + d.twist - d.slotHalf,
      p.roofT, d.roofZ, p));
    // The first lug is forked around the integral tongue; the other two are solid sectors.
    const male = [sector(p.R, p.R - p.wall, d.slitHalf, TAU - d.slitHalf,
      p.tongueRoot - p.spigotZ, p.spigotZ, p),
      ring(p.R, p.R - p.wall, p.height - p.tongueRoot, p.tongueRoot, p)];
    const lug = (a, b) => sector(p.R + p.lug, p.R - p.wall, a, b, p.lugH, p.lugZ, p);
    male.push(lug(-d.lugHalf, -d.slitHalf), lug(d.slitHalf, d.lugHalf));
    for (let i = 1; i < 3; i++) male.push(lug(i * third - d.lugHalf, i * third + d.lugHalf));
    const tongue = [A.cube(p.wall, p.bumpW, p.tongueRoot - p.lugZ,
      p.R - p.wall, -p.bumpW / 2, p.lugZ),
      A.cube(p.lug + p.bumpH, p.bumpW, p.bumpT, p.R, -p.bumpW / 2, p.lugZ)];
    male.push(...tongue.map(g => g.translate(-d.root, 0, -p.tongueRoot)
      .rotateY(d.phi).translate(d.root, 0, p.tongueRoot)));
    return [
      { part: 1, tag: 'female ring, entry slots, roofs and notch', geos: female,
        at: [0, 0, 0], explode: [0, 0, -p.withdraw], jump: true },
      { part: 2, tag: 'male spigot, three integral lugs and bump tongue',
        geos: male.map(g => g.rotateZ(d.theta)), at: [0, 0, d.lift],
        explode: [0, 0, p.withdraw + d.H], jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const k = 3, ox = 82, oy = 94;
    const shape = (ro, ri, a, b, tok) => {
      const pts = [], n = Math.ceil((b - a) * p.sides / TAU);
      for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([ro * Math.cos(t), ro * Math.sin(t)]); }
      for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; pts.push([ri * Math.cos(t), ri * Math.sin(t)]); }
      return `<polygon points="${pts.map(([x,y]) => `${ox+x*k},${oy-y*k}`).join(' ')}" fill="var(${tok})"/>`;
    };
    const box = (r, z, w, h, tok) => `<rect x="${184+r*k}" y="${162-(z+h)*k}" width="${w*k}" height="${h*k}" fill="var(${tok})"/>`;
    svg.setAttribute('viewBox', '0 0 310 225');
    svg.innerHTML = `${shape(d.ro,d.rw,d.winHalf,TAU-d.winHalf,'--p3')}
      ${[0,1,2].map(i => shape(d.rw,d.ri,i*TAU/3+d.twist+d.slotHalf,(i+1)*TAU/3+d.twist-d.slotHalf,'--p3')).join('')}
      ${shape(p.R,p.R-p.wall,d.theta+d.slitHalf,d.theta+TAU-d.slitHalf,'--p4')}
      ${shape(p.R+p.lug,p.R,d.theta-d.lugHalf,d.theta-d.slitHalf,'--p4')}
      ${shape(p.R+p.lug,p.R,d.theta+d.slitHalf,d.theta+d.lugHalf,'--p4')}
      ${[1,2].map(i => shape(p.R+p.lug,p.R,i*TAU/3+d.theta-d.lugHalf,i*TAU/3+d.theta+d.lugHalf,'--p4')).join('')}
      <g transform="translate(${ox} ${oy}) rotate(${-d.theta/rad})"><rect
        x="${(d.root+(p.R-d.root)*Math.cos(d.phi)-(p.tongueRoot-p.lugZ)*Math.sin(d.phi))*k}"
        y="${-p.bumpW*k/2}" width="${(p.lug+p.bumpH)*Math.cos(d.phi)*k}" height="${p.bumpW*k}" fill="var(--p4)"/></g>
      ${box(d.rw,0,p.owall,d.H,'--p3')}${box(d.ri,d.roofZ,d.rw-d.ri,p.roofT,'--p3')}
      ${box(p.R-p.wall,p.spigotZ+d.lift,p.wall,p.height-p.spigotZ,'--p4')}
      ${d.overlap>0 ? box(p.R,p.lugZ+d.lift,p.lug,p.lugH,'--p4') : ''}
      <path d="M218 67 v-24 m-4 5 l4-5 4 5" fill="none" stroke="var(--ink)"/>
      <g fill="var(--ink)" font-size="9"><text x="12" y="15">PLAN · three slots / three lugs</text>
      <text x="182" y="15">RADIAL LOAD SECTION</text><text x="188" y="35">+Z withdrawal</text>
      <text x="12" y="195">θ ${(d.theta/rad).toFixed(0)}° · lift ${d.lift.toFixed(1)} mm · ${p.s<=d.clickAt?'bump seated':'bump off notch'}</text>
      <text x="12" y="214">Section: roof land; aligned lug leaves this plane on release.</text></g>`;
  }
  Atlas.run({
    title: 'Plastic bayonet detent', eyebrow: 'design-library / latches / plastic-bayonet-detent',
    blurb: 'Two plastic mouldings: three lugs enter three slots, twist under roofs, and an integral bump drops into a notch.',
    meta: [['Row', 'L3-01'], ['Exemplar', 'Canon EW lens hood'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pull the male along +Z: lug tops bear on roof undersides. The integral bump resists reverse rotation; it does not carry the axial load.',
      '<b>Stroke.</b> Start locked. Turn to align all three lugs with the slots, then withdraw. Reverse to assemble. Explode jumps the two mouldings apart because the seated bayonet cannot pull straight out.',
      '<b>Detent.</b> An axial tongue carries a moulded bump into the open-top notch. Its root rotation approximates bending; the short cam transition is idealised as seated/riding states. A wide notch can click before adequate overlap.',
      '<b>Print and mould.</b> Stand the female on its lower annulus; support the inward roofs. Stand the male on its plain upper rim; support lug ledges and the tongue tip. Keep support scars off bearing faces; inspect layer splitting at the tongue root. Open-bottom roof access permits axial tooling; draft and shrink remain manufacturing work.',
      '<b>Colour.</b> Female --p3: Overture red PETG. Male, including lugs and tongue, --p4: Overture white PETG. Two separate prints, with no bought spring.'
    ],
    public: {
      title: 'Plastic bayonet detent', eyebrow: 'Moraine Works / latches / plastic bayonet',
      blurb: 'Three lugs, a twist, and a moulded bump that clicks into a notch. Two parts, no metal.',
      meta: [['Mechanism', 'bayonet + moulded bump'], ['Exemplar', 'lens hood'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> A cover that resists axial pull and releases with a short twist.',
        '<b>Assembly.</b> Insert the three lugs through the slots and turn them under the roofs. The bump seats in a notch near the end of closing.',
        '<b>Click and holding.</b> Roofs retain the lugs; the flexible tongue supplies the detent. Widening the notch can make the click precede adequate overlap. Tongue bending and its brief cam transition are simplified.',
        '<b>Making it.</b> Print the female on its lower annulus and the male on its plain upper rim, supporting overhangs without scarring the lands. The through bore, open notch and tongue slits provide axial tool access. This coupon establishes geometry; force and life are unmeasured.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change the mechanism' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Turn to align the slots, then withdraw along +Z. Reverse to close.', affects: 'all' },
      { key: 'notch', label: 'Notch width', min: 8, max: 80, step: 1, unit: '°', note: 'A wider notch seats the bump earlier during closing; watch for a false click.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .5, step: .05, unit: ' mm', note: 'Radial and axial fit, with extra margin at the entry slots.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 310 225',
    readouts: (p, d) => [
      ['Fit / slot edge', `${d.c.toFixed(2)} / ${d.slotGap.toFixed(2)} mm`, 'ok'],
      ['Release coordinates', `clickAt ${d.clickAt.toFixed(2)}; overlapAt ${d.overlapAt.toFixed(2)}`, 'ok'],
      ['Closing (s decreases)', `holds by ${d.adequateAt.toFixed(2)}; CLICK at ${d.clickAt.toFixed(2)}`, d.falseClick ? 'warn' : 'ok'],
      ['Click vs overlap', d.falseClick ? `FALSE CLICK — less than ${p.minLand.toFixed(1)} mm land` : 'click follows adequate overlap on closing', d.falseClick ? 'warn' : 'ok'],
      ['Detent state', Math.abs(p.s-d.clickAt)<.006 ? 'CLICK boundary on closing' : p.s<d.clickAt ? 'bump seated' : d.phi ? 'tongue cammed inward' : 'tongue relaxed; withdrawn', 'ok'],
      ['Lug overlap / radial land', `${d.overlap.toFixed(2)} / ${d.capture.toFixed(2)} mm`, 'ok'],
      ['Withdrawal margin', d.released > 0 ? `${d.released.toFixed(2)} mm above roofs` : 'turn to align, then lift', 'ok']
    ],
    works: { touch: [['male spigot','female ring']], moves: ['male spigot'], stays: ['female ring'] },
    parts: [
      { n: 1, name: 'Female ring — slots, roofs and notch', tok: '--p3' },
      { n: 2, name: 'Male spigot — integral lugs and bump tongue', tok: '--p4' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 0, 15], span: 65, theta: -.85, phi: .95 }
  });
  /* Review (kept here because model.js is the only authorised writable file):
   1. INDEX L3-01 is a two-part all-plastic bayonet with a moulded bump/notch detent.
   2. Former four pieces falsely separated integral features; box lugs only touched
      the curved spigot tangentially. Now two connected mouldings, sector lugs,
      through bore, three entry slots, open notch and a relieved integral tongue.
   3. Stroke holds at zero, rotates before +Z withdrawal, and clears roofs by 11 mm
      at one. Previously the detached bump spun about an unstated tiny root.
   4. +Z pull loads lug tops against roof undersides, backed by the outer sleeve.
      The old -Z label was reversed; the old lower register also trapped tool access.
   5. Release clickAt ~.08 precedes overlapAt ~.59 numerically; on closing the order
      reverses. Adequate 2 mm land occurs near .32; wide-notch false clicks warn.
   6. No side action: open bottom beneath roofs, axial notch/slits; perimeter PL
      at lug/roof tops keeps bearing undersides and lug top lands in one tool half.
   7. Fixed missing derived twist (invalid sector vertices caused the TypeError),
      part connectivity/count, detent compliance, tooling access, motion/readouts
      and fallback load view. Kept three lugs, two plastics and unknown force.
      Flexure is a stated rigid-root approximation; no manufacturing claim or GPU
      verdict is invented. The separate requested report path was not written.
  */
})();
