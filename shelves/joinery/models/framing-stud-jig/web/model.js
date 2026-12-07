// Framing Jigs Atlas — the T (stud) jig and the L (corner) jig as functions of stud-jig.scad's header (numbers copied
// 2026-09-07, v1; corner added the same evening). Frame: the USE frame, Z up, floor at z = 0. One plate runs along x and
// ENDS at x = Xe; the plate's inner face is y = 0 (the plate lies at -y); studs run along +y, all on edge. The T sits on a
// mid-wall stud, the L (hand R) on the end stud whose outer face is flush with the plate's end. The SCAD models each jig
// upside down (print orientation); here they sit on the lumber.
(function () {
  const A = Atlas;
  const P = { lumber_t: 38.1, lumber_h: 88.9, clr: 1.5, wt: 4, wd: 25, top_t: 4, Ls: 120, Lp: 160, Lpc: 110, notch: 50, cnotch: 0, lead: 2, rc: 6, rf: 3,
    window: 1, win_in: 4, win_end: 12, bed: 256, m: 3 };
  const Xt = -90, Xe = 200, X0 = -250;      // scene: the T's stud centreline, the plate's end, the plate's far end (picture only)
  function derive(P) {
    const sw = P.lumber_t + P.clr, pw = sw, H = P.lumber_h, foot_y = pw + P.wt + P.Ls, hgt = P.top_t + P.wd;
    const play = Math.atan2(P.clr, P.Ls) * 180 / Math.PI, out8 = 2438 * P.clr / P.Ls;
    const win = P.window ? (sw - 2 * P.win_in) * (P.Ls - 2 * P.win_end) : 0, stemA = (sw + 2 * P.wt) * (P.Ls - P.wt) - win;
    const topA = P.Lp * (pw + 2 * P.wt) + stemA, wallL = 2 * P.Ls + (P.Lp - sw) + (P.Lp - P.notch);
    const vol = (topA * P.top_t + wallL * P.wt * P.wd) / 1000;
    const one = P.Lp <= P.bed - 2 * P.m && foot_y <= P.bed - 2 * P.m;
    const two = one && P.bed - 2 * P.m - P.Lp >= sw + 2 * P.wt + P.m && P.Ls + pw + P.wt + P.m <= P.bed - P.m - pw - 2 * P.wt;
    const foot_xL = P.Lpc + sw / 2 + P.wt, topAL = foot_xL * (pw + 2 * P.wt) + stemA, outerL = P.cnotch > 0 ? P.Lpc - P.cnotch / 2 : P.Lpc + sw / 2, wallLL = (P.Ls + pw + P.wt) + P.Ls + (P.Lpc - sw / 2) + outerL;
    const volL = (topAL * P.top_t + wallLL * P.wt * P.wd) / 1000;
    const twoL = P.Lpc <= P.bed - 3 * P.m - 1.5 * sw - 3 * P.wt && P.Ls <= P.bed - 3 * P.m - 2 * pw - 3 * P.wt;
    const Xc = Xe - P.lumber_t / 2;                                              // the end stud's centreline
    return { sw, pw, H, foot_y, hgt, play, out8, vol, grams: vol * 1.24 * 0.9, one, two, clearH: H - P.wd, nailTop: 66, nailBot: 22,
      foot_xL, volL, gramsL: volL * 1.24 * 0.9, twoL, Xc, outerL, cNailTop: P.cnotch > 0 ? 66 : 52, cNailBot: P.cnotch > 0 ? 22 : 20 };
  }
  // ---- geometry. Display only: the SCAD is the print source.
  function roundPoly(pts, r, rIn) {                       // rounds convex corners with r and concave with rIn (quadratic arcs)
    const s = new THREE.Shape(), n = pts.length, k = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const d1 = [p1[0] - p0[0], p1[1] - p0[1]], d2 = [p2[0] - p1[0], p2[1] - p1[1]], l1 = Math.hypot(d1[0], d1[1]), l2 = Math.hypot(d2[0], d2[1]);
      const c = Math.min(d1[0] * d2[1] - d1[1] * d2[0] > 0 ? r : rIn, l1 / 2, l2 / 2);
      k.push({ a: [p1[0] - d1[0] / l1 * c, p1[1] - d1[1] / l1 * c], b: [p1[0] + d2[0] / l2 * c, p1[1] + d2[1] / l2 * c], p: p1 });
    }
    s.moveTo(k[0].b[0], k[0].b[1]);
    for (let i = 1; i <= n; i++) { const q = k[i % n]; s.lineTo(q.a[0], q.a[1]); s.quadraticCurveTo(q.p[0], q.p[1], q.b[0], q.b[1]); }
    return s;
  }
  const outline = (P, D) => [[-P.Lp / 2, -D.pw - P.wt], [P.Lp / 2, -D.pw - P.wt], [P.Lp / 2, P.wt], [D.sw / 2 + P.wt, P.wt], [D.sw / 2 + P.wt, P.Ls],
    [-D.sw / 2 - P.wt, P.Ls], [-D.sw / 2 - P.wt, P.wt], [-P.Lp / 2, P.wt]];
  function topPlate(P, D) {
    const s = roundPoly(outline(P, D), P.rc, P.rf);
    if (P.window) s.holes.push(A.rrect(D.sw - 2 * P.win_in, P.Ls - 2 * P.win_end, 3, 0, P.Ls / 2));
    return A.extrude(s, P.top_t, D.H);
  }
  // A wall along +Y, y in [0, len]: inside (channel) face at x = 0, body x in [0, wt], hanging from the top plate,
  // 45° lead-in on the inside face at the mouth. Rotate/translate into the three channels (no mirrors: winding stays right).
  const wallY = (P, D, len) => A.extrude(A.poly([[0, D.H], [P.wt, D.H], [P.wt, D.H - P.wd], [P.lead, D.H - P.wd], [0, D.H - P.wd + P.lead]]), len)
    .rotateX(Math.PI / 2).translate(0, len, 0);
  function teeGeos(P, D) {
    const sw = D.sw, pw = D.pw, Lh = P.Lp / 2, Q = Math.PI / 2;
    return [topPlate(P, D),
      wallY(P, D, P.Ls).translate(sw / 2, 0, 0),                                   // stud channel, +x
      wallY(P, D, P.Ls).rotateZ(Math.PI).translate(-sw / 2, P.Ls, 0),                // stud channel, -x
      wallY(P, D, Lh - sw / 2).rotateZ(Q).translate(-sw / 2, 0, 0),                  // plate inner wall — the face the stud butts, -x side
      wallY(P, D, Lh - sw / 2).rotateZ(Q).translate(Lh, 0, 0),                       // … +x side
      wallY(P, D, Lh - P.notch / 2).rotateZ(-Q).translate(P.notch / 2, -pw, 0),       // plate outer wall, +x of the nailing window
      wallY(P, D, Lh - P.notch / 2).rotateZ(-Q).translate(-Lh, -pw, 0)];              // … -x of it
  }
  const cornerOutline = (P, D) => [[-P.Lpc, -D.pw - P.wt], [D.sw / 2 + P.wt, -D.pw - P.wt], [D.sw / 2 + P.wt, P.Ls], [-D.sw / 2 - P.wt, P.Ls],
    [-D.sw / 2 - P.wt, P.wt], [-P.Lpc, P.wt]];
  function cornerGeos(P, D) {   // hand R: plate to -x, corner post at +x
    const sw = D.sw, pw = D.pw, Q = Math.PI / 2, s = roundPoly(cornerOutline(P, D), P.rc, P.rf);
    if (P.window) s.holes.push(A.rrect(sw - 2 * P.win_in, P.Ls - 2 * P.win_end, 3, 0, P.Ls / 2));
    return [A.extrude(s, P.top_t, D.H),
      wallY(P, D, P.Ls + pw + P.wt).translate(sw / 2, -pw - P.wt, 0),               // END WALL: the stud's outer face and the plate's end, one reference
      wallY(P, D, P.Ls).rotateZ(Math.PI).translate(-sw / 2, P.Ls, 0),                // stud channel, inner wall
      wallY(P, D, P.Lpc - sw / 2).rotateZ(Q).translate(-sw / 2, 0, 0),               // plate inner wall — the face the stud butts
      wallY(P, D, D.outerL).rotateZ(-Q).translate(-P.Lpc, -pw, 0)];                  // plate outer wall: CLOSED to the corner post (v1.1), or past a window
  }
  const nail = (P, D, z) => A.cyl(2.05, 2.05, 89, 0, 0, 0, 20).rotateX(-Math.PI / 2).translate(0, -P.clr / 2 - P.lumber_t - 1, z);   // 16d: 0.162 × 3.5 in
  function elevation(svg, P, D) {   // plan view from above, same numbers: y up on the page. Both jigs on the one plate
    const Y = y => -y, pl = P.lumber_t, sw = D.sw, pw = D.pw, F = 'font-size="7" font-family="var(--f-mono)" fill="var(--muted)"';
    const pts = (o, x0) => o.map(([x, y]) => `${x + x0},${Y(y)}`).join(' ');
    const r = (x, y, w, h, c, o = 1, extra = '') => `<rect x="${x}" y="${Y(y + h)}" width="${w}" height="${h}" fill="var(${c})" opacity="${o}" ${extra}/>`;
    const wall = (x, y, w, h) => r(x, y, w, h, '--ink', 0.28), win = x0 => P.window ? r(x0 - (sw / 2 - P.win_in), P.win_end, sw - 2 * P.win_in, P.Ls - 2 * P.win_end, '--p5', 0.8, 'stroke="var(--ink)" stroke-width=".5"') : '';
    const nailLine = x0 => `<line x1="${x0}" y1="${Y(-pw - 22)}" x2="${x0}" y2="${Y(48)}" stroke="var(--p6)" stroke-width="2.4" stroke-linecap="round"/>`;
    svg.innerHTML = `<g>
      ${r(X0, -P.clr / 2 - pl, Xe - X0, pl, '--p5', 0.8)}${r(Xt - pl / 2, -P.clr / 2, pl, 200, '--p5', 0.8)}${r(D.Xc - pl / 2, -P.clr / 2, pl, 200, '--p5', 0.8)}
      <polygon points="${pts(outline(P, D), Xt)}" fill="var(--p1)" stroke="var(--ink)" stroke-width=".6" opacity=".85"/>
      <polygon points="${pts(cornerOutline(P, D), D.Xc)}" fill="var(--p3)" stroke="var(--ink)" stroke-width=".6" opacity=".85"/>
      ${win(Xt)}${win(D.Xc)}
      ${wall(Xt + sw / 2, 0, P.wt, P.Ls)}${wall(Xt - sw / 2 - P.wt, 0, P.wt, P.Ls)}${wall(Xt - P.Lp / 2, 0, P.Lp / 2 - sw / 2, P.wt)}${wall(Xt + sw / 2, 0, P.Lp / 2 - sw / 2, P.wt)}
      ${wall(Xt + P.notch / 2, -pw - P.wt, P.Lp / 2 - P.notch / 2, P.wt)}${wall(Xt - P.Lp / 2, -pw - P.wt, P.Lp / 2 - P.notch / 2, P.wt)}
      ${wall(D.Xc + sw / 2, -pw - P.wt, P.wt, P.Ls + pw + P.wt)}${wall(D.Xc - sw / 2 - P.wt, 0, P.wt, P.Ls)}${wall(D.Xc - P.Lpc, 0, P.Lpc - sw / 2, P.wt)}${wall(D.Xc - P.Lpc, -pw - P.wt, D.outerL, P.wt)}
      ${nailLine(Xt)}${nailLine(D.Xc)}
      <text x="${Xt}" y="${Y(-pw - 30)}" ${F} text-anchor="middle">T · nailing window ${P.notch}</text>
      <text x="${D.Xc - 10}" y="${Y(-pw - 30)}" ${F} text-anchor="middle">corner · closed, nails low</text>
      <text x="${X0 + 4}" y="${Y(-pw / 2 - 2)}" ${F}>plate</text>
      <text x="${Xt + sw / 2 + P.wt + 4}" y="${Y(P.Ls - 4)}" ${F}>stud · ${P.Ls}</text>
      <text x="${X0}" y="${Y(P.Ls + 14)}" ${F}>plan, from above · T ${P.Lp} × ${D.foot_y.toFixed(1)} · corner ${D.foot_xL.toFixed(1)} × ${D.foot_y.toFixed(1)}</text></g>`;
  }
  Atlas.run({
  // specimens side by side, not an assembly — see bears.js
  exhibit: true,
    eyebrow: 'projects / shop / framing-stud-jig', title: 'Framing Jigs Atlas',
    blurb: 'Two framing jigs that drop over a stud-to-plate joint on the floor and hold the stud square while it is end-nailed through the plate: the <b>T</b> for a mid-wall stud, the <b>corner</b> for the end stud at the end of the plate. Drawn from the same numbers as <code>stud-jig.scad</code>; the plate, studs and nails are context, not parts. Drag to orbit, tap a part to isolate it.',
    meta: [['Source', 'cad/stud-jig.scad (v1)'], ['Machine', 'Bambu P1S · PLA'], ['Fits', '2×4, 2×6, 2×8 — any 1.5 in stock'], ['Print', 'flat on its top, no support, two per plate']],
    how: ['<b>A T-shaped saddle</b> — drops over the joint from above and rests on the top edges of both pieces. Walls hang 25 mm down: two along the stud, one along the plate\'s inner face. The 90° between them is in the print.',
      '<b>An outer wall with a hole in it</b> — hooks over the plate\'s far face so the jig cannot walk off along the stud, and is cut away 50 mm wide at the stud so the nailer reaches the plate face anywhere in line with the stud.',
      '<b>The corner is the same saddle with one side gone</b> — and the stud\'s outer wall carried down past the plate, so one wall registers the stud\'s outer face and the plate\'s end together. That is what makes the corner flush. It is handed: print one of each.',
      '<b>The corner is closed</b> — its outer wall runs unbroken to the corner post, so the plate is boxed on three sides and the walls make an L, not a three-way. The price is the nailing window: the corner\'s two nails go in the lower 64 mm of the plate face, under the hanging wall.',
      '<b>Clearance is the design number</b> — 1.5 mm across a 120 mm channel is 0.7° of play. Every wall mouth has a 45° lead-in; the window in the top shows the stud meeting the plate.'],
    public: { eyebrow: 'Moraine Works / live models / framing jigs',
      blurb: 'Jigs for framing a wall on the floor: they drop over the joint where a stud meets the plate and hold the stud square while you nail through the plate — a T for the studs along the wall, a corner piece for the ends. Only the 1.5-inch thickness of the lumber matters, so one set frames 2×4, 2×6 and 2×8 walls. Move the sliders to see the shapes follow.',
      meta: [['Made on', 'Bambu P1S · PLA'], ['Fits', '2×4, 2×6, 2×8 — any 1.5 in stock'], ['Print', 'no support, two per plate'], ['Model', 'parametric OpenSCAD']],
      how: ['<b>The brief</b> — hold two 2×4s together on the floor, stud to plate, while they are nailed.',
        '<b>The shape</b> — a T-shaped saddle with walls that hang over both pieces, and a window in the outer wall so the nailer reaches the plate face. The corner version drops one side and carries a wall down the end of the plate, so the corner comes out flush.',
        '<b>The number</b> — clearance in the stud channel: 1.5 mm over 120 mm is 0.7° of play. The second jig at the other plate takes that out.'] },
    params: P, controlsTitle: 'The numbers',
    controls: [
      { key: 'lumber_t', label: 'Lumber thickness', min: 36, max: 40, step: 0.1, unit: ' mm', affects: 'all', note: 'Nominal 1.5 in = 38.1. Measure a few: big-box SPF runs 37.5–39.4.' },
      { key: 'clr', label: 'Channel clearance, total', min: 0, max: 3, step: 0.25, unit: ' mm', affects: 'all', note: 'Snug is square. Too snug will not drop over a twisted stud.' },
      { key: 'Ls', label: 'Stud channel length', min: 80, max: 200, step: 5, unit: ' mm', affects: 'parts', note: 'Longer = less angular play, more plastic. Past 155 two no longer fit one plate.' },
      { key: 'Lp', label: 'T · plate span', min: 100, max: 250, step: 5, unit: ' mm', affects: 'parts', note: 'How much plate the T\'s crossbar captures, both sides together.' },
      { key: 'Lpc', label: 'Corner · plate reach', min: 70, max: 170, step: 5, unit: ' mm', affects: 'parts', note: 'From the end stud\'s centreline to the far end of the corner jig\'s crossbar.' },
      { key: 'wd', label: 'Wall depth', min: 15, max: 40, step: 1, unit: ' mm', affects: 'parts', note: 'How far the walls hang over the lumber. Deeper fights a twisted stud.' },
      { key: 'notch', label: 'Nailing window', min: 30, max: 80, step: 2, unit: ' mm', affects: 'parts', note: 'Cut out of the outer wall at the stud so the nailer reaches the plate face.' },
      { key: 'wt', label: 'Wall thickness', min: 3, max: 6, step: 0.5, unit: ' mm', affects: 'parts' }],
    derive,
    readouts: (P, D) => [['T footprint', `${P.Lp} × ${D.foot_y.toFixed(1)} × ${D.hgt} mm`], ['Corner footprint', `${D.foot_xL.toFixed(1)} × ${D.foot_y.toFixed(1)} × ${D.hgt} mm`],
      ['Channel width', `${D.sw.toFixed(1)} mm = ${P.lumber_t} + ${P.clr}`],
      ['Angular play, stud channel', `${D.play.toFixed(2)}°`, D.play > 1 ? 'warn' : 'ok'],
      ['Out of square at 8 ft, one jig', `${D.out8.toFixed(0)} mm`, D.out8 > 40 ? 'warn' : ''],
      ['T nailing window', `${P.notch} mm wide; upper 16d at ${D.nailTop} mm needs it — the wall hangs to ${D.clearH.toFixed(0)} mm`],
      ['Corner', P.cnotch > 0 ? `${P.cnotch} mm window` : `closed — plate boxed on three sides; nails below ${D.clearH.toFixed(0)} mm`, 'ok'],
      ['Solid volume, T / corner', `${D.vol.toFixed(0)} / ${D.volL.toFixed(0)} cm³ ≈ ${D.grams.toFixed(0)} / ${D.gramsL.toFixed(0)} g PLA`],
      ['Two T\'s on a 256 plate', D.two ? 'yes, nested head-to-tail' : D.one ? 'no — one per plate' : 'no — too big for the bed', D.two ? 'ok' : 'warn'],
      ['Corner pair on a 256 plate', D.twoL ? 'yes — one of each hand, nested' : 'no — shorten the reach or the channel', D.twoL ? 'ok' : 'warn']],
    partsTitle: 'The parts',
    parts: [{ n: 1, name: 'Stud jig', dims: 'T saddle, 29 mm tall, PLA', qty: 2, status: 'design', tok: '--p1' },
      { n: 2, name: 'Corner jig', dims: 'L saddle, closed at the corner, one of each hand', qty: 2, status: 'design', tok: '--p3' }],
    pieces: (P, D) => [{ part: 1, geos: teeGeos(P, D), at: [Xt, 0, 0], explode: [0, 0, 70], tag: 'T' },
      { part: 2, geos: cornerGeos(P, D), at: [D.Xc, 0, 0], explode: [0, 0, 70], tag: 'corner, hand R' }],
    contextLabel: 'Plate, studs & nails',
    context: (P, D) => [
      { geo: A.cube(Xe - X0, P.lumber_t, D.H, X0, -P.clr / 2 - P.lumber_t, 0), mat: 'solid', tok: '--p5', opacity: 0.9 },        // bottom plate, ends at Xe
      { geo: A.cube(P.lumber_t, 260, D.H, Xt - P.lumber_t / 2, -P.clr / 2, 0), mat: 'solid', tok: '--p5', opacity: 0.9 },        // mid-wall stud
      { geo: A.cube(P.lumber_t, 260, D.H, D.Xc - P.lumber_t / 2, -P.clr / 2, 0), mat: 'solid', tok: '--p5', opacity: 0.9 },      // end stud, outer face flush with the plate's end
      { geo: nail(P, D, D.nailBot).translate(Xt, 0, 0), mat: 'solid', tok: '--p6' }, { geo: nail(P, D, D.nailTop).translate(Xt, 0, 0), mat: 'solid', tok: '--p6' },
      { geo: nail(P, D, D.cNailBot).translate(D.Xc, 0, 0), mat: 'solid', tok: '--p6' }, { geo: nail(P, D, D.cNailTop).translate(D.Xc, 0, 0), mat: 'solid', tok: '--p6' },
      { geo: A.cube(620, 440, 1.5, -320, -130, -1.5), mat: 'context', opacity: 0.1 }],                                            // the floor
    view: { center: [-10, 30, 45], span: 470, theta: -1.05, phi: 1.12 },
    elevation, elevationBox: '-260 -150 480 240',
  });
})();
