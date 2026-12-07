// L4-02 — over-centre draw latch; Pelican 1450 / Southco draw latch.
// Coupon linkage; separate pins omitted, real through-bores; cheeks Y-offset.
// Load: lid +Z; hook inner crown -> rigid draw link -> handle -> base and stop.
// Choice: lid translates vertically; seal compliance / preload are not modelled.
// Click: leaf snap through centre (L5-12); geometric timing, no force prediction.
// Rigid pivots only: open handle, swing hook off, then fold handle farther open.
// Defaults: clr .20; closed ~1.8 mm past centre; clickAt ~.10; overlapAt ~.52.
// Folded centre: B behind A; positive past = B below A-C, load drives the stop.
// Mould: assembled flat leaves/pins/keeper bar, side action N per leaf; draw Y, PL at
// perimeter, through-cores for bores; keep the hook bearing land in one half.
// Review is returned in the response: only this model file may be changed.
(function () {
  const A = Atlas;
  const P = { s: 0, open: 0, clr: 0.20, ax: 24, az: 16, hLen: 14, lLen: 40,
    kx: 46, a0: 220, a1: 160, kr: 2.2, grip: 12, hw: 3, hy: 2.8, ly: -5.5,
    ht: 4, wall: 1.6, pin: 1, swing: 120, unhookAt: 0.5, foldAt: 0.85,
    baseLen: 46, baseW: 14, baseT: 3, lugW: 9, lugT: 2.4, lugTop: 5,
    lidW: 14, lidT: 3, mountLen: 14, stopLen: 4, stopT: 2, explodeGap: 24 };
  function derive(p) {
    const c = Math.max(0.05, p.clr);
    const rad = Math.PI / 180, th0 = p.a0 * rad, th1 = p.a1 * rad;
    const seated = th => {
      const Bx = p.ax + p.hLen * Math.cos(th), Bz = p.az + p.hLen * Math.sin(th);
      const dx = p.kx - Bx, m = p.lLen * p.lLen - dx * dx;
      const Cz = Bz + Math.sqrt(Math.max(0, m));
      const side = (p.kx - p.ax) * (Bz - p.az) - (Cz - p.az) * (Bx - p.ax);
      return { Bx, Bz, Cz, side, reachable: m > 0, phi: Math.atan2(Cz - Bz, dx) };
    };
    const releaseAngle = Math.PI, release = seated(releaseAngle), closed = seated(th0), r = p.kr + c;
    const pose = s => {
      const first = s <= p.unhookAt, last = s > p.foldAt;
      const th = first ? th0 + (releaseAngle - th0) * s / p.unhookAt :
        last ? releaseAngle + (th1 - releaseAngle) * (s - p.foldAt) / (1 - p.foldAt) : releaseAngle;
      const n = seated(th), u = Math.min(1, Math.max(0, (s - p.unhookAt) / (p.foldAt - p.unhookAt)));
      const phi = first ? n.phi : release.phi + u * (p.swing * rad - release.phi);
      const Cx = n.Bx + p.lLen * Math.cos(phi), Cz = n.Bz + p.lLen * Math.sin(phi);
      const kz = first ? n.Cz : release.Cz;
      const qz = -(p.kx - Cx) * Math.sin(phi) + (kz - Cz) * Math.cos(phi);
      return { th, phi, Bx: n.Bx, Bz: n.Bz, Cx, Cz, kz, gap: -r - qz - p.kr };
    };
    // Folded dead centre: B, A, C collinear, AC = BC - AB; the mesh lengths stay fixed.
    const centre = Math.PI + Math.acos((p.kx - p.ax) / (p.lLen - p.hLen));
    const clickAt = closed.reachable && th0 >= centre ? p.unhookAt * (th0 - centre) / (th0 - releaseAngle) : null;
    let lo = p.unhookAt, hi = p.foldAt;
    for (let i = 0; i < 32; i++) { const mid = (lo + hi) / 2; if (pose(mid).gap < 0) lo = mid; else hi = mid; }
    const overlapAt = hi, past = -closed.side / Math.hypot(p.kx - p.ax, closed.Cz - p.az);
    return { ...pose(p.s), c, th0, past, clickAt, overlapAt, pops: !closed.reachable || past <= 0.05,
      falseClick: clickAt !== null && clickAt >= overlapAt, closedPhi: closed.phi };
  }
  function pieces(p, d) {
    const hw = p.hw, hy = p.hy, ly = p.ly, ht = p.ht, t = p.wall, kr = p.kr, c = d.c, r = kr + c;
    const plate = (x0, z0, x1, z1, y, depth, holes = []) => {
      const shape = A.poly([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
      holes.forEach(([x,z,radius = p.pin]) => shape.holes.push(A.circ(radius + c, x, z)));
      return A.extrude(shape, depth, 0).rotateX(Math.PI / 2).translate(0, y + depth, 0);
    };
    const handle = [
      plate(-ht / 2, -ht / 2, p.hLen + ht / 2, ht / 2, hy, hw, [[0,0],[p.hLen,0]])
        .rotateY(-d.th).translate(p.ax, 0, p.az),
      A.cube(ht, hw, p.grip - ht / 2, -ht / 2, hy, -p.grip).rotateY(-d.th).translate(p.ax, 0, p.az)
    ];
    const link = [plate(-ht / 2, -ht / 2, p.lLen - r - t, ht / 2, ly, hw, [[0,0]]),
      A.cube(2 * (r + t), hw, t, p.lLen - r - t, ly, r),
      A.cube(t, hw, r, p.lLen - r - t, ly, 0),
      A.cube(t, hw, 2 * r, p.lLen + r, ly, -r)
    ].map(g => g.rotateY(-d.phi).translate(d.Bx, 0, d.Bz));
    const lidZ = d.kz + r + t + c, mountX = p.kx + r + t + c;
    const earY = p.baseW / 2, barHalf = earY + t;
    const circle = A.poly(Array.from({length: 64}, (_, i) => [kr * Math.cos(i * Math.PI / 32), kr * Math.sin(i * Math.PI / 32)]));
    const keeper = [
      A.extrude(circle, 2 * barHalf, 0).rotateX(Math.PI / 2).translate(p.kx, barHalf, d.kz),
      A.cube(p.mountLen, p.lidW, p.lidT, mountX, -p.lidW / 2, lidZ),
      ...[-barHalf, earY].map(y => plate(p.kx - kr - t, d.kz - kr - t,
        mountX + p.mountLen, lidZ + p.lidT, y, t, [[p.kx,d.kz,kr]]))
    ];
    const base = [
      A.cube(p.baseLen, p.baseW, p.baseT, 0, -earY, 0),
      ...[ly - c - p.lugT, hy + hw + c].map(y => plate(p.ax - p.lugW / 2, p.baseT,
        p.ax + p.lugW / 2, p.az + p.lugTop, y, p.lugT, [[p.ax,p.az]])),
      A.cube(p.stopLen, earY + p.lugT - hy, p.stopT, ht, hy, ht / 2)
        .rotateY(-d.th0).translate(p.ax, 0, p.az)
    ];
    return [
      { part: 1, tag: 'base / box', geos: base, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'handle', geos: handle, at: [0, p.open, 0], stage: 1, jump: true,
        explode: [[0, p.explodeGap, 0], [0, 0, p.explodeGap]] },
      { part: 3, tag: 'draw link and hook', geos: link, at: [0, -p.open, 0],
        explode: [[-p.grip * Math.sin(d.phi), 0, p.grip * Math.cos(d.phi)],
          [-p.grip * Math.sin(d.phi), -p.explodeGap, p.grip * Math.cos(d.phi)]] },
      { part: 4, tag: 'lid and keeper', geos: keeper, at: [0, 0, 0], stage: 2, explode: [0, 0, p.explodeGap] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 1.7, X = x => 45 + x * k, Z = z => 137 - z * k;
    svg.setAttribute('viewBox', '0 0 300 160');
    const bits = [];
    const line = (x0, z0, x1, z1, tok, w) => bits.push(`<line x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}" stroke="var(${tok})" stroke-width="${w}"/>`);
    bits.push(`<rect x="${X(0)}" y="${Z(p.baseT)}" width="${p.baseLen * k}" height="${p.baseT * k}" fill="var(--p3)" stroke="var(--ink)" stroke-width=".3"/>`);
    line(p.ax, p.az, d.Bx, d.Bz, '--p4', 5);
    line(p.ax, p.az, p.ax + p.grip * Math.sin(d.th), p.az - p.grip * Math.cos(d.th), '--p4', 5);
    const r = p.kr + d.c, point = (x,z) => [d.Cx + x * Math.cos(d.phi) - z * Math.sin(d.phi), d.Cz + x * Math.sin(d.phi) + z * Math.cos(d.phi)];
    const left = point(-r - p.wall / 2, 0), top = point(-r - p.wall / 2, r + p.wall / 2);
    const right = point(r + p.wall / 2, r + p.wall / 2), tip = point(r + p.wall / 2, -r);
    line(d.Bx, d.Bz, ...left, '--p5', 4);
    line(...left, ...top, '--p5', p.wall * k); line(...top, ...right, '--p5', p.wall * k); line(...right, ...tip, '--p5', p.wall * k);
    bits.push(`<circle cx="${X(p.kx)}" cy="${Z(d.kz)}" r="${p.kr * k}" fill="var(--p6)" stroke="var(--ink)" stroke-width=".4"/>`);
    line(p.ax, p.az, d.Cx, d.Cz, '--muted', 1);
    bits.push(`<path d="M${X(p.kx + 10)},${Z(d.kz + 12)}v-12 m-2,3 l2,-3 l2,3" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`);
    bits.push(`<text x="8" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">XZ · closed margin ${d.past.toFixed(1)} mm · ${d.pops ? 'AT/BEFORE CENTRE' : p.s === 0 ? 'locked' : d.gap >= 0 ? 'released' : 'opening'}</text>`);
    bits.push(`<text x="${X(p.kx + 12)}" y="${Z(d.kz + 14)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load +Z</text>`);
    svg.innerHTML = bits.join('');
  }
  Atlas.run({
    title: 'Over-centre draw latch',
    eyebrow: 'design-library / latches / over-centre-draw-latch',
    blurb: 'A four-bar draw latch: base, handle, draw link with hook, keeper on the lid. Stroke lifts the handle through dead centre; past centre is the lock.',
    meta: [['Row', 'L4-02'], ['Exemplar', 'Pelican 1450 / Southco draw latch'], ['Force', 'unknown']],
    how: [
      '<b>What it holds.</b> Lid lift (+Z). The hook sits over the keeper; its top inner face pulls the bar down. Past-centre geometry is the lock — a load that tries to open the lid drives the handle further closed.',
      '<b>Stroke.</b> Turn the handle away from its stop through A–C (dead centre), swing the rigid hook off, then fold the handle farther open. The lid follows a vertical guide; seal compliance and preload are not simulated. Open separates the leaves in Y.',
      '<b>Dead centre is the point.</b> If a slider puts the closed pose at or before centre, the latch pops open by itself. The readout warns. Do not invent a pull-up force; it is unmeasured here.',
      '<b>Mould.</b> Assemble flat leaves, pins and keeper bar; do not mould the complete mounts in one shot. Pins are omitted and bores are open. Draw leaves along Y; part at a broad-face perimeter, off the hook land. Print broad faces down; keep elephant foot out of bores. Explode lifts the hook off first; the captive handle jumps clear after pin removal.',
      '<b>Colour.</b> Base <code>--p3</code> → Overture red PETG; handle <code>--p4</code> → Overture white PETG; link and hook <code>--p5</code> → Overture green PETG; lid and keeper <code>--p6</code> → Overture black PETG.'
    ],
    public: {
      title: 'Over-centre draw latch',
      eyebrow: 'Moraine Works / latches / over-centre draw latch',
      blurb: 'A four-bar that locks by going past dead centre. Lift the handle through that line and the lid releases.',
      meta: [['Linkage', 'Four-bar draw latch'], ['Lock', 'Past dead centre'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Drawing a lid down and holding it. The hook over the keeper takes the lift load on its top inner face.',
        '<b>How it releases.</b> Stroke turns the handle away from its stop through dead centre, swings the rigid hook off the keeper, then folds the handle farther open. This coupon guides the lid vertically; seal compliance and preload are not simulated.',
        '<b>Past centre is the lock.</b> Closed, the handle-link pivot sits past the line from the base pivot to the keeper. A lid load then drives the handle further closed. At or before centre, the same load pops the latch open.',
        '<b>The click.</b> The leaf snaps through dead centre under preload. The readout marks the geometric crossing; sound and force are unmeasured. On closing, keeper overlap must precede this crossing. A setting that never crosses centre warns.',
        '<b>Make it.</b> Assemble the mounts from flat leaves, with separate pins and keeper bar. Each leaf can draw along its bore axes in a two-plate mould; part at the broad-face perimeter, off the hook land. Pins are omitted here. Print broad faces down; keep first-layer bulges out of bores.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke', min: 0, max: 1, step: 0.01, note: 'Open the handle through centre, swing the hook clear, then fold the handle farther open.', affects: 'all' },
      { key: 'open', label: 'Open — view only', min: 0, max: 12, step: 1, unit: ' mm', note: 'Separates handle and link along Y so the four-bar reads as four pieces.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.6, step: 0.05, unit: ' mm', note: 'Gap between the hook inner faces and the keeper bar.', affects: 'all' },
      { key: 'a0', label: 'Closed handle angle', min: 195, max: 225, step: 1, unit: '°', note: 'Below folded centre (~212° at these lengths), lid lift drives the handle open. The readout warns.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 300 160',
    readouts: (p, d) => [
      ['Past centre (closed)', d.pops ? 'AT/BEFORE CENTRE — pops open' : d.past.toFixed(1) + ' mm past', d.pops ? 'warn' : 'ok'],
      ['Click vs overlap', d.clickAt === null ? 'NO CENTRE CROSSING; overlap at ' + d.overlapAt.toFixed(2) :
        'release: centre ' + d.clickAt.toFixed(2) + ', clears ' + d.overlapAt.toFixed(2) + '; close in reverse', d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Dead-centre slap', d.falseClick ? 'FALSE CLICK' : d.pops ? 'AT/BEFORE CENTRE — no closed lock' :
        Math.abs(p.s - d.clickAt) <= 0.005 ? 'CLICK — geometric centre' : p.s < d.clickAt ? 'past centre · locked' : d.gap < 0 ? 'unlocked · hook on' : 'released', d.pops || d.falseClick ? 'warn' : 'ok'],
      ['Rigid draw link', p.lLen.toFixed(1) + ' mm between B and hook centre', 'ok'],
      ['Hook mouth', d.gap >= 0 ? d.gap.toFixed(1) + ' mm clear' : (-d.gap).toFixed(1) + ' mm overlap', p.s === 1 && d.gap <= d.c ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', d.c > 0.45 ? 'warn' : 'ok'],
      ['Load / land', '+Z on the lid · hook top inner face', d.pops ? 'warn' : 'ok']
    ],
    works: { touch: [['draw link','lid'],['handle','base']], moves: ['handle','draw link','lid'], stays: ['base'] },
    parts: [
      { n: 1, name: 'base / box', dims: 'plate and pivot lugs', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'handle', dims: 'pivots on the base', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'draw link and hook', dims: 'pivots on the handle', qty: 1, status: 'design', tok: '--p5' },
      { n: 4, name: 'lid and keeper', dims: 'bar the hook captures', qty: 1, status: 'design', tok: '--p6' }
    ],
    view: { center: [26, 0, 24], span: 90, theta: -0.7, phi: 1.05 }
  });
})();
