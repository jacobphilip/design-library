// L4-13 — Push-paddle cooler lid. Exemplar: Igloo / marine flush paddle latch. Coupon, not a teardown.
// Load +Z (lid lift): the hook's top face bears on the underside of the keeper lip on the cooler body.
// Click: the hook snapping back under the lip when the lid closes (L5-11 hook over a ramp);
// clickAt = 0 on close. Release is quiet.
// One moulding with a living hinge: the paddle hangs in a pocket in the lid rim on a thin web at
// mid-height. The web is the pivot AND the return spring. Drawn as two rigid half-links meeting at
// the pivot, the moving half turned with the paddle — a real web curves; the angle here is the chord.
// The web is drawn 1.2 mm thick so it can be seen; a real living hinge is 0.3–0.5 mm.
// Push the paddle top +Y into the pocket: the hook below the pivot swings −Y out from under the lip.
// Defaults clr .20, 2.5 mm under the lip, 20° push: overlapAt .61 (hook tip clears the lip front);
// clickAt 0 (close). Hook nose is the same moulding as the paddle, coloured --p5 so it reads.
// Choice: section plane x = 0 through the paddle mid-line; lid rim and body drawn on +X only, paddle whole.
// Mould: lid + paddle + web in one tool, parting on the paddle's front face; the hook undercut and the
// pocket behind the paddle need a side action (−Y) unless the pocket is open below, as drawn.
// Force unknown; no spring rate — a living hinge's return is not recorded on the shelf.
(function () {
  const A = Atlas, PI = Math.PI, rad = PI / 180;
  const P = { s: 0, clr: 0.20, eng: 2.5, th: 20, W: 22, pw: 20, wall: 4, bodyH: 30, lipZ: 14, lipT: 4,
    lipY: 6, padT: 3.5, padF: -13, padZ0: 9.5, padZ1: 42, pivZ: 26, webT: 1.2, roof: 3, pkZ: 20,
    lidF: -18, lidB: 20, lidTop: 48, skin: 3 };
  const yz = (pts, w, x0) => A.extrude(A.poly(pts), w).rotateX(PI / 2).rotateZ(PI / 2).translate(x0, 0, 0);
  const about = (g, y, z, a) => g.translate(0, -y, -z).rotateX(a).translate(0, y, z);
  const rot2 = ([y, z], cy, cz, a) => [cy + (y - cy) * Math.cos(a) - (z - cz) * Math.sin(a), cz + (y - cy) * Math.sin(a) + (z - cz) * Math.cos(a)];
  function derive(p) {
    const c = Math.max(0.05, p.clr), thM = p.th * rad, th = -thM * p.s, padB = p.padF + p.padT;
    const lipF = -p.lipY, tipY = lipF + p.eng, hookTop = p.lipZ - c, wallF = -c - 3;   // pocket back wall front face, 3 mm thick
    const pivY = (padB + wallF) / 2, gap = wallF - padB;
    // hook tip top corner, and the paddle's top-back corner, through the swing
    const tip = a => rot2([tipY, hookTop], pivY, p.pivZ, a), topBack = a => rot2([padB, p.padZ1], pivY, p.pivZ, a);
    const clearsAt = a => tip(a)[0] < lipF - c;
    let overlapAt = 1, stuck = !clearsAt(-thM);
    if (!stuck) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (clearsAt(-thM * m)) hi = m; else lo = m; } overlapAt = hi; }
    const hit = topBack(-thM)[0] > wallF - c, hitNow = topBack(th)[0] > wallF - c;
    const tipNow = tip(th), margin = lipF - tipNow[0], under = Math.max(0, tipNow[0] - lipF);
    return { c, th, thM, padB, lipF, tipY, hookTop, wallF, pivY, gap, overlapAt, clickAt: 0, stuck, hit, hitNow,
      margin, under, falseClick: false, topTravel: topBack(-thM)[0] - padB, tipDrop: hookTop - tipNow[1] };
  }
  function pieces(p, d) {
    const c = d.c, W = p.W, hw = p.pw / 2 + c, x0 = -p.pw / 2;
    const lid = [
      A.cube(hw, d.wallF - p.lidF, p.roof, 0, p.lidF, p.lidTop - p.roof),                     // roof over the pocket
      A.cube(hw, -c - d.wallF, p.lidTop - p.pkZ, 0, d.wallF, p.pkZ),                         // pocket back wall
      A.cube(W - hw, -c - p.lidF, p.lidTop - p.pkZ, hw, p.lidF, p.pkZ),                       // pocket side wall
      A.cube(W, p.lidB + c, p.skin, 0, -c, p.lidTop - p.skin),                                // lid top skin
      A.cube(W, p.lidB + c, p.skin, 0, -c, p.bodyH + c),                                      // lid bottom skin, on the body
      A.cube(W, p.skin, p.lidTop - p.bodyH - c - 2 * p.skin, 0, p.lidB - p.skin, p.bodyH + c + p.skin)];  // lid back wall
    const body = [A.cube(W, p.wall, p.bodyH, 0, 0, 0),
      yz([[d.lipF, p.lipZ], [0, p.lipZ], [0, p.lipZ + p.lipT], [d.lipF + 2, p.lipZ + p.lipT], [d.lipF, p.lipZ + p.lipT - 2]], W, 0)];
    const R = g => about(g, d.pivY, p.pivZ, d.th);
    const paddle = [R(yz([[p.padF, p.padZ0], [d.padB, p.padZ0], [d.padB, p.padZ1], [p.padF, p.padZ1]], p.pw, x0))];
    const hook = [R(yz([[d.padB, d.hookTop], [d.tipY, d.hookTop], [d.tipY, d.hookTop - 2], [d.padB + 2, p.padZ0], [d.padB, p.padZ0]], p.pw, x0))];
    const web = [A.cube(p.pw, d.wallF - d.pivY, p.webT, x0, d.pivY, p.pivZ - p.webT / 2),
      R(A.cube(p.pw, d.pivY - d.padB, p.webT, x0, d.padB, p.pivZ - p.webT / 2))];
    return [
      { part: 1, tag: 'lid rim / sectioned at the paddle mid-line, pocket and hollow lid', geos: lid, at: [0, 0, 0], explode: [0, 0, 30] },
      { part: 2, tag: 'push paddle', geos: paddle, at: [0, 0, 0], stage: 1, explode: [0, -20, 0], jump: true },
      { part: 3, tag: 'hook nose', geos: hook, at: [0, 0, 0], stage: 1, explode: [0, -20, 0], jump: true },
      { part: 4, tag: 'body wall with keeper lip', geos: body, at: [0, 0, 0], stage: 2, explode: [0, 0, 0] },
      { part: 5, tag: 'living hinge web', geos: web, at: [0, 0, 0], stage: 1, explode: [0, -20, 0] }];
  }
  function elevation(svg, p, d) {
    const k = 3.4, Y = y => 110 + y * k, Z = z => 190 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([y, z]) => Y(y).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (y, z, w, h) => [[y, z], [y + w, z], [y + w, z + h], [y, z + h]];
    const Rr = q => rot2(q, d.pivY, p.pivZ, d.th), c = d.c;
    const state = p.s === 0 ? 'HELD · hook under the lip · CLICK on close' : d.under > 0 ? 'pushing · ' + d.under.toFixed(2) + ' mm still under the lip'
      : 'RELEASED · hook ' + d.margin.toFixed(1) + ' mm clear of the lip';
    svg.setAttribute('viewBox', '0 0 360 210');
    svg.innerHTML = poly(rect(p.lidF, p.lidTop - p.roof, d.wallF - p.lidF, p.roof), '--p3') + poly(rect(d.wallF, p.pkZ, -c - d.wallF, p.lidTop - p.pkZ), '--p3')
      + poly(rect(-c, p.lidTop - p.skin, p.lidB + c, p.skin), '--p3') + poly(rect(-c, p.bodyH + c, p.lidB + c, p.skin), '--p3')
      + poly(rect(p.lidB - p.skin, p.bodyH + c + p.skin, p.skin, p.lidTop - p.bodyH - c - 2 * p.skin), '--p3')
      + poly(rect(0, 0, p.wall, p.bodyH), '--p6') + poly([[d.lipF, p.lipZ], [0, p.lipZ], [0, p.lipZ + p.lipT], [d.lipF + 2, p.lipZ + p.lipT], [d.lipF, p.lipZ + p.lipT - 2]], '--p6')
      + poly(rect(d.pivY, p.pivZ - p.webT / 2, d.wallF - d.pivY, p.webT), '--p1') + poly(rect(d.padB, p.pivZ - p.webT / 2, d.pivY - d.padB, p.webT).map(Rr), '--p1')
      + poly(rect(p.padF, p.padZ0, p.padT, p.padZ1 - p.padZ0).map(Rr), '--p4')
      + poly([[d.padB, d.hookTop], [d.tipY, d.hookTop], [d.tipY, d.hookTop - 2], [d.padB + 2, p.padZ0], [d.padB, p.padZ0]].map(Rr), '--p5')
      + `<path d="M${Y(p.lidB + 5)} ${Z(p.bodyH + 6)} l0,-16 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>`
      + `<path d="M${Y(p.lidF - 6)} ${Z(p.padZ1 - 4)} l8,0 m-3,-3 l3,3 l-3,3" fill="none" stroke="var(--ink)"/>`
      + `<text x="8" y="14" font-size="9" fill="var(--ink)">YZ section · lid lift +Z · hook top face → lip underside · push +Y at the top</text>`
      + `<text x="8" y="202" font-size="9" fill="var(--ink)">${state} · swing ${(-d.th / rad).toFixed(0)}° · pocket gap ${d.gap.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Push-paddle cooler lid', eyebrow: 'design-library / latches / push-paddle-cooler-lid',
    blurb: 'A paddle in the lid rim on a living hinge. Push its top in and the hook below the hinge swings out from under a lip on the cooler body.',
    meta: [['Row', 'L4-13'], ['Exemplar', 'Igloo / marine flush paddle'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift is +Z. The hook\'s top face bears on the underside of the keeper lip on the body wall; the paddle carries that into the hinge web and the lid. Nothing else holds the lid.',
      '<b>Stroke.</b> s=0 the hook is under the lip with the web straight. Pushing the paddle top +Y into its pocket rotates the paddle about the web; the hook, below the pivot, swings −Y and its tip clears the lip front at 0.61. At s=1 it is ' + '1.8 mm clear. The web is drawn as two rigid half-links meeting at the pivot — a real web curves.',
      '<b>Click.</b> On close: the chamfer under the nose rides the lip, the web flexes the paddle out, and the hook snaps back under — that is the click, at s=0. Release is quiet. The web is the return spring; its rate is unknown.',
      '<b>Teaching pose.</b> Everything fixed is cut on the paddle\'s mid-line and drawn on one side only, so the paddle profile, the web, the pocket behind the paddle top and the hook under the lip all sit on the section face. The paddle itself is whole.',
      '<b>Mould / print.</b> Lid, web and paddle are one shot: the tool parts on the paddle front face, the pocket is open below so the paddle and hook draw −Y with no side action, and the web is a thin land in the same shot. Print the lid rim on its back skin; the web will not survive FDM at 0.4 mm, so a printed coupon uses a pin (L7-12). Lid --p3 Overture red PETG; paddle --p4 Overture white PETG; hook --p5 Overture green PETG; body and lip --p6 Overture black PETG; web --p1 Anycubic grey PETG for display.'
    ],
    public: {
      title: 'Push-paddle cooler lid', eyebrow: 'Moraine Works / latches / push-paddle cooler lid',
      blurb: 'A paddle in the lid on a living hinge. Push the top in and the hook at the bottom swings out from under a lip on the cooler body.',
      meta: [['Mechanism', 'living-hinge paddle, hook under a lip'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a cooler or hatch lid shut against being lifted, with a latch that sits flush in the lid and needs one thumb to open.',
        '<b>How it holds.</b> A hook at the bottom of the paddle sits under a lip on the body. Lifting the lid pulls the hook up against the lip; the paddle and the thin hinge web carry that into the lid.',
        '<b>How it releases.</b> Stroke pushes the top of the paddle into its pocket. The paddle pivots on the web, so the hook below swings outward and clears the lip.',
        '<b>The click.</b> When the lid closes, the slope under the hook rides over the lip, flexes the paddle out, and the hook snaps back under. Opening is quiet.',
        '<b>What you are looking at.</b> The lid and body are cut on the paddle\'s centre line so you see the paddle, its hinge web, the room behind its top, and the hook under the lip. Explode lifts the lid and draws the paddle out of the front.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 pushed', min: 0, max: 1, step: 0.01, note: 'Pushes the paddle top into the pocket and swings the hook out from under the lip.', affects: 'all' },
      { key: 'th', label: 'Push angle at full stroke', min: 8, max: 25, step: 1, unit: '°', note: 'Too little and the hook never clears; too much and the paddle top hits the pocket wall.', affects: 'all' },
      { key: 'eng', label: 'Hook under the lip', min: 1, max: 4, step: 0.5, unit: ' mm', note: 'How far the hook tip reaches under the lip at rest.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Hook to lip, paddle to pocket, lid to body.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 210',
    readouts: (p, d) => [
      ['Click vs overlap', 'close: snaps under at 0; release clears at ' + (d.stuck ? 'NEVER' : d.overlapAt.toFixed(2)), d.stuck ? 'warn' : 'ok'],
      ['Hook vs lip', p.s === 0 ? 'CLICK — seated under the lip' : d.under > 0 ? 'pushing · ' + d.under.toFixed(2) + ' mm still under' : 'RELEASED · ' + d.margin.toFixed(1) + ' mm clear', 'ok'],
      ['Push travel', d.hitNow ? 'PADDLE TOP HITS THE POCKET WALL' : d.hit ? 'top travel ' + d.topTravel.toFixed(1) + ' mm in a ' + d.gap.toFixed(1) + ' mm gap — hits at full push' : d.topTravel.toFixed(1) + ' mm of ' + d.gap.toFixed(1) + ' mm gap', d.hit ? 'warn' : 'ok'],
      ['Swing', (-d.th / rad).toFixed(1) + '° of ' + p.th + '°' + (d.stuck ? ' · hook never clears the lip' : ''), d.stuck ? 'warn' : 'ok'],
      ['Hook engagement', p.eng.toFixed(1) + ' mm under the lip at rest; tip drops ' + d.tipDrop.toFixed(2) + ' mm as it leaves', 'ok'],
      ['Hinge web', d.gap.toFixed(1) + ' mm long × ' + p.webT + ' mm drawn (real 0.3–0.5); rate unknown', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Load / land', '+Z lid lift → hook top face → lip underside → body wall', 'ok']
    ],
    works: { touch: [['hook nose', 'keeper lip']], moves: ['push paddle', 'hook nose'], stays: ['lid rim', 'body wall'] },
    parts: [
      { n: 1, name: 'Lid rim — sectioned, pocket and hollow lid', tok: '--p3' },
      { n: 2, name: 'Push paddle', tok: '--p4' },
      { n: 3, name: 'Hook nose — same moulding as the paddle, coloured to read', tok: '--p5' },
      { n: 4, name: 'Cooler body wall with keeper lip', tok: '--p6' },
      { n: 5, name: 'Living hinge web — pivot and return spring', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [4, -2, 26], span: 60, theta: -2.85, phi: 1.2 }
  });
})();
