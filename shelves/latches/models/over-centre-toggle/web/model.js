// L5-12: over-centre toggle, wall light switch; illustrative coupon, not a measured switch.
// Choice: fixed lower pivot C, rocker pivot A, moving strut pin B; no prescribed sliding foot.
// Compression pushes B away from C; past A it drives the rocker into either tangent stop.
// ON load: B's barrel bears on the contact's inclined face, backed by its foot and housing floor.
// Rigid pivots and telescoping rod; hollow spring envelope changes length, no animated coils.
// Defaults: clr .20 mm; ±24°; ON/OFF moment arms ≈5.60 mm; OFF contact gap ≈5.57 mm.
// Release overlapAt=0 (ON contact breaks), centreAt=.50, clickAt=1 (OFF-stop impact).
// Closing reverses these events: centre crossing precedes ON contact/impact; no keeper overlap.
// Mould: side action Y for fork cross-bores and closed guide with transverse trunnions as drawn.
// Housing halves draw along Y; rocker PL through pivot centres, contact land away from PL (L7-02/12).
// Split housing for assembly; fork spreads over strut pins (jump in explode). Buy spring/contact.
// Report kept in final response: only this file may change; no separate review file created.
(function () {
  const A = Atlas;
  const P = { s: 0, clr: .20, hl: 40, hw: 20, wall: 2.4, az: 18, cZ: 4.4,
    arm: 7.5, throw: 24, pin: 1.2, jointPin: .8, barrel: 1.3, barrelW: 4.4,
    padL: 22, padW: 13, padZ: 5, padT: 1.6, rim: 1.2, skirt: 3,
    forkGap: 2.4, forkT: 1.2, forkHalf: 2, rodR: .65, rodL: 3.2,
    guideTop: 3.6, guideWall: .3, seatZ: 1.4, seatT: .5, upperSeat: 1.9,
    springWall: .35, springFree: 5, lip: .2, contactT: 2, contactHalf: 1.5,
    contactW: 3.6, contactX: 30, segments: 48 };
  const circle = (r, x = 0, z = 0) => Array.from({ length: P.segments }, (_, i) =>
    [x + r * Math.cos(i * 2 * Math.PI / P.segments), z + r * Math.sin(i * 2 * Math.PI / P.segments)]);
  function round(ro, h, z = 0, ri = 0) {
    const sh = A.poly(circle(ro)); if (ri) sh.holes.push(A.poly(circle(ri)));
    return A.extrude(sh, h, z);
  }
  const section = (pts, w, y, holes = []) => {
    const sh = A.poly(pts); holes.forEach(([x, z, r]) => sh.holes.push(A.poly(circle(r, x, z))));
    return A.extrude(sh, w).rotateX(Math.PI / 2).translate(0, y + w, 0);
  };
  function pose(p, theta) {
    const Bx = p.hl / 2 + p.arm * Math.sin(theta), Bz = p.az - p.arm * Math.cos(theta);
    const dx = Bx - p.hl / 2, dz = Bz - p.cZ, len = Math.hypot(dx, dz);
    return { Bx, Bz, len, phi: Math.atan2(dx, dz), past: (p.az - p.cZ) * dx / len };
  }
  function derive(p) {
    const c = Math.max(.05, p.clr), th0 = p.throw * Math.PI / 180, theta = th0 * (1 - 2 * p.s);
    const on = pose(p, th0), off = pose(p, -th0), now = pose(p, theta);
    const guideR = p.rodR + c + p.guideWall, springI = guideR + c, springR = springI + p.springWall;
    const springL = now.len - p.seatZ - p.seatT - p.upperSeat - p.seatT;
    const gap = (on.Bx - now.Bx) * Math.cos(th0) + (on.Bz - now.Bz) * Math.sin(th0);
    const pastOn = on.past, pastOff = -off.past, half = Math.min(pastOn, pastOff) <= .05;
    return { c, th0, theta, on, ...now, ax: p.hl / 2, pastOn, pastOff, half, gap,
      guideR, springI, springR, seatR: springR + p.lip, springL,
      compression: p.springFree - springL, forkY: p.forkGap + c, yI: p.hw / 2 - p.wall,
      overlapAt: 0, centreAt: .5, clickAt: 1, falseClick: false,
      rodEngagement: p.guideTop - (now.len - p.barrel - p.rodL) };
  }
  function stopProfile(p, d, sign) {
    const x = d.on.Bx, z = d.on.Bz, c = Math.cos(d.th0), s = Math.sin(d.th0);
    const lo = [x + p.barrel * c + p.contactHalf * s, z + p.barrel * s - p.contactHalf * c];
    const hi = [x + p.barrel * c - p.contactHalf * s, z + p.barrel * s + p.contactHalf * c];
    return [lo, [p.contactX, lo[1]], [p.contactX, p.wall], [p.contactX + p.contactT, p.wall],
      [p.contactX + p.contactT, hi[1]], hi].map(([u, v]) => [sign > 0 ? u : p.hl - u, v]);
  }
  function pieces(p, d) {
    const out = [], t = p.wall, pinY = (r, w, y, x, z) =>
      round(r, w).rotateX(-Math.PI / 2).translate(x, y, z);
    const emit = (part, tag, geos, explode, stage = 0, jump = false) =>
      out.push({ part, tag, geos, at: [0, 0, 0], explode, stage, jump });
    for (const sign of [-1, 1]) {
      const y = sign < 0 ? -p.hw / 2 : d.yI;
      const cheek = [[0, 0], [p.hl, 0], [p.hl, t], [d.ax + t, t], [d.ax + t, p.az + t],
        [d.ax - t, p.az + t], [d.ax - t, t], [0, t]];
      emit(1, 'housing half / open bearing tower', [section(cheek, t, y,
        [[d.ax, p.az, p.pin + d.c], [d.ax, p.cZ, p.jointPin + d.c]]),
        A.cube(p.hl, d.yI, t, 0, sign < 0 ? -d.yI : 0, 0),
        section(stopProfile(p, d, -1), p.contactW / 2, sign < 0 ? -p.contactW / 2 : 0)],
      [0, sign * p.hw, 0]);
    }
    const rot = g => g.rotateY(-d.theta).translate(d.ax, 0, p.az), fork = [];
    for (const sign of [-1, 1]) fork.push(rot(section([[-p.forkHalf, -p.arm - p.forkHalf],
      [p.forkHalf, -p.arm - p.forkHalf], [p.forkHalf, p.padZ], [-p.forkHalf, p.padZ]],
    p.forkT, sign < 0 ? -d.forkY - p.forkT : d.forkY, [[0, -p.arm, p.jointPin + d.c]])));
    const rocker = [rot(A.cube(p.padL, p.padW, p.padT, -p.padL / 2, -p.padW / 2, p.padZ)), ...fork,
      pinY(p.pin, p.hw, -p.hw / 2, d.ax, p.az)];
    for (const sign of [-1, 1]) rocker.push(rot(A.cube(p.padL, p.rim, p.skirt,
      -p.padL / 2, sign < 0 ? -p.padW / 2 : p.padW / 2 - p.rim, p.padZ - p.skirt)));
    emit(2, 'rocker / hollow paddle and bored fork', rocker, [0, 0, p.hl], 1, true);
    const axial = g => g.rotateY(d.phi).translate(d.ax, 0, p.cZ);
    const along = n => [n * Math.sin(d.phi), 0, n * Math.cos(d.phi)];
    const upper = [pinY(p.barrel, p.barrelW, -p.barrelW / 2, d.Bx, d.Bz),
      pinY(p.jointPin, 2 * (d.forkY + p.forkT), -d.forkY - p.forkT, d.Bx, d.Bz),
      axial(round(p.rodR, p.rodL + p.seatT, d.len - p.barrel - p.rodL)),
      axial(round(d.seatR, p.seatT, d.len - p.upperSeat - p.seatT)),
      axial(round(p.rodR, p.upperSeat - p.barrel, d.len - p.upperSeat))];
    emit(3, 'upper strut / moving contact barrel and rod', upper, along(p.hl / 2), 2);
    emit(4, 'ON contact / backed inclined land', [section(stopProfile(p, d, 1), p.contactW, -p.contactW / 2)],
      [p.hl / 2, 0, 0], 1);
    emit(5, 'compression spring / hollow length envelope',
      [axial(round(d.springR, d.springL, p.seatZ + p.seatT, d.springI))], along(p.hl / 3), 3);
    emit(6, 'lower strut / bored guide and fixed pivot', [
      pinY(p.barrel, p.barrelW, -p.barrelW / 2, d.ax, p.cZ),
      pinY(p.jointPin, p.hw, -p.hw / 2, d.ax, p.cZ),
      axial(round(d.guideR, p.guideTop - p.barrel + p.seatT, p.barrel - p.seatT, p.rodR + d.c)),
      axial(round(d.seatR, p.seatT, p.seatZ, p.rodR + d.c))], [0, -p.hw, 0], 4);
    return out;
  }
  function elevation(svg, p, d) {
    const X = x => 35 + 5 * x, Z = z => 166 - 5 * z;
    const line = (x, z, xx, zz, tok, w = 2) => `<line x1="${X(x)}" y1="${Z(z)}" x2="${X(xx)}" y2="${Z(zz)}" stroke="var(${tok})" stroke-width="${w}"/>`;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')}" fill="var(${tok})"/>`;
    const rr = (x, z) => [d.ax + x * Math.cos(d.theta) - z * Math.sin(d.theta), p.az + x * Math.sin(d.theta) + z * Math.cos(d.theta)];
    const offset = (r, z) => [d.ax + z * Math.sin(d.phi) + r * Math.cos(d.phi), p.cZ + z * Math.cos(d.phi) - r * Math.sin(d.phi)];
    svg.setAttribute('viewBox', '0 0 280 206');
    svg.innerHTML = poly([[0, 0], [p.hl, 0], [p.hl, p.wall], [0, p.wall]], '--p3') +
      poly(stopProfile(p, d, -1), '--p3') + poly(stopProfile(p, d, 1), '--p6') +
      poly([rr(-p.padL / 2, p.padZ), rr(p.padL / 2, p.padZ), rr(p.padL / 2, p.padZ + p.padT), rr(-p.padL / 2, p.padZ + p.padT)], '--p4') +
      line(d.ax, p.az, d.Bx, d.Bz, '--p4', p.forkHalf * 5) +
      line(d.ax, p.cZ, d.Bx, d.Bz, '--p5', p.rodR * 10) +
      [-1, 1].map(sign => { const r = sign * (d.springI + d.springR) / 2;
        const a = offset(r, p.seatZ + p.seatT), b = offset(r, d.len - p.upperSeat - p.seatT);
        return line(...a, ...b, '--p1', p.springWall * 5); }).join('') +
      `<line x1="${X(d.ax)}" y1="${Z(p.cZ)}" x2="${X(d.ax)}" y2="${Z(p.az)}" stroke="var(--muted)" stroke-dasharray="3 3"/>` +
      [[d.ax, p.az, 'A'], [d.Bx, d.Bz, 'B'], [d.ax, p.cZ, 'C']].map(([x, z, label]) =>
        `<circle cx="${X(x)}" cy="${Z(z)}" r="3" fill="var(--p7)"/><text x="${X(x) + 5}" y="${Z(z) - 3}" font-size="9">${label}</text>`).join('') +
      `<g fill="var(--ink)" font-size="9" font-family="var(--f-mono)"><text x="8" y="12">XZ · spring C → B → stop → floor</text>
      <text x="8" y="183">ON/OFF past centre: ${d.pastOn.toFixed(2)} / ${d.pastOff.toFixed(2)} mm</text>
      <text x="8" y="198">${Math.abs(d.past) <= .05 ? 'AT CENTRE — UNSTABLE' : 'Spring moment arm ' + d.past.toFixed(2) + ' mm'}</text></g>`;
  }
  Atlas.run({
    title: 'Over-centre toggle', eyebrow: 'design-library / latches / over-centre-toggle',
    blurb: 'The spring is shortest at centre. Cross it and the spring drives the rocker into the other stop: structural snap-through, followed by impact.',
    meta: [['Row', 'L5-12'], ['Exemplar', 'wall light switch'], ['Force', 'unknown']],
    how: [
      '<b>Holding.</b> The moving strut barrel bears on the backed ON contact at s=0; the opposite housing stop holds OFF. Compression loads the strut pins, rocker bearings, stop and floor.',
      '<b>Stroke.</b> The rocker pivots at A; the telescoping strut pivots at fixed C and moving B. The slider poses the unstable path, including maximum compression at centre. A real switch accelerates to the stop.',
      '<b>Click.</b> Contact breaks at 0, centre crossing triggers snap at .50, and OFF-stop impact clicks at 1. Reverse travel closes the contact and clicks at 0. There is no hook/keeper overlap to claim. No force or service life is predicted.',
      '<b>Assembly and mould.</b> Split housing cheeks release along Y; the rocker fork spreads over the strut pins. Explode shows that snap assembly as a jump, then withdraws the rod and spring axially. Fork cross-bores and guide bore require side cores as drawn; keep flash off the contact land.',
      '<b>Print.</b> Housing halves on their outside cheeks, rocker paddle face on bed; watch fork layer separation. Buy the spring and metal contact. Housing --p3 Overture red PETG; rocker --p4 Overture white PETG; upper strut --p5 Overture green PETG; contact --p6 Overture black PETG; spring --p1 Anycubic grey PETG; guide --p7 Anycubic clear PETG are display choices.'
    ],
    public: { title: 'Over-centre toggle', eyebrow: 'Moraine Works / latches / over-centre toggle',
      blurb: 'A rocker and a spring-loaded strut. Maximum compression at centre separates two stable stops.',
      meta: [['Mechanism', 'linkage snap-through'], ['Exemplar', 'wall light switch'], ['Force', 'unmeasured']],
      how: ['<b>Purpose.</b> A two-position switch held against either stop by spring compression.',
        '<b>Motion.</b> The lower pivot stays fixed while the strut telescopes and its upper pin follows the rocker. The slider shows the unstable intermediate poses; a real switch snaps through them.',
        '<b>Sound and contact.</b> Release opens the ON contact before centre crossing; impact at the OFF stop completes the click. Closing makes contact at the ON impact. This mechanism has no keeper overlap.',
        '<b>Making it.</b> Print the housing halves on their outer cheeks and the rocker on its paddle face. Watch the fork roots across layers; use a bought spring and metal contact. The hollow envelope shows spring length, not individual coils.',
        '<b>Durability.</b> The snap comes from a changing spring moment arm rather than a wearing detent corner. Spring fatigue and contact wear still require qualification.'] },
    params: P, controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: .01, note: 'ON contact to OFF stop through the unstable centre pose.', affects: 'all' },
      { key: 'throw', label: 'Rocker half-throw', min: 0, max: 28, step: 1, unit: '°', note: 'Sets both stable stops; zero leaves the strut at centre with no holding moment.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: .05, max: .4, step: .05, unit: ' mm', note: 'Radial pin and telescoping-guide fits; spring clears the outside of the guide.', affects: 'all' }
    ], derive, pieces, elevation, elevationBox: '0 0 280 206',
    readouts: (p, d) => [
      ['Stable-state moment arms', `ON ${d.pastOn.toFixed(2)}; OFF ${d.pastOff.toFixed(2)} mm past centre`, d.half ? 'warn' : 'ok'],
      ['Current strut', Math.abs(d.past) <= .05 ? 'AT/BEFORE CENTRE — no holding moment' : `${d.past.toFixed(2)} mm signed moment arm`, Math.abs(d.past) <= .05 ? 'warn' : 'ok'],
      ['Click vs overlap', `contact breaks ${d.overlapAt.toFixed(2)}; snap ${d.centreAt.toFixed(2)}; impact ${d.clickAt.toFixed(2)} — no keeper`, d.half || d.falseClick ? 'warn' : 'ok'],
      ['Snap / impact', d.half ? 'NO SNAP — stops at centre' : Math.abs(p.s - d.clickAt) < .005 ? 'CLICK — OFF stop' : p.s === 0 ? 'ON contact seated / closing CLICK' : Math.abs(p.s - d.centreAt) < .005 ? 'CENTRE — snap begins' : 'travelling', d.half ? 'warn' : 'ok'],
      ['ON contact gap', `${d.gap.toFixed(2)} mm normal to land`, p.s === 1 && d.gap < d.c ? 'warn' : 'ok'],
      ['Spring compression', `${d.compression.toFixed(2)} mm; length ${d.springL.toFixed(2)} mm; rate unknown`, d.compression <= 0 || d.springL <= 0 ? 'warn' : 'ok'],
      ['Guide engagement / fit', `${d.rodEngagement.toFixed(2)} / ${d.c.toFixed(2)} mm`, d.rodEngagement <= 0 ? 'warn' : 'ok']
    ],
    works: { touch: [['upper strut','ON contact'],['ON contact','housing half']], moves: ['rocker','upper strut','compression spring'], stays: ['housing half','ON contact'] },
    parts: [{ n: 1, name: 'Housing halves and OFF stop', tok: '--p3', qty: 2 },
      { n: 2, name: 'Rocker / bored fork and paddle', tok: '--p4' },
      { n: 3, name: 'Upper strut / contact barrel', tok: '--p5' },
      { n: 4, name: 'ON contact and backing foot', tok: '--p6' },
      { n: 5, name: 'Compression spring envelope', tok: '--p1' },
      { n: 6, name: 'Lower strut / bored guide', tok: '--p7' }].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [20, 0, 14], span: 55, theta: -.75, phi: 1.05 }
  });
})();
