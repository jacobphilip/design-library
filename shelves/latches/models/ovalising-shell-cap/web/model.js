// L2-18 ALTERNATIVE — pill-vial cap, not the squeeze-and-turn cleaner cap.
// Squeeze opposite sides (±Y): the shell goes oval, lugs at ±X clear the neck bead, then the cap lifts.
// ⚠ Nothing deforms in this library. Intermediate ovals are DRAWN from the stroke (a+b constant,
// an inextensible hoop to first order), NOT SIMULATED. No hoop stiffness, no wall stress. Force unknown.
// Load +Z (pull the cap): lug top → bead underside → neck. Squeeze is what makes the lug miss the bead.
// Stroke 0 held; 0→sqEnd squeeze; sqEnd→1 lift only once the lugs are radially clear.
// Click is the close-snap at s=0; opening is silent. Defaults: clickAt 0, overlapAt .38.
// Section +Y; closed half-annular extrusions leave the vial bore and lug undercut genuinely empty.
// Bore accommodates the bead at maximum ovality; longer lugs retain 2.2 mm engagement, .20 mm neck gap.
// Integral cap/pad/lugs explode together: snap-release jump, axial withdrawal, then sideways.
// Mould: thin hoop, lugs on the PL, side action N; no thread on this vial (bead only). clr .20 (floor .05).
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: .2, sq: 3.2, sqEnd: .55, lift: 10, ri: 16, t: 2.2, rin: 6.6,
    rn: 10.2, rb: 11.6, zb0: 16, zb1: 18.8, zn: 24, z0: 0, zSkirt: 10, zTop: 26, top: 2.4,
    lugD: 6.6, lugT: 3.2, lugW: 6.4, padW: 11, padH: 2.2, padZ0: 12, padZ1: 20,
    exLift: 28, exSide: 36, n: 40 };
  const clamp = x => Math.max(0, Math.min(1, x));
  function derive(p) {
    const c = Math.max(.05, p.clr);
    const track = Math.min(p.rn, p.ri - p.lugD - c), beadR = Math.min(p.rb, p.ri - c);
    const overlap = beadR - (p.ri - p.lugD);
    const ov = Math.min(1, p.s / p.sqEnd) * p.sq, a = p.ri + ov, b = p.ri - ov;
    const face = p.ri - p.lugD + ov, radial = beadR - face, clears = p.sq >= overlap + c;
    const L = radial > 0 ? 0 : p.lift * clamp((p.s - p.sqEnd) / (1 - p.sqEnd));
    const zl1 = p.zb0 - c, zl0 = zl1 - p.lugT;
    const overlapAt = clears ? +(p.sqEnd * overlap / p.sq).toFixed(2) : null, clickAt = 0;
    return { c, overlap, ov, a, b, face, radial, clears, L, zl0, zl1, overlapAt, clickAt,
      falseClick: !clears, track, beadR, neckGap: b - track, beadGap: b - beadR, lugNeck: face - track,
      liftAbove: zl0 + L - p.zb1 };
  }
  function halfEllipse(a, b, n) {
    return Array.from({ length: n + 1 }, (_, k) => { const f = PI * k / n; return [a * Math.cos(f), b * Math.sin(f)]; });
  }
  function halfRing(a, b, t, n) { return A.poly(halfEllipse(a + t, b + t, n).concat(halfEllipse(a, b, n).reverse())); }
  function lugShape(p, d, sgn) {
    const pts = [[d.face, 0]], yw = p.lugW / 2;
    for (let k = 0; k <= p.n; k++) {
      const f = PI * k / p.n, x = d.a * Math.cos(f), y = d.b * Math.sin(f), [px, py] = pts[pts.length - 1];
      if (y >= yw) { pts.push([px + (x - px) * (yw - py) / (y - py), yw]); break; }
      pts.push([x, y]);
    }
    pts.push([d.face, yw]);
    return A.poly(pts.map(([x, y]) => [sgn * x, y]));
  }
  function pieces(p, d) {
    const ring = (ro, ri, z0, z1) => A.extrude(halfRing(ri, ri, ro - ri, p.n), z1 - z0, z0);
    const vial = [ring(p.rn, p.rin, p.z0, p.zSkirt), ring(d.track, p.rin, p.zSkirt, p.zn)];
    const bead = [ring(d.beadR, d.track, p.zb0, p.zb1)];
    const shell = [A.extrude(halfRing(d.a, d.b, p.t, p.n), p.zTop + p.top - p.zSkirt, p.zSkirt),
      A.extrude(A.poly(halfEllipse(d.a + p.t, d.b + p.t, p.n)), p.top, p.zTop)];
    const lugs = [1, -1].map(sgn => A.extrude(lugShape(p, d, sgn), p.lugT, d.zl0));
    const pad = A.cube(p.padW, p.padH, p.padZ1 - p.padZ0, -p.padW / 2, d.b + p.t, p.padZ0);
    const capPath = [[0, 0, p.exLift], [0, p.exSide, 0]];
    return [
      { part: 1, tag: 'pill vial / body / sectioned bore', geos: vial, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'squeeze pad / actuator', geos: [pad], at: [0, 0, d.L], explode: capPath, jump: true },
      { part: 3, tag: 'internal lugs / catch', geos: lugs, at: [0, 0, d.L], explode: capPath, jump: true },
      { part: 4, tag: 'neck bead / keeper', geos: bead, at: [0, 0, 0], stage: 1,
        explode: [[0, 0, p.exLift], [-p.exSide, 0, 0]] },
      { part: 5, tag: 'ovalising shell / drawn oval / bore', geos: shell, at: [0, 0, d.L],
        explode: capPath, jump: true }
    ];
  }
  function elevation(svg, p, d) {
    const X = x => 150 + x * 4, Y = y => 120 - y * 4, ell = (a, b) => `<ellipse cx="150" cy="120" rx="${a * 4}" ry="${b * 4}"`;
    const lug = sgn => `<rect x="${X(sgn > 0 ? d.face : -d.a)}" y="${Y(p.lugW / 2)}" width="${p.lugD * 4}" height="${p.lugW * 4}" fill="var(--p5)"/>`;
    svg.setAttribute('viewBox', '0 0 300 250');
    svg.innerHTML = `${ell(d.a + p.t, d.b + p.t)} fill="var(--p1)"/>${ell(d.a, d.b)} fill="var(--stage)"/>
      <circle cx="150" cy="120" r="${d.beadR * 4}" fill="var(--p6)"/><circle cx="150" cy="120" r="${d.track * 4}" fill="var(--p3)"/>
      <circle cx="150" cy="120" r="${p.rin * 4}" fill="var(--stage)"/>${lug(1)}${lug(-1)}
      <rect x="${X(-p.padW / 2)}" y="${Y(d.b + p.t + p.padH)}" width="${p.padW * 4}" height="${p.padH * 4}" fill="var(--p4)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">PLAN · squeeze ±Y · lugs at ±X on the cut · DRAWN, not simulated</text>
      <text x="8" y="238" font-size="9" fill="var(--ink)">oval ${d.ov.toFixed(2)} mm · ${d.radial > 0 ? 'lug under bead ' + d.radial.toFixed(2) : 'lug clear ' + (-d.radial).toFixed(2)} mm</text>`;
  }
  Atlas.run({
    title: 'Ovalising pill-vial cap', eyebrow: 'design-library / latches / ovalising-shell-cap',
    blurb: 'Squeeze opposite sides of a pill-vial cap. The shell is drawn oval, its lugs step off the neck bead, and the cap lifts. Intermediate shapes are drawn, not simulated.',
    meta: [['Row', 'L2-18 alternative'], ['Exemplar', 'pill-vial squeeze cap'], ['Oval', 'drawn, not simulated'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Pulling the cap +Z loads each lug top on the bead underside. The thin hoop is the spring. Force unknown. This is the bead-and-lug vial, not the two-piece squeeze-and-turn cleaner cap.',
      '<b>Stroke.</b> 0 is round and held. 0 to 0.55 squeezes ±Y; the hoop is drawn as an ellipse with a+b constant, so the ±X lug faces move out. Lift starts only after the lugs are radially clear of the bead — otherwise the readout warns and the cap stays down.',
      '<b>Drawn, not simulated.</b> Every intermediate oval is geometry driven by the stroke. No hoop stiffness, no wall stress, no child-resistance rating. A real shell bows and may take an oval set; this one does not.',
      '<b>Click.</b> Close-snap at s=0 (shell rebound under the bead). Opening is silent. overlapAt is when the drawn lug face clears the bead.',
      '<b>Section.</b> +Y kept. Closed annular walls expose the vial bore and neck undercut; the lugs sit under the bead on the cut. The cap bore accommodates the bead throughout the oval stroke. Explode withdraws the integral cap, pad and lugs together with a snap-release jump, then removes the bead.',
      '<b>Print.</b> Vial upright; shell on its section. Lugs on the parting line, side action N. No thread on this vial.',
      '<b>Colour.</b> Vial --p3 Overture red PETG; pad --p4 Overture white PETG; lugs --p5 Overture green PETG; bead --p6 Overture black PETG; spring shell --p1 Anycubic purple PETG.'
    ],
    public: {
      title: 'Ovalising pill-vial cap', eyebrow: 'Moraine Works / latches / ovalising shell',
      blurb: 'Squeeze the cap into an oval and its lugs step off the neck bead. The oval is drawn from the stroke, not computed from the plastic.',
      meta: [['Mechanism', 'squeeze to ovalise'], ['Oval', 'drawn, not simulated'], ['Force', 'unmeasured']],
      how: [
        'Stroke 0 is held. Squeezing opposite sides draws the shell as an oval so the internal lugs clear the neck bead; then the cap lifts. Lift is blocked until the lugs are clear.',
        'Every in-between shape is drawn from the stroke. It is not a stress model and it does not claim a squeeze force.',
        'The shell is sectioned with the lugs on the cut so a lug against the bead is visible. The vial neck is the bore the lugs run in.',
        'A production hoop this thin wants a uniform wall and lugs on the parting line. This vial has a bead, not a thread.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 0.55 oval; 1 lifted', min: 0, max: 1, step: .01, note: 'Squeeze first. Lift starts only after the drawn lugs clear the bead.', affects: 'all' },
      { key: 'sq', label: 'Squeeze per side at full', min: .8, max: 4, step: .2, unit: ' mm', note: 'How far each pad pushes the wall in. Lug faces move out by the same amount (a+b constant).', affects: 'all' },
      { key: 'lugD', label: 'Lug radial depth', min: 6, max: 7.2, step: .2, unit: ' mm', note: 'Engagement under the bead. Too deep and this squeeze never clears.', affects: 'all' },
      { key: 'clr', label: 'Running clearance', min: .05, max: .35, step: .05, unit: ' mm', note: 'Axial gap lug-to-bead when held.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 250',
    readouts: (p, d) => [
      ['Radial engagement', d.radial > 0 ? d.radial.toFixed(2) + ' mm of lug under the bead' : 'lug clear by ' + (-d.radial).toFixed(2) + ' mm', d.overlap <= 0 ? 'warn' : 'ok'],
      ['Click vs overlap', d.clears ? `${p.s === 0 ? 'CLICK — close-snap; ' : ''}open: overlap 0 at s ${d.overlapAt}; click at s 0` : 'squeeze never clears the bead — cap stays down', d.clears ? 'ok' : 'warn'],
      ['Phase', p.s === 0 ? 'HELD — lugs under bead, shell round' : p.s < p.sqEnd ? 'squeezing — oval DRAWN, not simulated' : d.radial > 0 ? 'waiting to clear before lift' : p.s < 1 ? 'lifting, squeeze held' : 'RELEASED', 'ok'],
      ['Shell inner axes', `${d.a.toFixed(1)} × ${d.b.toFixed(1)} mm — drawn, not simulated`, 'ok'],
      ['Wall to neck at ±Y', d.neckGap.toFixed(2) + ' mm at this oval', d.neckGap < d.c ? 'warn' : 'ok'],
      ['Bore to bead at ±Y', d.beadGap.toFixed(2) + ' mm at this oval', d.beadGap < d.c ? 'warn' : 'ok'],
      ['Lug above bead', d.L > 0 && d.liftAbove > 0 ? d.liftAbove.toFixed(1) + ' mm' : 'not lifted', 'ok'],
      ['Assembly', 'push on; the bead cams the lugs over and the hoop snaps round', 'ok']
    ],
    works: { touch: [['internal lugs','neck bead'],['internal lugs','ovalising shell']], moves: ['ovalising shell','internal lugs','squeeze pad'], stays: ['pill vial','neck bead'] },
    parts: [
      { n: 1, name: 'Pill vial', tok: '--p3' },
      { n: 2, name: 'Squeeze pad', tok: '--p4' },
      { n: 3, name: 'Internal lugs', tok: '--p5' },
      { n: 4, name: 'Neck bead', tok: '--p6' },
      { n: 5, name: 'Ovalising shell', tok: '--p1', opacity: .82 }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 4, 16], span: 58, theta: -1.28, phi: 1.25 }
  });
})();
