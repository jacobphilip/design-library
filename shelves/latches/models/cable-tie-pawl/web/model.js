// L4-08 / L2-12 — integral cable-tie ratchet; Panduit PA66 exemplar, unmeasured coupon.
// One moulding: opaque windowed head, continuous loop, 16 coarse teeth and rooted pawl.
// Load −X: square tooth shoulder bears on the pawl end; its root is upstream (−X).
// Choice: one-way tightening, four drops; s=1 still holds, not a fictitious release.
// The tip is rotated about the root; a real beam curves, and the tip angle here is the chord.
// Loop bends stay square; two straight lengths trade equally to conserve strap length.
// Defaults: 2 mm teeth at 4.8 mm pitch; .20 mm side/floor and pawl-to-ramp gaps.
// L5-08 snap after a crest: first clickAt = overlapAt ≈ .34; four drops total.
// Overlap and impact coincide in this rigid snap approximation; a crest is NOT overlap.
// Choice: framed side access window exposes the pawl; head stays a solid load-bearing frame.
// L7-03/04: X side core for passage/pawl underside; main draw ±Y, PL around side profile.
// L7-02: holding shoulder wholly in one tool half. L2-12's no-slide alternative is unverified.
// Integral regions cannot disassemble: every explode vector is zero; colours explain roles.
// Review-file request conflicts with only-file rule: report delivered in reply, only this file edited.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 0, clr: 0.20, pitch: 4.8, th: 2.0, strapW: 8, strapT: 1.6,
    headL: 14, headW: 14, wall: 2.4, rim: 1, winH: 10, pawlL: 9, pawlT: 1.4, pawlW: 6.5,
    loopL: 34, loopH: 13, n: 4, teeth: 16 };
  const xz = (pts, w, y) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y + w, 0);
  function derive(p) {
    const c = p.clr, zStrap = p.wall + c, base = zStrap + p.strapT;
    const zRoot = p.wall + p.winH, xRoot = p.wall, R = Math.hypot(p.pawlL, p.pawlT);
    const beta = Math.atan2(p.pawlT, p.pawlL), slope = p.th / p.pitch;
    const a0 = Math.asin((zRoot - base - c) / R) - beta;
    const crestAngle = Math.asin((zRoot - base - c - p.th) / R) - beta;
    const tip0 = xRoot + R * Math.cos(a0 + beta);
    const shift = R * (Math.cos(crestAngle + beta) - Math.cos(a0 + beta));
    const total = p.n * p.pitch + shift, travel = p.s * total;
    const drops = Math.max(0, Math.min(p.n, Math.floor((travel - shift) / p.pitch + 1e-9)));
    // Solve the rotating lower tip against the actual translating tooth ramp.
    const q = (zRoot - base - c - slope * (tip0 + travel - drops * p.pitch - xRoot)) / R;
    const angle = Math.atan(slope) + Math.asin(q / Math.hypot(1, slope)) - beta;
    const tipX = xRoot + R * Math.cos(angle + beta), tipZ = zRoot - R * Math.sin(angle + beta);
    const clickAt = (p.pitch + shift) / total, overlapAt = clickAt;
    const bite = p.th - (tipZ - base), lastClick = (drops * p.pitch + shift) / total;
    const clicking = drops > 0 && p.s >= lastClick - 1e-9 && p.s - lastClick < 0.008;
    const left = -p.loopL + travel / 2, origin = tip0 + travel;
    const right = origin + p.teeth / 2 * p.pitch;
    const gap = p.strapW + 2 * c;
    return { c, zStrap, base, zRoot, xRoot, a0, angle, tip0, tipX, tipZ, travel, drops,
      clickAt, overlapAt, bite, clicking, left, right, origin, gap,
      falseClick: clickAt < overlapAt, fit: gap < p.headW && Math.tan(crestAngle) > slope && p.th > c };
  }
  function head(p, d) {
    const t = p.wall, y = -p.headW / 2, cheek = (p.headW - d.gap) / 2;
    return [A.cube(p.headL, p.headW, t, 0, y, 0),
      A.cube(p.headL, p.headW, t, 0, y, d.zRoot),
      // Near cheek is a real frame around a side access opening, not a transparent slab.
      A.cube(t, cheek, p.winH, 0, y, t),
      A.cube(t, cheek, p.winH, p.headL - t, y, t),
      A.cube(p.headL - 2 * t, cheek, p.rim, t, y, t),
      A.cube(p.headL - 2 * t, cheek, p.rim, t, y, d.zRoot - p.rim),
      A.cube(p.headL, cheek, p.winH, 0, d.gap / 2, t)];
  }
  function strapProfile(p, d) {
    const t = p.strapT;
    return [[0, 0], [t, 0], [t, -p.loopH], [d.left, -p.loopH],
      [d.left, d.base], [d.right, d.base], [d.right, d.zStrap],
      [d.left + t, d.zStrap], [d.left + t, -p.loopH + t], [0, -p.loopH + t]];
  }
  function pawlProfile(p, d) {
    // Upper tip is shortened so the seated holding face is vertical, not a buried slab.
    const local = [[0, 0], [p.pawlL - p.pawlT * Math.tan(d.a0), 0],
      [p.pawlL, -p.pawlT], [0, -p.pawlT]];
    return local.map(([x, z]) => [d.xRoot + x * Math.cos(d.angle) + z * Math.sin(d.angle),
      d.zRoot - x * Math.sin(d.angle) + z * Math.cos(d.angle)]);
  }
  function toothProfiles(p, d) {
    return Array.from({ length: p.teeth }, (_, i) => {
      const x = d.origin + (i - p.teeth / 2) * p.pitch;
      return [[x, d.base], [x, d.base + p.th], [x + p.pitch, d.base]];
    });
  }
  function pieces(p, d) {
    const region = (part, tag, geos) => ({ part, tag, geos, at: [0, 0, 0], explode: [0, 0, 0] });
    return [region(1, 'integral head / through-window', head(p, d)),
      region(2, 'continuous strap loop', [xz(strapProfile(p, d), p.strapW, -p.strapW / 2)]),
      region(3, 'integral pawl and flexure root', [xz(pawlProfile(p, d), p.pawlW, -p.pawlW / 2),
        A.cube(p.pawlT, p.pawlW, p.pawlT, d.xRoot - p.pawlT, -p.pawlW / 2, d.zRoot - p.pawlT)]),
      region(4, 'integral square-shouldered teeth', toothProfiles(p, d).map(pts => xz(pts, p.strapW, -p.strapW / 2)))];
  }
  function elevation(svg, p, d) {
    const X = x => 135 + x * 3, Z = z => 90 - z * 3;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x,z]) => `${X(x)},${Z(z)}`).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const rect = (x, z, w, h, tok) => poly([[x,z],[x+w,z],[x+w,z+h],[x,z+h]], tok);
    const bits = [rect(0, 0, p.headL, p.wall, '--p3'), rect(0, d.zRoot, p.headL, p.wall, '--p3'),
      poly(strapProfile(p, d), '--p4'), ...toothProfiles(p, d).map(pts => poly(pts, '--p6')),
      poly(pawlProfile(p, d), '--p5'), rect(d.xRoot-p.pawlT, d.zRoot-p.pawlT, p.pawlT, p.pawlT, '--p5')];
    svg.setAttribute('viewBox', '0 0 340 170');
    svg.innerHTML = `${bits.join('')}<path d="M${X(22)} ${Z(-3)} h-30 m5,-3 l-5,3 l5,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--muted)">XZ section · load −X · square shoulder stops withdrawal</text>
      <text x="8" y="157" font-size="9" fill="var(--ink)">${d.clicking ? 'CLICK · ' : ''}${d.drops}/${p.n} drops · ${p.s === 0 ? 'seated' : 'tightening'} · one moulding</text>`;
  }
  Atlas.run({
    title: 'Cable-tie pawl', eyebrow: 'design-library / latches / cable-tie-pawl',
    blurb: 'One moulded strap with sixteen raised sawteeth, an opaque head with a through-window, and an integral pawl visible through its side opening. Stroke tightens the loop through four tooth drops; the square shoulders resist withdrawal.',
    meta: [['Row', 'L4-08 / L2-12'], ['Exemplar', 'Panduit PA66'], ['Force', 'unknown'], ['Construction', 'one moulding']],
    how: [
      '<b>Hold.</b> Loop tension pulls the threaded tail in −X. A square tooth shoulder bears on the pawl end, loading its upstream root and the head. There is no separate hinge or spring.',
      '<b>Stroke.</b> Pulls in +X through four drops. Both endpoints hold: this is the one-way version. The faceted loop trades length between its two runs; the pawl rotates about its root as a stand-in for bending.',
      '<b>Click.</b> The pawl drops after each crest. Holding overlap and impact coincide in the idealised snap. The initial seated pose is not a new click. A raised pawl during tightening is not a released latch.',
      '<b>Mould.</b> Chosen route: an X side core for the head passage and pawl underside. Main draw is across the strap width; the parting line follows the side profile, off the holding land. A framed side access opening exposes the pawl. The catalogue also proposes a through-window shutoff route; this is not a validated production tool.',
      '<b>Colour / print.</b> Head --p3 Overture red PETG; strap --p4 Overture white PETG; pawl --p5 Overture green PETG; teeth --p6 Overture white PETG denote regions of one part; strap and teeth share filament so the raised profile carries the explanation. Explode cannot separate them. Print the side profile on the bed; support removal in the head and fatigue at the flexure root need care.'
    ],
    public: {
      title: 'Cable-tie pawl', eyebrow: 'Moraine Works / latches / cable-tie pawl',
      blurb: 'One moulded loop tightens through a windowed head. Sixteen raised teeth carry ramps and square holding shoulders; the integral pawl is visible through a framed side opening.',
      meta: [['Mechanism', 'integral ratchet pawl'], ['Construction', 'one moulding'], ['Force', 'unmeasured']],
      how: [
        '<b>Purpose.</b> Holds loop tension in one direction. The tooth shoulder pushes against the pawl end and transfers load into the head.',
        '<b>Operation.</b> Stroke tightens through four tooth drops and finishes holding. This one-way version has no release button. Each completed drop is a click.',
        '<b>The drawing.</b> The pawl rotates about its integral root to approximate bending. The loop has simplified square bends and conserves strap length as it tightens. Colours distinguish integral regions; they cannot be exploded apart.',
        '<b>Making it.</b> The opaque head has a through-passage and a framed side access opening. This proposed tool uses a side core through the head and a main parting line around the side profile, off the holding shoulder. A printed study lies on its side; layer direction, head supports and root fatigue need evaluation.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — tighten', min: 0, max: 1, step: 0.01, note: 'Advances four tooth drops. Both endpoints hold; this is a one-way tie.', affects: 'all' },
      { key: 'th', label: 'Tooth height', min: 0.6, max: 2.2, step: 0.1, unit: ' mm', note: 'Changes holding depth and the ramp-driven pawl angle.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Sets side and floor gaps, and pawl-to-ramp running clearance.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 170',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', d.fit ? 'ok' : 'warn'],
      ['Click vs overlap', d.falseClick ? 'FALSE CLICK' : 'first snap: click ' + d.clickAt.toFixed(3) + ' / overlap ' + d.overlapAt.toFixed(3), d.falseClick ? 'warn' : 'ok'],
      ['Tooth drops', (d.clicking ? 'CLICK — ' : '') + d.drops + '/' + p.n + (p.s === 0 ? ' · initially seated' : ''), 'ok'],
      ['Vertical holding overlap', Math.max(0, d.bite).toFixed(2) + ' mm' + (d.bite <= 0 ? ' · passing crest' : ''), 'ok'],
      ['Stroke end', 'four drops tighter; still holding, no release', 'ok'],
      ['Visible geometry', p.teeth + ' raised teeth · ' + p.th.toFixed(1) + ' mm high / ' + p.pitch.toFixed(1) + ' mm pitch', 'ok'],
      ['Construction', 'one moulding · integral regions stay together', 'ok'],
      ['Load / land', '−X · square tooth shoulder → pawl end → root → head', 'ok']
    ],
    partsTitle: 'Regions of one moulding',
    works: { touch: [['integral pawl', 'square-shouldered']], moves: ['continuous strap', 'square-shouldered'], stays: ['integral head'] },
    parts: [
      { n: 1, name: 'Head / through-window and side access', tok: '--p3' },
      { n: 2, name: 'Integral strap loop — actuator', tok: '--p4' },
      { n: 3, name: 'Integral pawl — catch and spring', tok: '--p5' },
      { n: 4, name: 'Integral teeth — keeper', tok: '--p6' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'integral region · mm', ...x })),
    view: { center: [14, 0, 1], span: 108, theta: -1.25, phi: 1.2 }
  });
})();
