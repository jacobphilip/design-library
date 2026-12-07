// L4-03 — toolbox draw catch; Stanley FatMax plastic-box lever catch, unmeasured coupon.
// Load +Z on the lid: the keeper bar's top bears on the hook's underside. The paddle only holds.
// Click: the hook slamming the bar on close (INDEX L4-03); clickAt = 0. Release is quiet.
// Rigid pivot on trunnions, no flexure stand-in. The coil spring is a cylinder whose length
// tracks the stroke; it pushes the tail out below the pivot, so the hook above stays in.
// Defaults: clr .20; seated hook-over 2.40 mm; hook clears the bar at 9.0° → overlapAt ≈ .36; clickAt 0.
// Warn when hook-over < 0.5 mm — a drop pops it open — or when the swing never clears the bar.
// Mould: hook + paddle one 2-plate part, PL through the side profile, land in one half, side
// action N; trunnions print fused in FDM, a mould wants a separate pin through the bosses (L7-12).
// Teaching pose: the +Y half of box, lid and bar is cut away; the paddle is whole, its near lug
// flush with the cut, so the hook-over-bar profile sits on the section face. Force unknown.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: 0.20, boxL: 40, boxW: 26, boxH: 22, wall: 2.4, floor: 2.4, lidT: 2.4,
    kd: 4, kh: 4.4, stand: 4, pt: 3.2, leverW: 7.2, tail: 9, az: 12, hookT: 2.4, ov: 2.4,
    rampL: 3, rampH: 1.4, pin: 2.0, lugR: 4, lugT: 2.4, sr: 2, thMax: 25 };
  const xzS = (sh, w, y0) => A.extrude(sh, w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  const xz = (pts, w, y0) => xzS(A.poly(pts), w, y0);
  const cw = (g, x, z, a) => g.translate(-x, 0, -z).rotateY(a).translate(x, 0, z);        // clockwise in XZ: above the pivot swings +X
  const rot2 = ([x, z], cx, cz, a) => [cx + (x - cx) * Math.cos(a) + (z - cz) * Math.sin(a), cz - (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  const ycyl = (r, len, x, y0, z) => A.extrude(A.disc(r), len).rotateX(Math.PI / 2).translate(x, y0 + len, z);   // along +Y from y0
  const xcyl = (r, len, x0, y, z) => A.extrude(A.disc(r), len).rotateY(Math.PI / 2).translate(x0, y, z);         // along +X from x0
  function derive(p) {
    const c = Math.max(0.05, p.clr), th = p.thMax * rad * p.s;
    const lidZ = p.boxH + c, barX = p.boxL + p.kd, barTop = lidZ + p.kh;         // bar outer face · bar top
    const ax = barX + p.stand + p.pt / 2, az = p.az;                               // pivot, on lugs off the box front
    const inner = ax - p.pt / 2, zH = barTop + c, top = zH + p.hookT;             // paddle inner face · hook underside · paddle top
    const reach = p.stand + p.ov, tipX = inner - reach;                           // hook tip, over the bar by ov
    const dx = tipX - ax, dz = zH - az, R = Math.hypot(dx, dz), al = Math.atan2(-dx, dz);
    const need = barX - ax;                                                       // tip free when ax + dx·cos + dz·sin ≥ barX
    const clearAngle = al + Math.asin(Math.max(-1, Math.min(1, need / R)));
    const stuck = !(clearAngle < p.thMax * rad);
    const overlapAt = stuck ? 1 : clearAngle / (p.thMax * rad), clickAt = 0;
    const tip = rot2([tipX, zH], ax, az, th), current = Math.max(0, barX - tip[0]);
    const yLugA = -p.lugT, yP = yLugA - c - p.leverW, yLugB = yP - c - p.lugT, yS = yP + p.leverW / 2;
    const zS = az - p.tail + p.sr + 0.5, F = rot2([inner, az], ax, az, th);   // spring axis height; a point on the tilted tail face
    const xTail = F[0] + (zS - p.sr - F[1]) * Math.tan(th);                 // that face at the spring's lowest fibre
    const spring = xTail - c - (p.boxL + c);
    return { c, th, lidZ, barX, barTop, ax, az, inner, zH, top, reach, tipX, tip, current, overlapAt, clickAt,
      stuck, clearDeg: clearAngle / rad, seated: p.ov, pops: p.ov < 0.5, falseClick: false,
      yLugA, yP, yLugB, yS, zS, spring, tipLift: tip[1] - zH };
  }
  const hookPts = (p, d) => [[d.tipX, d.zH], [d.inner, d.zH], [d.inner, d.top], [d.tipX + p.rampL, d.top], [d.tipX, d.top - p.rampH]];
  function pieces(p, d) {
    const t = p.wall, y = -p.boxW / 2, w = p.boxW / 2, c = d.c;
    const lug = () => {
      const arc = Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 12; return [d.ax + p.lugR * Math.cos(a), d.az + p.lugR * Math.sin(a)]; });
      const sh = A.poly([[p.boxL - t, d.az - p.lugR], ...arc, [p.boxL - t, d.az + p.lugR]]);
      sh.holes.push(A.circ(p.pin + c, d.ax, d.az)); return sh; };
    const body = [A.cube(p.boxL, w, p.floor, 0, y, 0), A.cube(t, w, p.boxH - p.floor, 0, y, p.floor),
      A.cube(p.boxL - 2 * t, t, p.boxH - p.floor, t, y, p.floor), A.cube(t, w, p.boxH - p.floor, p.boxL - t, y, p.floor),
      xzS(lug(), p.lugT, d.yLugA), xzS(lug(), p.lugT, d.yLugB)];
    const R = g => cw(g, d.ax, d.az, d.th);
    const lever = [A.cube(p.pt, p.leverW, d.top - (d.az - p.tail), d.inner, d.yP, d.az - p.tail),
      ycyl(p.pin, p.lugT + c, d.ax, d.yP + p.leverW, d.az),                       // near trunnion, out to the cut face
      ycyl(p.pin, p.lugT + c, d.ax, d.yLugB, d.az)].map(R);                       // far trunnion
    const hook = [R(xz(hookPts(p, d), p.leverW, d.yP))];
    const keeper = [A.cube(p.boxL, w, p.lidT, 0, y, d.lidZ), A.cube(p.kd, w, p.kh, p.boxL, y, d.lidZ)];
    const spring = [xcyl(p.sr, Math.max(0.5, d.spring), p.boxL + c, d.yS, d.zS)];
    return [
      { part: 1, tag: 'sectioned box body with pivot lugs', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'lever paddle on trunnions', geos: lever, at: [0, 0, 0], explode: [p.stand + 18, 0, 0], jump: true },
      { part: 3, tag: 'hook', geos: hook, at: [0, 0, 0], explode: [[0, 0, 10], [p.stand + 18, 0, 0]] },
      { part: 4, tag: 'lid and keeper bar', geos: keeper, at: [0, 0, 0], explode: [0, 0, p.lidT + 18], stage: 1 },
      { part: 5, tag: 'return spring', geos: spring, at: [0, 0, 0], explode: [0, -(w + 4), 0] }];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 18 + x * k, Z = z => 176 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const Rr = q => rot2(q, d.ax, d.az, d.th);
    const state = p.s === 0 ? 'HELD · CLICK on close' : d.current > 0 ? 'unhooking · ' + d.current.toFixed(2) + ' mm still over' : p.s === 1 ? 'RELEASED' : 'RELEASED · bar free';
    svg.setAttribute('viewBox', '0 0 340 200');
    svg.innerHTML = `${poly(rect(0, 0, p.boxL, p.floor), '--p3')}${poly(rect(0, p.floor, p.wall, p.boxH - p.floor), '--p3')}
      ${poly(rect(p.boxL - p.wall, p.floor, p.wall, p.boxH - p.floor), '--p3')}
      ${poly(rect(p.boxL - p.wall, d.az - p.lugR, d.ax + p.lugR - p.boxL + p.wall, 2 * p.lugR), '--p3')}
      ${poly(rect(0, d.lidZ, p.boxL, p.lidT), '--p6')}${poly(rect(p.boxL, d.lidZ, p.kd, p.kh), '--p6')}
      ${poly(rect(p.boxL + d.c, d.zS - p.sr, Math.max(0.5, d.spring), 2 * p.sr), '--p1')}
      ${poly(rect(d.inner, d.az - p.tail, p.pt, d.top - d.az + p.tail).map(Rr), '--p4')}
      <circle cx="${X(d.ax)}" cy="${Z(d.az)}" r="${p.pin * k}" fill="var(--p4)" stroke="var(--ink)" stroke-width=".4"/>
      ${poly(hookPts(p, d).map(Rr), '--p5')}
      <path d="M${X(p.boxL - 8)} ${Z(d.barTop + 5)} v-12 m-3,4 l3,-4 l3,4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section · load +Z on the lid · bar top → hook underside · hook-over ${d.current.toFixed(2)} mm</text>
      <text x="8" y="190" font-size="9" fill="var(--ink)">${state} · seated ${d.seated.toFixed(2)} mm${d.pops ? ' · DROPS OPEN' : ''} · spring ${d.spring.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Toolbox draw catch', eyebrow: 'design-library / latches / toolbox-draw-catch',
    blurb: 'A paddle pivoted at its foot on lugs off the box front. A hook at its top reaches over a bar on the lid\'s front lip. Pull the top of the paddle out and the hook swings up and off the bar; a spring on the tail swings it back. Too little hook-over and a drop pops it open.',
    meta: [['Row', 'L4-03'], ['Exemplar', 'Stanley FatMax plastic-box catch'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Lid lift +Z. The keeper bar\'s top bears on the hook\'s underside, the hook carries it down the paddle into the trunnions and the lugs. The spring only returns the paddle; it is not the land.',
      '<b>Stroke.</b> Pull the top of the paddle outward. It rotates about the trunnions; the hook, above the pivot and inboard of it, moves out and slightly <i>up</i> — so it lifts off the bar rather than scraping it. The tail below the pivot moves in and shortens the spring. No flexure stand-in; the pivot is real.',
      '<b>Click.</b> The hook slamming the bar on close (s = 0): the descending bar rides the ramp on the hook\'s nose, cams the paddle out, and the spring snaps the hook back over. Release is quiet. Force is unmeasured.',
      '<b>Overlap.</b> Seated hook-over is a slider. Below about 0.5 mm a drop pops the catch open — that is the warn, not a property of the family. The swing readout says at what angle the hook clears, and warns if it never does.',
      '<b>Teaching pose.</b> The near half of the box, lid and bar is cut away; the paddle is whole and its near lug is flush with the cut, so you see the hook over the bar in profile on the section face.',
      '<b>Mould / print.</b> Hook and paddle as one 2-plate part, parting line through the side profile, land in one half, no side action. Print the paddle on its side so the hook\'s land is in the bed plane; FDM trunnions print fused, a mould wants a separate pin (L7-12). Body --p3 Overture red PETG; paddle --p4 Overture white PETG; hook --p5 Overture green PETG; lid and bar --p6 Overture black PETG; spring --p1 Anycubic grey PETG display envelope.'
    ],
    public: {
      title: 'Toolbox draw catch', eyebrow: 'Moraine Works / latches / toolbox catch',
      blurb: 'A paddle pivoted on the box with a hook at its top that reaches over a bar on the lid. Pull the paddle out and the hook swings off. Short hook-over will not survive a drop.',
      meta: [['Mechanism', 'pivoting hook catch'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a lid down. The hook sits over a bar on the lid\'s front lip; lift load bears on the hook\'s underside and runs down the paddle into its pivot.',
        '<b>How it releases.</b> Stroke pulls the top of the paddle outward about the pivot at its foot. Because the hook is inboard of the pivot it rises as it swings, and clears the bar cleanly. The tail below the pivot compresses the return spring.',
        '<b>The click.</b> The hook hitting the bar as the lid closes: the bar rides the ramp on the hook\'s nose, pushes the paddle out, and the spring snaps it back. Opening is quiet.',
        '<b>Drop-out.</b> If hook-over falls below about half a millimetre, the catch can pop open when the box is dropped. That is a slider mistake, not the family.',
        '<b>What you are looking at.</b> The near half of the box and lid is cut away; the paddle is whole, so the hook-over-bar profile reads on the section face. A printed coupon checks the overlap; production catches of this type are moulded with a pinned pivot.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Rotates the paddle about its trunnions. The hook lifts off the keeper bar; the tail closes on the spring.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Gap under the hook, paddle to bar, and in the trunnion bores.', affects: 'all' },
      { key: 'ov', label: 'Seated hook-over', min: 0.2, max: 4.0, step: 0.1, unit: ' mm', note: 'How far the hook reaches past the bar\'s outer face. Below ~0.5 mm a drop pops it open.', affects: 'all' },
      { key: 'stand', label: 'Paddle stand-off from the bar', min: 2, max: 8, step: 0.5, unit: ' mm', note: 'Room for the spring and the swing. More stand-off means a longer hook and a bigger release angle.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 200',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Seated hook-over', d.seated.toFixed(2) + ' mm', d.pops ? 'warn' : 'ok'],
      ['Current overlap', d.current.toFixed(2) + ' mm' + (d.current <= 0 ? ' · clear' : ''), d.pops ? 'warn' : 'ok'],
      ['Drop-out', d.pops ? 'OVERLAP < 0.5 mm — pops open if dropped' : 'hook-over ' + d.seated.toFixed(2) + ' mm', d.pops ? 'warn' : 'ok'],
      ['Click vs overlap', 'close: slam at ' + d.clickAt.toFixed(2) + '; release clears at ' + (d.stuck ? 'NEVER' : d.overlapAt.toFixed(2)), d.stuck ? 'warn' : 'ok'],
      ['Swing', (d.th / rad).toFixed(1) + '° of ' + p.thMax + '° · clears at ' + d.clearDeg.toFixed(1) + '°' + (d.stuck ? ' — NEVER CLEARS' : ''), d.stuck ? 'warn' : 'ok'],
      ['Hook vs bar', p.s === 0 ? 'CLICK — seated / slamming' : d.current > 0 ? 'unhooking · nose ' + d.tipLift.toFixed(2) + ' mm above rest' : 'RELEASED · bar free', d.pops ? 'warn' : 'ok'],
      ['Spring', d.spring.toFixed(2) + ' mm long; rate unknown', d.spring < 1 ? 'warn' : 'ok'],
      ['Load / land', '+Z on the lid · bar top → hook underside', d.pops ? 'warn' : 'ok']
    ],
    works: { touch: [['hook', 'lid']], moves: ['lever paddle', 'hook'], stays: ['sectioned box', 'lid'] },
    parts: [
      { n: 1, name: 'Box body — sectioned, with pivot lugs', tok: '--p3' },
      { n: 2, name: 'Lever paddle', tok: '--p4' },
      { n: 3, name: 'Hook', tok: '--p5' },
      { n: 4, name: 'Lid and keeper bar', tok: '--p6' },
      { n: 5, name: 'Return spring', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [33, -4, 14], span: 60, theta: 0.85, phi: 1.32 }
  });
})();
