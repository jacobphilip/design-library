// M2-12 spindle-step-tentering — Betz's Mill's grind setting (HAER PA-64, c. 1770; sheet 7's text, sheet 9 details C, D, F, G, sheet 6 D):
// the runner stone rides on its iron spindle, the spindle stands in a step on the bridge tree, the bridge tree hinges at its rear in a
// post and rests at its front on the bray tree, the bray tree pivots on a pin at its north end and hangs at its south end on the bray
// iron, and the bray iron hangs from the short end of the lighter staff, which the miller lowers at its long end and holds with a strap
// and a bottle weight. Full size, built in inches. Lever arms: staff 8 : 77 in (sheet 4 puts its fulcrum 8 in north of the bray tree's
// south end; sheet 7's staff 76 in long); bray tree 30.5 : 77 in to the bridge tree's south edge (sheet 4, the tree 80 in long between its
// iron and its pin); bridge tree 45.7 : 83 in (sheet 2: hinge face X 21, spindle X 66.7, bray tree X 104). Overall ~0.023 in of runner
// lift per inch of staff. ESTIMATED: every section and pin, the step, the rynd as one bar, the 1 mm running gap at s = 0, the strap and
// weight. A wood row, not SOLID-SPEC: nothing is printed; the page and the lever ratios are the deliverable. Travel lowers the staff's end
// 0–6 in (rigid rotations computed in derive); the gap slider rebuilds. LOAD: the runner's weight acts −z down the spindle onto the step,
// the bridge tree carries it to the post (its tenons' shoulders) and the bray tree (its south edge on the bray tree's top), the bray
// tree to its pin and the iron, the iron to the staff, the staff to its fulcrum and the strap. Gaps: clr per face at every bearing.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = {
    k: 25.4, clr: 0.20, s: 0, drop: 6, gap0: 1.0,              // gap0: the runners' running gap at s = 0, mm (ESTIMATED)
    // the post the bridge tree hinges in (sheet 2: X 9–21, its tree on Y 74)
    post_x0: 9, post_x1: 21, post_y0: 68.5, post_y1: 79.5, z_sill: 22, z_beam: 78.6,
    // bridge tree (plan 9 in wide) and its double tenon (sheet 9 D)
    br_w: 9, br_d: 8, br_x1: 112, ten_t: 2, ten_gap: 3, ten_h: 6, ten_l: 4, mort_play: 1.5,
    // bray tree (sheet 4: 12 in deep; plan 5 in thick), its pin and its iron
    bt_x0: 104, bt_t: 5, bt_y0: 19, bt_y1: 103, bt_z0: 30, bt_d: 12, pin_y: 100, pin_r: 0.625, iron_y: 23, slack: 0.0625,
    key_w: 1.5, key_h: 1.5, key_gap: 0.1,
    // lighter staff (sheet 7: under the mill beam, 76 in), its fulcrum (sheet 9 F) and strap
    st_y0: 15, st_y1: 108, st_x0: 105, st_t: 3, st_z0: 73, ful_y: 31, strap_y: 98, hang: 4,
    // the spindle, the stones (sheet 6 D: 48 in, bed 8½ in, runner 11 in) and the step
    sp_x: 66.7, sp_y: 74, sp_d: 2.375, toe_d: 1, step: 3, step_h: 2, sock: 1,
    stone_d: 48, bed_t: 8.5, run_t: 11, z_bed: 84, eye: 9, recess: 14, recess_h: 1.5, bush: 6.25, rynd_t: 1.25, rynd_w: 2
  };
  const NS = 48;
  const ring = (r, n = NS, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i * 2 * PI / n), cy + r * Math.sin(i * 2 * PI / n)]);
  const rectP = (a0, b0, a1, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
  const shape = (o, holes = []) => { const s = A.poly(o); holes.forEach(h => s.holes.push(A.poly(h))); return s; };
  const yz = (s, x0, x1) => A.extrude(s, x1 - x0).rotateX(PI / 2).rotateZ(PI / 2).translate(x0, 0, 0);   // (y, z) profile, x0..x1
  const box = (x0, y0, z0, x1, y1, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const rotX = (g, t, y0, z0) => g.translate(0, -y0, -z0).rotateX(t).translate(0, y0, z0);
  const rotY = (g, t, x0, z0) => g.translate(-x0, 0, -z0).rotateY(t).translate(x0, 0, z0);
  const rx = (p, t, y0, z0) => [p[0], y0 + (p[1] - y0) * Math.cos(t) - (p[2] - z0) * Math.sin(t), z0 + (p[1] - y0) * Math.sin(t) + (p[2] - z0) * Math.cos(t)];
  const ry = (p, t, x0, z0) => [x0 + (p[0] - x0) * Math.cos(t) + (p[2] - z0) * Math.sin(t), p[1], z0 - (p[0] - x0) * Math.sin(t) + (p[2] - z0) * Math.cos(t)];

  function derive(P) {
    const c = P.clr / P.k, sl = P.slack;
    // the staff turns about its fulcrum pin; the staff's hole sits on the pin (hole top c above the pin's top)
    const stZ = P.st_z0 + P.st_t / 2;                                   // the staff's centre line
    const fulPin = [0, P.ful_y, stZ + (sl - c)];                         // the fulcrum pin's centre (the staff hole's centre is stZ)
    const armS = P.ful_y - P.iron_y, armL = P.st_y1 - P.ful_y;
    const hand = P.s * P.drop, th = -Math.asin(Math.min(1, hand / armL));   // the long end goes down
    // the iron hangs from a pin through the staff's short end, which bears on the bottom of the staff's hole
    const hs0 = [0, P.iron_y, stZ], hs = rx(hs0, th, fulPin[1], fulPin[2]);
    const rise = hs[2] - hs0[2];                                        // the iron goes up by this
    // the bray tree turns about its north pin (its hole's top on the pin) so its south hole rises by the same amount
    const btZc = P.bt_z0 + P.bt_d / 2, nPin = [0, P.pin_y, btZc + (sl - c)];
    const hb0 = [0, P.iron_y, btZc], L = Math.hypot(hb0[1] - nPin[1], hb0[2] - nPin[2]);
    const a0 = Math.atan2(hb0[2] - nPin[2], hb0[1] - nPin[1]), a1 = Math.asin(Math.max(-1, Math.min(1, (hb0[2] - nPin[2] + rise) / L)));
    const be = (Math.PI - a1) - a0;                                     // the south end lies at y < pin: angle near π
    // the bridge tree: hinged on its top shoulder at the post, its south-west underside corner riding on the bray tree's top
    const zb0 = P.bt_z0 + P.bt_d + c;                                   // the bridge tree's underside: c over the bray tree's top
    const H = [P.post_x1 + c, 0, zb0 + P.br_d];
    const yS = P.sp_y - P.br_w / 2, btTop0 = [P.bt_x0, yS, P.bt_z0 + P.bt_d], btTop = rx(btTop0, be, nPin[1], nPin[2]);
    const lift = btTop[2] - btTop0[2], xF = P.bt_x0 - H[0];
    const al = lift / Math.hypot(xF, P.br_d);                          // a first guess for the solve
    const alpha = -solve(t => ry([P.bt_x0, 0, zb0], -t, H[0], H[2])[2] - zb0 - lift, al);
    // the step's socket centre, carried by the bridge tree: the spindle, rynd and runner follow it
    const sock0 = [P.sp_x, P.sp_y, zb0 + P.br_d + c + P.step_h - P.sock], sock = ry(sock0, alpha, H[0], H[2]);
    const dsp = [sock[0] - sock0[0], 0, sock[2] - sock0[2]];
    const runLift = dsp[2] * P.k;                                       // mm
    const rS = armS / armL, rB = (nPin[1] - yS) / (nPin[1] - P.iron_y), rG = (P.sp_x - H[0]) / xF;
    return { c, sl, stZ, fulPin, th, hs, rise, nPin, btZc, be, H, alpha, zb0, dsp, runLift, rS, rB, rG, overall: rS * rB * rG, hand, yS,
      zBedTop: P.z_bed + P.bed_t, zRun: P.z_bed + P.bed_t + P.gap0 / P.k };
  }
  function solve(f, t0) { let t = t0; for (let i = 0; i < 30; i++) { const h = 1e-7, d = (f(t + h) - f(t)) / h; if (!isFinite(d) || Math.abs(d) < 1e-12) break; t -= f(t) / d; } return t; }

  function pieces(P, D) {
    const { c, sl, stZ, fulPin, th, rise, nPin, btZc, be, H, alpha, dsp, zBedTop, zRun, zb0 } = D, k = P.k, sc = g => g.scale(k, k, k);
    const out = [], put = (part, tag, geos, ex, o = {}) => out.push({ part, tag, geos: geos.map(sc), at: [0, 0, 0], explode: ex.map(v => v * k), ...o });
    // --- the post, emitted round its two mortises
    const y0 = P.sp_y - P.ten_gap / 2 - P.ten_t, m = [[y0 - c, y0 + P.ten_t + c], [P.sp_y + P.ten_gap / 2 - c, P.sp_y + P.ten_gap / 2 + P.ten_t + c]];
    const tz0 = zb0 + (P.br_d - P.ten_h) / 2, mz0 = tz0 - P.mort_play, mz1 = tz0 + P.ten_h + P.mort_play, mx = P.post_x1 - P.ten_l - c;
    const post = [box(P.post_x0, P.post_y0, P.z_sill, mx, P.post_y1, P.z_beam)];
    const ys = [P.post_y0, m[0][0], m[0][1], m[1][0], m[1][1], P.post_y1];
    for (let i = 0; i < 5; i++) { const ya = ys[i], yb = ys[i + 1]; if (i % 2 === 0) post.push(box(mx, ya, P.z_sill, P.post_x1, yb, P.z_beam));
      else { post.push(box(mx, ya, P.z_sill, P.post_x1, yb, mz0)); post.push(box(mx, ya, mz1, P.post_x1, yb, P.z_beam)); } }
    put(1, 'hinge post with two mortises', post, [0, 0, 0]);
    // --- the bridge tree and its double tenon, turned by alpha about its top shoulder
    const bt = g => rotY(g, alpha, H[0], H[2]);
    const yb0 = P.sp_y - P.br_w / 2, yb1 = P.sp_y + P.br_w / 2;
    const bridge = [box(H[0], yb0, zb0, P.br_x1, yb1, zb0 + P.br_d),
      box(H[0] - P.ten_l, y0, tz0, H[0], y0 + P.ten_t, tz0 + P.ten_h),
      box(H[0] - P.ten_l, P.sp_y + P.ten_gap / 2, tz0, H[0], P.sp_y + P.ten_gap / 2 + P.ten_t, tz0 + P.ten_h)].map(bt);
    put(3, 'bridge tree with its double tenon', bridge, [30, 0, 0], { union: true });
    // the step on it: a block with a socket for the spindle's toe, emitted round the socket
    const sz0 = zb0 + P.br_d + c, sh = P.step / 2, rr = P.toe_d / 2 + c, sx = P.sp_x, sy = P.sp_y;
    // a round iron pot: its floor, and a ring round the socket (ESTIMATED; sheet 4 draws a block under the spindle's foot)
    const step = [A.cyl(sh, sh, P.step_h - P.sock, sx, sy, sz0), A.extrude(shape(ring(sh, 64, sx, sy), [ring(rr, NS, sx, sy)]), P.sock).translate(0, 0, sz0 + P.step_h - P.sock)];
    put(4, 'iron step for the spindle\u2019s toe', step.map(bt), [0, 0, 12], { union: true });
    // --- the spindle, the rynd and the runner, carried up by the step
    const up = g => g.translate(dsp[0], 0, dsp[2]);
    const toeZ = sz0 + P.step_h - P.sock + c, spTop = zRun + P.recess_h - c - P.rynd_t - c;
    const spindle = [A.cyl(P.toe_d / 2, P.toe_d / 2, P.sock + 0.5, sx, sy, toeZ), A.cyl(P.sp_d / 2, P.sp_d / 2, spTop - (toeZ + P.sock + 0.5), sx, sy, toeZ + P.sock + 0.5)];
    put(4, 'iron stone spindle', spindle.map(up), [0, 0, 20], { union: true });
    const rl = Math.sqrt((P.recess / 2) ** 2 - (P.rynd_w / 2) ** 2) - 0.03;   // the bar's corners inside the recess's 64-gon
    put(4, 'iron rynd', [box(sx - rl, sy - P.rynd_w / 2, spTop + c, sx + rl, sy + P.rynd_w / 2, spTop + c + P.rynd_t)].map(up), [0, 0, 30]);
    const R = P.stone_d / 2, run = [A.extrude(shape(ring(R, 96, sx, sy), [ring(P.recess / 2, 64, sx, sy)]), P.recess_h).translate(0, 0, zRun),
      A.extrude(shape(ring(R, 96, sx, sy), [ring(P.eye / 2, 64, sx, sy)]), P.run_t - P.recess_h).translate(0, 0, zRun + P.recess_h)];
    put(5, 'runner stone', run.map(up), [0, 0, 40], { union: true });
    // --- the bed stone and its wooden bush, fixed
    const bh = P.bush / 2;
    put(5, 'bed stone', [A.extrude(shape(ring(R, 96, sx, sy), [rectP(sx - bh - c, sy - bh - c, sx + bh + c, sy + bh + c)]), P.bed_t).translate(0, 0, P.z_bed)], [0, 0, 0]);
    put(1, 'wooden bush in the bed stone’s eye', [A.extrude(shape(rectP(sx - bh, sy - bh, sx + bh, sy + bh), [ring(P.sp_d / 2 + 0.04, 48, sx, sy)]), P.bed_t).translate(0, 0, P.z_bed)], [0, 0, 10]);
    // --- the bray tree: turned by be about its north pin; holes for that pin and for the iron's pin; keys on its top
    const btr = g => rotX(g, be, nPin[1], nPin[2]);
    const hr = P.pin_r + sl, bx1 = P.bt_x0 + P.bt_t;
    const btProf = shape(rectP(P.bt_y0, P.bt_z0, P.bt_y1, P.bt_z0 + P.bt_d), [ring(hr, 32, P.pin_y, btZc), ring(hr, 32, P.iron_y, btZc)]);
    put(2, 'bray tree', [btr(yz(btProf, P.bt_x0, bx1))], [-8, 0, 0]);
    const ktop = P.bt_z0 + P.bt_d;
    put(6, 'keys beside the bridge tree', [box(P.bt_x0, yb0 - P.key_gap - P.key_w, ktop + c, bx1, yb0 - P.key_gap, ktop + c + P.key_h),
      box(P.bt_x0, yb1 + P.key_gap, ktop + c, bx1, yb1 + P.key_gap + P.key_w, ktop + c + P.key_h)].map(btr), [-8, 0, 0]);
    // the north bray post with the pin, and the south bray post beside the tree
    const px0 = bx1 + c, px1 = px0 + 8;
    put(1, 'north bray post', [yz(shape(rectP(P.pin_y - 4, P.z_sill, P.pin_y + 4, P.z_beam), [ring(hr, 32, nPin[1], nPin[2])]), px0, px1)], [0, 0, 0]);
    put(1, 'south bray post', [box(px0, P.iron_y + 2, P.z_sill, px1, P.iron_y + 10, P.z_beam)], [0, 0, 0]);
    put(4, 'bray tree pin', [yz(shape(ring(P.pin_r, 32, nPin[1], nPin[2])), P.bt_x0 - 1, px1 - 1)], [-20, 0, 0]);
    // --- the bray iron: a flat bar on the tree's west face, a pin through the tree (bearing up into its hole's top) and one through the staff
    const ix1 = P.bt_x0 - c, ix0 = ix1 - 0.5;
    const pinLo = [P.iron_y, btZc + (sl - c)], pinHi = [P.iron_y, stZ - (sl - c)];
    const iron = [box(ix0, P.iron_y - 1, pinLo[1] - 2, ix1, P.iron_y + 1, pinHi[1] + 2),
      yz(shape(ring(P.pin_r, 32, pinLo[0], pinLo[1])), ix1, bx1 - 0.5), yz(shape(ring(P.pin_r, 32, pinHi[0], pinHi[1])), ix1, P.st_x0 + P.st_t - 0.5)]
      .map(g => g.translate(0, 0, rise));
    put(4, 'bray iron and its two pins', iron, [-15, 0, 0], { union: true });
    // --- the lighter staff, turned by th about the fulcrum pin; the fulcrum strap on the mill beam
    const str = g => rotX(g, th, fulPin[1], fulPin[2]);
    const stProf = shape(rectP(P.st_y0, P.st_z0, P.st_y1, P.st_z0 + P.st_t), [ring(hr, 32, P.ful_y, stZ), ring(hr, 32, P.iron_y, stZ)]);
    put(3, 'lighter staff', [str(yz(stProf, P.st_x0, P.st_x0 + P.st_t))], [0, 0, 0]);
    const bx0 = P.st_x0 + P.st_t + c;                                  // the mill beam's face: just east of the staff
    put(6, 'mill beam', [box(bx0 - 12, P.st_y0, P.z_beam, bx0, P.st_y1 + 4, P.z_beam + 13.8)], [0, 0, 0]);
    put(4, 'fulcrum strap on the mill beam', [yz(shape(rectP(P.ful_y - 1, P.st_z0 - 1, P.ful_y + 1, P.z_beam + 10)), bx0, bx0 + 0.5),
      yz(shape(ring(P.pin_r, 32, fulPin[1], fulPin[2])), P.st_x0 - 0.5, bx0 + 0.25)], [0, 0, 0], { union: true });
    // the strap wrapped round the staff's long end and the bottle weight hanging from it
    const w0 = P.st_x0 - c, w1 = P.st_x0 + P.st_t + c, t = 0.15;
    const strapG = [box(w0 - t, P.strap_y, P.st_z0 - c - t, w1 + 0, P.strap_y + 1.5, P.st_z0 - c),
      box(w0 - t, P.strap_y, P.st_z0 + P.st_t + c, w1, P.strap_y + 1.5, P.st_z0 + P.st_t + c + t),
      box(w0 - t, P.strap_y, P.st_z0 - c, w0, P.strap_y + 1.5, P.st_z0 + P.st_t + c),
      box(w1, P.strap_y, P.st_z0 - c - t, w1 + t, P.strap_y + 1.5, P.st_z0 + P.st_t + c + t),
      box(w0 + 0.75, P.strap_y, P.st_z0 - c - t - P.hang, w0 + 0.75 + t, P.strap_y + 1.5, P.st_z0 - c - t)].map(g => str(g));
    put(6, 'leather strap', strapG, [0, 15, 0], { union: true });
    // the weight on the strap's hanging end; drawn turning with the staff (a 4 in hang swings under 5° at full Travel)
    const wz1 = P.st_z0 - c - t - P.hang, wx = w0 + 0.75 + t / 2, wy = P.strap_y + 0.75;
    put(2, 'bottle weight', [A.cyl(1.25, 1.25, 3, wx, wy, wz1 - 3), A.cyl(2.75, 2.75, 9, wx, wy, wz1 - 12)].map(g => str(g)), [0, 15, 0], { union: true });
    return out;
  }

  const mm = x => x.toFixed(2) + ' mm', inch = x => (+x).toFixed(3).replace(/\.?0+$/, '') + ' in';
  function readouts(P, D) {
    return [
      ['Staff · iron rises per inch of hand', (D.rS).toFixed(3) + ' (' + (P.ful_y - P.iron_y) + ' : ' + (P.st_y1 - P.ful_y) + ' in)', 'ok'],
      ['Bray tree · its contact rises per inch of iron', D.rB.toFixed(3), 'ok'],
      ['Bridge tree · step rises per inch of its front', D.rG.toFixed(3), 'ok'],
      ['Runner lift per inch of staff', inch(D.overall) + ' · ' + mm(D.overall * 25.4), 'ok'],
      ['Staff end lowered', inch(D.hand), 'ok'],
      ['Runner raised', mm(D.runLift), 'ok'],
      ['Gap between the stones', mm(P.gap0 + D.runLift) + ' (' + mm(P.gap0) + ' set at rest, ESTIMATED)', P.gap0 + D.runLift < 0.2 ? 'warn' : 'ok'],
      ['Spindle off its line', mm(D.dsp[0] * P.k) + ' (the step rides on an arc)', Math.abs(D.dsp[0] * P.k) > 1 ? 'warn' : 'ok'],
      ['Gap per bearing face (drawn)', mm(P.clr), 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const b = [], text = (x, y, t, a = 'start') => b.push(`<text x="${x}" y="${y}" font-size="11" text-anchor="${a}" fill="var(--ink)">${t}</text>`);
    const rc = (X, Z, x0, z0, x1, z1, tok) => b.push(`<rect x="${X(Math.min(x0, x1))}" y="${Z(Math.max(z0, z1))}" width="${Math.abs(X(x1) - X(x0))}" height="${Math.abs(Z(z1) - Z(z0))}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".6"/>`);
    const arrow = (x, y0, y1) => b.push(`<path d="M ${x} ${y0} V ${y1} l -4 -8 m 4 8 l 4 -8" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
    // left: looking north along the bridge tree (x, z)
    const s1 = 2.4, X1 = x => 20 + x * s1, Z1 = z => 300 - (z - 20) * s1 * 0.9;
    rc(X1, Z1, P.post_x0, P.z_sill, P.post_x1, P.z_beam, '--p3');
    rc(X1, Z1, P.post_x1, D.zb0, P.br_x1, D.zb0 + P.br_d, '--p5');
    rc(X1, Z1, P.bt_x0, P.bt_z0, P.bt_x0 + P.bt_t, P.bt_z0 + P.bt_d, '--p4');
    rc(X1, Z1, P.sp_x - 1.2, D.zb0 + P.br_d, P.sp_x + 1.2, P.z_bed + P.bed_t + 1, '--p6');
    rc(X1, Z1, P.sp_x - 24, P.z_bed, P.sp_x + 24, P.z_bed + P.bed_t, '--p1');
    rc(X1, Z1, P.sp_x - 24, P.z_bed + P.bed_t + 0.3, P.sp_x + 24, P.z_bed + P.bed_t + P.run_t, '--p1');
    arrow(X1(P.sp_x), Z1(P.z_bed + P.bed_t + P.run_t + 10), Z1(P.z_bed + P.bed_t + P.run_t + 1));
    text(20, 18, 'LOOKING NORTH · bridge tree: hinge at the post, front on the bray tree');
    text(X1(P.post_x1), Z1(P.z_sill) + 16, 'hinge ' + (P.sp_x - P.post_x1).toFixed(1) + ' in to the spindle, ' + (P.bt_x0 - P.post_x1).toFixed(0) + ' in to the bray tree');
    // right: looking west along the bray tree and the staff (y, z)
    const s2 = 2.4, X2 = y => 350 + (y - 10) * s2, Z2 = z => 300 - (z - 20) * s2 * 0.9;
    rc(X2, Z2, P.bt_y0, P.bt_z0, P.bt_y1, P.bt_z0 + P.bt_d, '--p4');
    rc(X2, Z2, P.st_y0, P.st_z0, P.st_y1, P.st_z0 + P.st_t, '--p5');
    rc(X2, Z2, P.iron_y - 1, P.bt_z0 + 4, P.iron_y + 1, P.st_z0 + 2, '--p6');
    rc(X2, Z2, P.sp_y - 4.5, P.bt_z0 + P.bt_d, P.sp_y + 4.5, P.bt_z0 + P.bt_d + P.br_d, '--p5');
    for (const [y, z] of [[P.pin_y, P.bt_z0 + P.bt_d / 2], [P.ful_y, P.st_z0 + P.st_t / 2]]) b.push(`<circle cx="${X2(y)}" cy="${Z2(z)}" r="3.5" fill="var(--ink)"/>`);
    arrow(X2(P.st_y1 - 2), Z2(P.st_z0 + 14), Z2(P.st_z0 + 4));
    text(350, 18, 'LOOKING WEST · staff ' + (P.ful_y - P.iron_y) + ' : ' + (P.st_y1 - P.ful_y) + ' · bray tree');
    text(X2(P.ful_y) - 10, Z2(P.st_z0 + P.st_t) - 8, 'fulcrum'); text(X2(P.pin_y), Z2(P.bt_z0) + 16, 'pin', 'middle');
    text(X2(P.st_y1), Z2(P.st_z0 + 16), 'hand + weight', 'end');
    text(20, 340, 'Runner lift per inch of staff: ' + D.overall.toFixed(4) + ' in (' + (D.overall * 25.4).toFixed(2) + ' mm). Load −z: the runner, down the spindle, onto the step.');
    svg.innerHTML = b.join('');
  }

  Atlas.run({
    title: 'Spindle step and lighter staff', eyebrow: 'design-library / motion / spindle-step-tentering',
    blurb: 'How a miller set the grind: the runner stone rides on a spindle stepped on a hinged bridge tree, lifted through the bray tree and the bray iron by the lighter staff. Travel lowers the staff’s end six inches; the runner rises about a seventh of an inch.',
    meta: [['Row', 'M2-12'], ['Source', 'HAER PA-64, Betz’s Mill c. 1770'], ['Scale', 'full size · inches'], ['Material', 'oak, wrought iron, stone']],
    how: [
      '<b>What it is for.</b> Setting the gap between a pair of millstones while they run, from the meal floor. Three levers in series divide the miller’s hand movement by about 43: a lighter staff (8 : 77), the bray tree (30.5 : 77 to where the bridge tree rests) and the bridge tree (45.7 : 83). Six inches at the staff’s end lifts the runner about 0.14 in.',
      '<b>How it goes together.</b> The bridge tree’s double tenon goes into two tall mortises in its post (sheet 9 D), so it hinges; its front rests on the bray tree, keyed both sides (sheet 9 C). The bray tree hangs on a pin through its bray post at the north end and on the bray iron at the south. The iron hangs from the staff’s short end; the staff turns in an iron fulcrum hung on the mill beam (sheet 9 F, G) and is held by a leather strap wrapped three times round it, its end on a wooden bottle weight (sheet 7).',
      '<b>What to watch.</b> The step rides on an arc about the hinge, so the spindle moves sideways a fraction of a millimetre as it rises; the bush in the bed stone’s eye must let it. Every bearing face here is loaded downward by the runner’s weight: the spindle’s toe on the step, the step’s tree on the bray tree’s top, the tree’s holes on the pins, the iron’s pin on the bottom of the staff’s hole.',
      '<b>From the drawings.</b> The levers’ arms come from sheets 2, 4 and 7 (measured); every section, the pins, the step, the rynd (drawn as one bar), the strap and the weight are estimates. Sheet 2 puts the north bray post 26 in nearer the spindle than sheet 4 does; sheet 4 (a section through the bray tree) is used.',
      '<b>Colours.</b> Posts and bush --p3 group (oak), bray tree --p4, bridge tree and staff --p5, spindle and rynd --p6 group, runner --p7 group, bed stone and mill beam --p1/--p6, irons and keys --p7. A wood row: nothing printed; it is a full-size picture of a mill’s timbers.'
    ],
    public: {
      title: 'Tentering a millstone', eyebrow: 'Moraine Works / motion / spindle step and lighter staff',
      blurb: 'The levers an eighteenth-century miller used to set the grind: lowering the lighter staff lifts the runner stone a fortieth as far. Move Travel to lower the staff.',
      meta: [['Row', 'M2-12'], ['Ratio', '≈ 1 : 43'], ['Stones', '48 in'], ['Source', 'HAER PA-64, 1981–83']],
      how: [
        '<b>Why.</b> The fineness of meal depends on the gap between the stones, a fraction of a millimetre, and the miller has to change it while the stones turn. So the runner’s spindle stands on a beam that can be raised by levers, each dividing the movement again.',
        '<b>The chain.</b> The spindle stands in an iron step on the bridge tree. The bridge tree hinges in a post at one end and rests on the bray tree at the other. The bray tree pivots on a pin at one end and hangs from the bray iron at the other. The bray iron hangs from the short end of the lighter staff, which turns on an iron fulcrum under the floor.',
        '<b>The ratio.</b> 8 to 77 at the staff, about 0.4 at the bray tree and 0.55 at the bridge tree: about 1 to 43 overall. Six inches at the staff’s end lifts the runner about a seventh of an inch. A leather strap wrapped round the staff and weighted with a wooden bottle holds the setting.',
        '<b>From the record.</b> HAER PA-64, Betz’s Mill (Lehigh County, Pennsylvania, c. 1770), measured 1981. The drawings give the levers’ positions and the stones; the sizes of the timbers, the pins and the step are estimates.',
        '<b>Reading the model.</b> Each role has its own fill. Travel lowers the staff’s end; the iron, bray tree, bridge tree, spindle and runner follow at their ratios. The readouts give each lever and the gap between the stones.'
      ]
    },
    params: P, controlsTitle: 'Travel and setting',
    controls: [
      { key: 's', label: 'Travel', min: 0, max: 1, step: 0.01, affects: 'all', note: 'MOTION: lowers the staff’s long end 0–6 in; every lever turns about its pin and the runner rises.' },
      { key: 'gap0', label: 'Running gap at rest', min: 0.2, max: 3, step: 0.1, unit: ' mm', affects: 'all', note: 'DIMENSION: where the runner sits over the bed stone with the staff up.' },
      { key: 'ful_y', label: 'Fulcrum along the staff', min: 27, max: 40, step: 0.5, unit: ' in', affects: 'all', note: 'DIMENSION: moves the fulcrum; the staff’s short arm is its distance from the iron (sheet 4: 8 in).' }
    ],
    works: {
      touch: [['iron stone spindle', 'iron step'], ['bottle weight', 'leather strap'], ['iron step', 'bridge tree'], ['bridge tree', 'bray tree'], ['iron rynd', 'iron stone spindle'], ['runner stone', 'iron rynd'],
        ['bray tree pin', 'bray tree'], ['bray iron', 'bray tree'], ['bray iron', 'lighter staff'], ['fulcrum strap', 'lighter staff']],
      moves: ['lighter staff', 'bray iron', 'bray tree', 'bridge tree', 'iron step', 'iron stone spindle', 'runner stone'],
      stays: ['hinge post', 'north bray post', 'mill beam', 'fulcrum strap', 'bed stone']
    },
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'Posts and bush', dims: 'oak · the hinge post, two bray posts, the eye\u2019s bush', qty: 4, status: 'design', tok: '--p3' },
      { n: 2, name: 'Bray tree, bottle weight', dims: 'oak · 5 × 12 in, 84 in', qty: 2, status: 'design', tok: '--p4' },
      { n: 3, name: 'Bridge tree, lighter staff', dims: 'oak · 9 × 8 in; 3 × 3 in', qty: 2, status: 'design', tok: '--p5' },
      { n: 4, name: 'Irons', dims: 'spindle, rynd, step, pins, bray iron, fulcrum', qty: 7, status: 'design', tok: '--p6' },
      { n: 5, name: 'Millstones', dims: '48 in · runner 11 in, bed 8½ in', qty: 2, status: 'design', tok: '--p1' },
      { n: 6, name: 'Mill beam, keys, strap', dims: 'oak 12 × 14 in; oak keys; leather', qty: 4, status: 'design', tok: '--p7' }
    ],
    view: P => ({ center: [72 * P.k, 66 * P.k, 64 * P.k], span: 120 * P.k, theta: -0.55, phi: 1.32 }),
    elevation, elevationBox: '0 0 680 350'
  });
})();
