// L3-03 — Canon EF / Nikon F as LUGS ONLY; coupon, not a measured mount.
// Three lugs enter three gaps, then twist behind three roofs. Equal lugs; real EF widths unverified.
// Load +Z (lens pull-off): lug TOPS bear on roof UNDERSIDES. The lugs do not lock rotation.
// ⭐ NO CLICK from the lugs — clickAt null. The click is L1-07's sprung pin (a different row).
// Distinguish L3-01 plastic-bayonet-detent: that click is a moulded bump on a tongue. None here.
// Stroke 0 locked; 0–0.62 twists 60° onto the gaps; 0.62–1 withdraws. overlapAt ≈ .55 at defaults.
// Female outer wall sectioned (~100° at −X) so a lug behind its roof is the default view.
// Teaching choice: rear bore stays open to lug radius; explode lowers the male fully, then moves sideways.
// Rigid rings, no flexure. clr .20/face. Mould: open lug sectors, 2-plate, side action N.
(function () {
  const A = Atlas, TAU = 2 * Math.PI, rad = Math.PI / 180;
  const P = { s: 0, clr: .20, R: 16, wall: 2.6, lug: 4.2, lugW: 11, lugH: 3.4,
    lugZ: 7, base: 3.4, roofT: 3.4, owall: 3.4, height: 22, withdraw: 16,
    twist: 60, turnEnd: .62, keep: 2.27, slotMargin: .8, minLand: 2, sides: 48, exZ: 28, exR: 32 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(.05, p.clr), twist = p.twist * rad, third = TAU / 3;
    const theta = twist * clamp(p.s / p.turnEnd), lift = p.withdraw * clamp((p.s - p.turnEnd) / (1 - p.turnEnd));
    const ri = p.R + c, rw = p.R + p.lug + c, ro = rw + p.owall;
    const roofZ = p.lugZ + p.lugH + c, H = roofZ + p.roofT;
    const lugHalf = Math.atan((p.lugW / 2) / (p.R + p.lug / 2));
    const slotHalf = lugHalf + (c + p.slotMargin) / ri, roofHalf = third / 2 - slotHalf;
    const overlapAt = p.turnEnd * (twist - slotHalf + lugHalf) / twist;
    const land = Math.max(0, (twist - slotHalf - theta + lugHalf) * ri);
    return { c, twist, third, theta, lift, ri, rw, ro, roofZ, H, lugHalf, slotHalf, roofHalf,
      overlapAt, clickAt: null, land, capture: p.lug - c, released: p.lugZ + lift - H,
      slotGap: (slotHalf - lugHalf) * ri };
  }
  function pieces(p, d) {
    const keep = p.keep, wall = [
      A.extrude(A.arcSector(d.ro, d.rw, -keep, keep), p.base, 0),
      A.extrude(A.arcSector(d.ro, d.rw, -keep, keep), d.roofZ - p.base, p.base),
      A.extrude(A.arcSector(d.ro, d.rw, -keep, keep), p.roofT, d.roofZ)
    ];
    const roofs = [], lugs = [];
    for (let i = 0; i < 3; i++) {
      const cen = Math.PI + i * d.third;
      roofs.push(A.extrude(A.arcSector(d.rw, d.ri, cen - d.roofHalf, cen + d.roofHalf), p.roofT, d.roofZ));
      lugs.push(A.extrude(A.arcSector(p.R + p.lug, p.R, cen - d.lugHalf, cen + d.lugHalf), p.lugH, p.lugZ));
    }
    const male = [A.extrude(A.arcSector(p.R, p.R - p.wall, 0, TAU), p.height, 0)];
    const rot = g => g.rotateZ(-d.theta);
    const maleExit = [[0, 0, -Math.max(p.exZ, p.height + d.lift + d.c)], [p.exR, 0, 0]];
    return [
      { part: 1, tag: 'female ring body / sectioned wall and bore', geos: wall, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'male flange / actuator', geos: male.map(rot), at: [0, 0, d.lift],
        explode: maleExit },
      { part: 3, tag: 'bayonet lugs / catch', geos: lugs.map(rot), at: [0, 0, d.lift],
        explode: maleExit },
      { part: 4, tag: 'roof shoulders / keeper', geos: roofs, at: [0, 0, 0], explode: [0, 0, p.exZ], stage: 1 }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.6, ox = 88, oy = 100, D = a => a / rad;
    const shape = (ro, ri, a, b, tok) => {
      const pts = [], n = Math.max(2, Math.ceil((b - a) * p.sides / TAU));
      for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([ro * Math.cos(t), ro * Math.sin(t)]); }
      for (let i = n; i >= 0; i--) { const t = a + (b - a) * i / n; pts.push([ri * Math.cos(t), ri * Math.sin(t)]); }
      return `<polygon points="${pts.map(([x, y]) => `${ox + x * k},${oy - y * k}`).join(' ')}" fill="var(${tok})"/>`;
    };
    const box = (r, z, w, h, tok) => `<rect x="${200 + r * k}" y="${150 - (z + h) * k}" width="${w * k}" height="${h * k}" fill="var(${tok})"/>`;
    const lugA = i => Math.PI + i * d.third - d.theta;
    svg.setAttribute('viewBox', '0 0 330 220');
    svg.innerHTML = `${shape(d.ro, d.rw, -p.keep, p.keep, '--p3')}
      ${[0, 1, 2].map(i => shape(d.rw, d.ri, Math.PI + i * d.third - d.roofHalf, Math.PI + i * d.third + d.roofHalf, '--p6')).join('')}
      ${shape(p.R, p.R - p.wall, 0, TAU, '--p4')}
      ${[0, 1, 2].map(i => shape(p.R + p.lug, p.R, lugA(i) - d.lugHalf, lugA(i) + d.lugHalf, '--p5')).join('')}
      ${box(d.rw, 0, p.owall, d.H, '--p3')}${box(d.ri, d.roofZ, d.rw - d.ri, p.roofT, '--p6')}
      ${box(p.R - p.wall, d.lift, p.wall, p.height, '--p4')}
      ${d.land > 0 ? box(p.R, p.lugZ + d.lift, p.lug, p.lugH, '--p5') : ''}
      <path d="M236 48 v-20 m-4 5 l4-5 4 5" fill="none" stroke="var(--ink)"/>
      <g fill="var(--ink)" font-size="9"><text x="10" y="14">PLAN · 3 lugs, 3 roofs · NO bump, NO pin</text>
      <text x="196" y="14">SECTION · +Z pull</text>
      <text x="10" y="196">θ ${D(d.theta).toFixed(0)}° · land ${d.land.toFixed(1)} mm · no click — by design</text>
      <text x="10" y="212">Click is L1-07's pin. L3-01's moulded bump is a different row.</text></g>`;
  }
  Atlas.run({
    title: 'Lug bayonet mount', eyebrow: 'design-library / latches / lug-bayonet-mount',
    blurb: 'Canon EF / Nikon F as lugs only: three lugs enter three gaps and twist behind three roofs. The lugs give no click. The click is a separate sprung pin.',
    meta: [['Row', 'L3-03'], ['Exemplar', 'Canon EF / Nikon F mount'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Pulling the lens off is +Z. Lug tops bear on roof undersides. The lugs do not stop reverse rotation — that is L1-07\'s pin, not drawn here.',
      '<b>Stroke.</b> s=0 is locked, lugs behind the roofs. 0 to 0.62 twists 60° until the lugs line up with the gaps. 0.62 to 1 withdraws. Reverse to assemble. Explode lowers the flange and lugs through the open rear bore, then moves them sideways; the roofs lift last.',
      '<b>Click.</b> None from the lugs, by design. clickAt is null. The camera-mount click is a sprung pin dropping into a flange notch (L1-07 / bayonet-lock-pin-button). L3-01 (plastic-bayonet-detent) gets its click from a moulded bump on a tongue — a different row, a different part.',
      '<b>Section.</b> The female outer wall is cut away on the −X side so one lug sitting behind its roof is the default view. No bump, no tongue, no notch.',
      '<b>Print and mould.</b> Open lug sectors, two-plate, side action N. Stand the female on its base; support the inward roofs. Male on its plain rim. A moulded coupon locates; it will not hold a camera lens. Force unknown.',
      '<b>Colour.</b> Female ring --p3 Overture red PETG; male flange --p4 Overture white PETG; lugs --p5 Overture green PETG (integral on a real mount, separate here to name the catch); roofs --p6 Anycubic clear PETG.'
    ],
    public: {
      title: 'Lug bayonet mount', eyebrow: 'Moraine Works / latches / lug bayonet',
      blurb: 'Three lugs, a twist, and three roofs. The lugs hold axially and do not click. The click is a separate pin.',
      meta: [['Mechanism', 'three-lug bayonet, no detent'], ['Exemplar', 'camera lens mount'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Axial retention by lugs behind roofs. Rotation is a separate lock, not these lugs.',
        '<b>Assembly.</b> Align the lugs with the gaps, insert, twist under the roofs. Reverse to release: twist until the gaps, then pull.',
        '<b>No click.</b> By design. The snick on a camera mount is a sprung pin into a notch, a different part. A moulded bump on a plastic hood is also a different row. These lugs are silent.',
        '<b>Making it.</b> Open lug sectors draw in a two-plate tool. This coupon is geometry; it is not a lens mount, and force is unmeasured.'
      ]
    },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'Twist to align the gaps, then withdraw along +Z. Reverse to close.', affects: 'all' },
      { key: 'twist', label: 'Lock twist', min: 35, max: 80, step: 1, unit: '°', note: 'How far the lugs run under the roofs. Real EF angle unverified; 60° is the catalogue memory.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .45, step: .05, unit: ' mm', note: 'Radial and axial fit, with extra margin at the entry gaps.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 330 220',
    readouts: (p, d) => [
      ['Fit / slot edge', `${d.c.toFixed(2)} / ${d.slotGap.toFixed(2)} mm`, 'ok'],
      ['Click vs overlap', 'no click, by design; clickAt null; overlapAt ' + d.overlapAt.toFixed(2), 'ok'],
      ['Detent', 'none on the lugs — the click is L1-07\'s pin, not drawn', 'ok'],
      ['Lug land / radial capture', `${d.land.toFixed(2)} / ${d.capture.toFixed(2)} mm`, d.land < p.minLand && p.s < p.turnEnd ? 'warn' : 'ok'],
      ['Withdrawal', d.released > 0 ? d.released.toFixed(2) + ' mm above roofs' : 'twist to align, then lift', 'ok'],
      ['Twist now', (d.theta / rad).toFixed(0) + '° of ' + p.twist + '°', 'ok']
    ],
    works: { touch: [['bayonet', 'roof']], moves: ['male', 'bayonet'], stays: ['female', 'roof'] },
    parts: [
      { n: 1, name: 'Female ring / sectioned wall', tok: '--p3' },
      { n: 2, name: 'Male flange', tok: '--p4' },
      { n: 3, name: 'Three bayonet lugs', tok: '--p5', qty: 3 },
      { n: 4, name: 'Roof shoulders', tok: '--p6', qty: 3 }
    ].map(x => ({ qty: x.qty || 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [-6, 2, 11], span: 68, theta: -1.28, phi: 1.02 }
  });
})();
