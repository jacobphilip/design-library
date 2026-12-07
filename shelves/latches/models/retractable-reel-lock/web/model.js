// L1-18 — retractable-reel lock; Flexi leash / badge reel, coupon not a teardown.
// Load: clock-spring rewind (CCW from +Z) → steep tooth face → pawl nose → housing.
// Choice: s=0 pawl seated (holds), button pressed flush. Stroke pops the button OUT and
// the pawl with it. The pawl DROPS IN on return — the lock, and the L5-08 click.
// ⭐⭐ REBUILT 2026-09-19. This was drawn press-to-RELEASE, inverting the real Flexi
// lock/free slider "to make press-to-release the teaching stroke". The inversion is what
// broke it: a rim button pressed INWARD cannot drive a pawl OUTWARD without a lever, so
// the button ended up a floating cube 5.27 mm from anything, at a z the pawl never
// reaches, driving nothing. bears.js found it. The real device is press-to-LOCK and it
// satisfies the shelf convention as it stands — s=0 engaged and holding, s=1 released
// with visible clearance — so the honest geometry and the convention never conflicted.
// Rigid pawl, no flexure. Clock spring is a flat envelope IN THE SPOOL BORE; coils not animated.
// Pawl nose is a point in the gullet; flanks miss the teeth. Roof is a rim, so the spring
// leaves along the spool axis through the open bore. clickAt 0; overlapAt ≈ .60 at defaults.
// Defaults: clr .20; 8 teeth × 3.2 mm; housing sectioned at y=0, kept on +Y.
// Mould: housing split on the PL (INDEX); ratchet open-shut; bought clock spring (L6-11).
(function () {
  const A = Atlas, PI = Math.PI, TAU = 2 * PI;
  const P = { s: 0, clr: .20, R: 24, wall: 3, floor: 2.4, roof: 2.4, H: 16,
    hubR: 3.6, spoolR: 14, spoolT: 3.2, spoolZ: 2.4, n: 8, th: 3.2,
    springT: 2, springZ: 3, pawlL: 6.5, pawlW: 3.2, pawlT: 3.2,
    btnW: 3.0, btnD: 5, btnH: 5.2, travel: 3.5, exZ: 22, exSpring: 34 };
  const sector = (ro, ri, a0, a1, h, z) => A.extrude(A.arcSector(ro, ri, a0, a1), h, z);
  function derive(p) {
    const c = Math.max(.05, p.clr), dx = p.travel * p.s;
    const overlapAt = (p.th - c) / p.travel, clickAt = 0, springRo = 11.1;
    const pawlX = p.spoolR + c + dx;
    // ⭐ CONTACT AS AN INVARIANT. The button's inner face is not placed near the pawl's
    // outer end — it IS the pawl's outer end, one expression used twice. Button and pawl
    // are a rigid slider, so no parameter, and no value of s, can open a gap between them.
    return { c, dx, overlapAt, clickAt, clear: dx - (p.th - c),
      falseClick: clickAt > overlapAt || p.th <= c,
      pawlX, btnX: pawlX + p.pawlL, btnZ: p.spoolZ + p.pawlT / 2 - p.btnH / 2,
      proud: pawlX + p.pawlL + p.btnW - p.R,
      wall: p.R - p.wall - p.spoolR - p.th, spoolRi: springRo + c, springRo };
  }
  function tooth(p, i) {
    const pitch = TAU / p.n, a = (i + .5) * pitch, h = pitch * .36, r = p.spoolR, t = p.th;
    return A.extrude(A.poly([
      [r * Math.cos(a - h), r * Math.sin(a - h)],
      [(r + t) * Math.cos(a - h * .22), (r + t) * Math.sin(a - h * .22)],
      [(r + t) * Math.cos(a + h), (r + t) * Math.sin(a + h)],
      [r * Math.cos(a + h), r * Math.sin(a + h)]]), p.spoolT, p.spoolZ);
  }
  function pawlPts(p, d) {
    const n = d.pawlX, w = p.pawlW / 2, sh = n + p.th + d.c + .4;
    return [[n, 0], [sh, w], [n + p.pawlL, w], [n + p.pawlL, -w], [sh, -w]];
  }
  function pieces(p, d) {
    const a0 = .32, hub = p.hubR + d.c;
    const house = [
      sector(p.R, p.hubR, a0, PI, p.floor, 0),
      sector(p.R, p.R - p.wall, a0, PI, p.H - p.floor - p.roof, p.floor),
      sector(p.R, p.R - p.wall, a0, PI, p.roof, p.H - p.roof),
      A.cyl(p.hubR, p.hubR, p.H - p.roof, 0, 0, 0, 32)];
    const spool = [A.tube(p.spoolR, d.spoolRi, p.spoolT, 0, 0, p.spoolZ),
      ...Array.from({ length: p.n }, (_, i) => tooth(p, i))];
    const spring = [5.6, 7.8, 10].map(r => A.tube(r + 1.1, r, p.springT, 0, 0, p.springZ));
    return [
      { part: 1, tag: 'housing / sectioned bore and button window', geos: house, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'lock button', geos: [A.cube(p.btnW, p.btnD, p.btnH, d.btnX, -p.btnD / 2, d.btnZ)],
        at: [0, 0, 0], explode: [p.R + 10, 0, 12] },
      { part: 3, tag: 'pawl', geos: [A.extrude(A.poly(pawlPts(p, d)), p.pawlT, p.spoolZ)],
        at: [0, 0, 0], explode: [p.R + 10, 0, 0], stage: 1 },
      { part: 4, tag: 'ratchet teeth / spool drum', geos: spool, at: [0, 0, 0], explode: [0, 0, p.exZ] },
      { part: 5, tag: 'clock spring envelope', geos: spring, at: [0, 0, 0],
        explode: [0, 0, p.exSpring], stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 4.1, X = x => 152 + x * k, Y = y => 150 - y * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const half = (r, tok) => poly(Array.from({ length: 25 }, (_, i) => { const a = i * PI / 24; return [r * Math.cos(a), r * Math.sin(a)]; }).concat([[0, 0]]), tok);
    const teeth = Array.from({ length: p.n }, (_, i) => {
      const pitch = TAU / p.n, a = (i + .5) * pitch, h = pitch * .36, r = p.spoolR, t = p.th;
      return poly([[r * Math.cos(a - h), r * Math.sin(a - h)], [(r + t) * Math.cos(a - h * .22), (r + t) * Math.sin(a - h * .22)],
        [(r + t) * Math.cos(a + h), (r + t) * Math.sin(a + h)], [r * Math.cos(a + h), r * Math.sin(a + h)]], '--p6');
    }).join('');
    svg.setAttribute('viewBox', '0 0 320 250');
    svg.innerHTML = `${half(p.R, '--p3')}${half(p.R - p.wall, '--stage')}${half(p.spoolR, '--p6')}
      ${teeth}${poly(pawlPts(p, d), '--p5')}
      ${poly([[d.btnX, -p.btnD / 2], [d.btnX + p.btnW, -p.btnD / 2], [d.btnX + p.btnW, p.btnD / 2], [d.btnX, p.btnD / 2]], '--p4')}
      <path d="M${X(-10)} ${Y(p.R + 2)} h-18 m5,-3 l-5,3 l5,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="16" font-size="9" fill="var(--ink)">PLAN · +Y housing kept · rewind ↻ · steep face stops the spool</text>
      <text x="8" y="240" font-size="9" fill="var(--ink)">${p.s === 0 ? 'CLICK / PAWL DROPPED IN' : d.clear > 0 ? 'RELEASED' : 'withdrawing'} · button proud ${d.proud.toFixed(1)} mm · pawl +X ${d.dx.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Retractable-reel lock', eyebrow: 'design-library / latches / retractable-reel-lock',
    blurb: 'A toothed spool under a flat clock spring. The rim button and the pawl are one slider: pressed flush the pawl sits in a gullet and holds rewind; let it out and the spool runs free.',
    meta: [['Row', 'L1-18'], ['Exemplar', 'Flexi leash / badge reel'], ['Force', 'unknown']],
    how: [
      '<b>Hold.</b> Clock-spring rewind torque bears the steep tooth face on the pawl nose, then the housing. The bought spring is a flat envelope in the spool bore; its rate is not modelled.',
      '<b>Stroke.</b> Button and pawl are one rigid slider — the button\u2019s inner face <i>is</i> the pawl\u2019s outer end, so they cannot part. At s=0 the button sits flush in the rim and the pawl is down in a gullet. Run the stroke and both travel +X together until the nose clears the tooth tips and the button stands proud. Press it back and the pawl drops in \u2014 that is the lock, and the real Flexi action.',
      '<b>Click.</b> L5-08, pawl over a tooth, on return. Overlap is restored before the seated click at s=0. Release itself is quiet. Force unknown.',
      '<b>Mould.</b> Housing split on the parting line, ratchet open-shut, no side action. The clock spring is bought (L6-11), not moulded. Print the housing on its section face; keep elephant foot off the tooth lands.',
      '<b>Colour.</b> Housing --p3 Overture red PETG; button --p4 Overture white PETG; pawl --p5 Overture green PETG; spool and teeth --p6 Overture black PETG; clock spring --p1 Anycubic grey PETG envelope.'],
    public: {
      title: 'Retractable-reel lock', eyebrow: 'Moraine Works / latches / retractable reel lock',
      blurb: 'A pawl dropped into spool teeth holds a clock-spring reel. The button is the pawl\u2019s own outer end — press it flush to lock, let it out to run free.',
      meta: [['Mechanism', 'button-driven pawl on a toothed spool'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Hold a retractable reel against its clock spring. The steep tooth face bears on the pawl nose.',
        '<b>Stroke.</b> The button and the pawl are one piece of travel. Pressed flush, the pawl is in the teeth and the reel is held; let it out and the pawl leaves. Press to lock is what the real badge reel and dog leash do.',
        '<b>Click.</b> The pawl seating on return. Opening is quiet. The housing is sectioned so the spool, spring and pawl stay visible.',
        '<b>Making it.</b> Split the housing on its parting line; buy the clock spring. This coupon shows geometry; force is unmeasured.'] },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — release', min: 0, max: 1, step: .01, note: 'Button and pawl travel out together. Reverse to press the button flush and drop the pawl into the teeth.', affects: 'all' },
      { key: 'th', label: 'Tooth height', min: 2.0, max: 4.0, step: .1, unit: ' mm', note: 'Holding depth. Below clearance the pawl cannot catch.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .45, step: .05, unit: ' mm', note: 'Hub bore, pawl-to-tooth gap, running fits.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '0 0 320 250',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK' : 'return 1→0: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Pawl', d.falseClick ? 'FALSE CLICK' : (p.s === 0 ? 'CLICK / DROPPED IN' : d.clear > 0 ? 'CLEAR of the teeth' : 'still in a gullet'), d.falseClick ? 'warn' : 'ok'],
      ['Nose past tooth tip', d.clear.toFixed(2) + ' mm', p.s === 1 && d.clear <= 0 ? 'warn' : 'ok'],
      ['Button proud of the rim', d.proud.toFixed(2) + ' mm', 'ok'],
      ['Channel outside the teeth', d.wall.toFixed(2) + ' mm', d.wall < 2 ? 'warn' : 'ok'],
      ['Clock spring', 'flat envelope in the spool bore, rate unknown', 'ok'],
      ['Load / land', 'rewind ↻ · steep tooth face → pawl nose → housing', 'ok']],
    works: { touch: [['pawl', 'ratchet'], ['lock button', 'pawl']],
      moves: ['lock button', 'pawl'], stays: ['housing', 'ratchet'] },
    parts: [
      { n: 1, name: 'Sectioned housing', tok: '--p3' },
      { n: 2, name: 'Lock button', tok: '--p4' },
      { n: 3, name: 'Pawl', tok: '--p5' },
      { n: 4, name: 'Toothed spool', tok: '--p6' },
      { n: 5, name: 'Clock spring envelope', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [2, 6, 8], span: 68, theta: -1.35, phi: .85 }
  });
})();
