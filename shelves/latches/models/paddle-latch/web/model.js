// L4-12 — Southco / RV baggage-door paddle. Coupon, not a teardown.
// Load +Y (door opening): staple inner faces bear on the bolt, shear both ways.
// Click: bolt snapping behind the keeper on slam (L5-11); clickAt = 0 on close.
// Rigid pivot; no flexure. Bought coil returns the bolt; length tracks stroke.
// Defaults: clr .20; 6 mm in the staple; overlapAt ≈ .48; clickAt 0.
// Choice: +Y wall omitted; pocket floor under the paddle with a drive-leg slot.
// Paddle sits pkH−padT down in that void at s=0 — not buried in a solid block.
// Drive is a rigid leg from the pivot into a slot in the bolt.
// Mould: paddle 2-plate, PL through its profile; escutcheon splits on Y=0
// (this section), pocket draws +Z, bolt bore axial. Side action N.
// Force unknown. Spring is a display envelope; none recorded on the shelf.
// 2026-09-24 fix: the leg swept through the bolt at full stroke (its back face cuts a chord
// left of a 4 mm slot) and pkH=12 put the pocket floor through the bore. Now the bolt slot
// is the leg's swept envelope (derived, web behind it), the bolt tracks the leg's front
// corner so drive contact is an invariant, H = pkH + the bore stack, swing 65°. The spring
// was also translated twice (springX held slide AND the piece rode `at`) and poked out
// through the +X wall from s≈0.3 — the probe is blind to a thin rod through a thin wall.
(function () {
  const A = Atlas, rad = Math.PI / 180;
  const P = { s: 0, clr: 0.20, W: 52, D: 16, wall: 2.4,
    pkX: 22, pkW: 26, pkD: 14, pkH: 8, padT: 3.2, padW: 12, padL: 22,
    px: 24, leg: 12, legT: 2.4, boltW: 6, boltH: 10, boltL: 38, eng0: 6,
    thMax: 65, keeperT: 3.2, keeperW: 14, springR: 1.6 };
  const xz = (pts, w, y0) => A.extrude(A.poly(pts), w).rotateX(Math.PI / 2).translate(0, y0 + w, 0);
  const about = (g, x, z, a) => g.translate(-x, 0, -z).rotateY(-a).translate(x, 0, z);
  const rot2 = ([x, z], cx, cz, a) => [cx + (x - cx) * Math.cos(a) - (z - cz) * Math.sin(a),
    cz + (x - cx) * Math.sin(a) + (z - cz) * Math.cos(a)];
  function derive(p) {
    const c = Math.max(0.05, p.clr), t = p.wall, thM = p.thMax * rad, th = thM * p.s, h = p.legT / 2;
    const bz = t + c, zt = bz + p.boltH, H = p.pkH + 2 * t + p.boltH + 2 * c + 0.8, pz = H - p.pkH;
    // the bolt follows the leg's front-bottom corner: slide = corner x − its x at rest
    const slideAt = a => p.leg * Math.sin(a) + h * (Math.cos(a) - 1);
    const slide = slideAt(th), maxSlide = slideAt(thM), eng = p.eng0 - slide, stuck = maxSlide <= p.eng0;
    let lo = 0, hi = thM;
    if (!stuck) for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (slideAt(m) < p.eng0) lo = m; else hi = m; }
    const clearA = stuck ? thM : hi, overlapAt = stuck ? 1 : clearA / thM;
    // leftmost point of the leg's back face inside the bolt band, in bolt coordinates, over the swing
    let sweep = p.px - h;
    for (let i = 1; i <= 65; i++) {
      const a = thM * i / 65, dz = Math.min(0, (zt - pz + h * Math.sin(a)) / Math.cos(a));
      sweep = Math.min(sweep, p.px - h * Math.cos(a) - dz * Math.sin(a) - slideAt(a));
    }
    const slotL = sweep - c, slotR = p.px + h + c, slot = p.legT + 2 * c + 1.2;
    const boltL = -p.eng0, boltR = boltL + p.boltL, springX = boltR + c;   // bolt-local; the piece rides `at` with the bolt
    return { c, th, H, pz, zt, slide, eng, bz, slot, slotL, slotR, overlapAt, clickAt: 0, stuck,
      falseClick: overlapAt <= 0, recess: p.pkH - p.padT,
      pin: rot2([p.px, pz - p.leg], p.px, pz, th),
      slotX0: p.px - slot / 2, slotX1: p.px + maxSlide + slot / 2,
      slotY: p.legT + c, bw: p.boltW + 2 * c, boltL, boltR,
      spring: p.W - t - springX - slide, springX, maxSlide, clearDeg: clearA / rad };
  }
  function pieces(p, d) {
    const t = p.wall, y0 = -p.D, yw = p.D, bz = d.bz, bh = p.boltH, pkz = d.pz, flz = pkz - t, H = d.H;
    const pk0 = p.pkX, pk1 = p.pkX + p.pkW, body = [];
    const C = (sx, sy, sz, x, y, z) => { if (sx > 0.05 && sy > 0.05 && sz > 0.05) body.push(A.cube(sx, sy, sz, x, y, z)); };
    C(p.W, yw, t, 0, y0, 0);
    C(p.W - 2 * t, t, H - 2 * t, t, y0, t);
    C(t, yw, H - 2 * t, p.W - t, y0, t);
    C(t, yw, H - t - (bz + bh), 0, y0, bz + bh);
    C(t, yw - d.bw, bh, 0, y0, bz);
    C(pk0, yw, t, 0, y0, H - t);
    C(p.W - pk1, yw, t, pk1, y0, H - t);
    C(pk1 - pk0, yw - p.pkD, t, pk0, y0, H - t);
    C(pk1 - pk0, yw - d.slotY, t, pk0, y0, flz);
    C(d.slotX0 - pk0, d.slotY, t, pk0, -d.slotY, flz);
    C(pk1 - d.slotX1, d.slotY, t, d.slotX1, -d.slotY, flz);
    C(p.W - 2 * t, t, bh, t, y0, bz);
    const R = g => about(g, p.px, d.pz, d.th);
    const pad = [R(A.cube(p.padL, p.padW, p.padT, p.px, -p.padW, d.pz)),
      R(A.cube(p.legT, p.legT, p.leg, p.px - p.legT / 2, -p.legT, d.pz - p.leg))];
    const bolt = [
      A.cube(d.slotL - d.boltL, p.boltW, bh, d.boltL, -p.boltW, bz),
      A.cube(d.boltR - d.slotR, p.boltW, bh, d.slotR, -p.boltW, bz),
      A.cube(d.slotR - d.slotL, p.boltW - d.slotY, bh, d.slotL, -p.boltW, bz)];
    const kX = -p.eng0 - p.keeperT, z0 = bz - t, z1 = bz + bh + t;
    const hy0 = -p.boltW - d.c, hy1 = d.c, hz0 = bz - d.c, hz1 = bz + bh + d.c;
    const keeper = [
      A.cube(p.keeperT, p.keeperW, hz0 - z0, kX, -p.keeperW / 2, z0),
      A.cube(p.keeperT, p.keeperW, z1 - hz1, kX, -p.keeperW / 2, hz1),
      A.cube(p.keeperT, hy0 - (-p.keeperW / 2), hz1 - hz0, kX, -p.keeperW / 2, hz0),
      A.cube(p.keeperT, p.keeperW / 2 - hy1, hz1 - hz0, kX, hy1, hz0)];
    const spring = [A.extrude(A.disc(p.springR), Math.max(0.5, d.spring))
      .rotateY(Math.PI / 2).translate(d.springX, -p.boltW / 2, bz + bh / 2)];
    return [
      { part: 1, tag: 'sectioned escutcheon housing / pocket and bolt bore', geos: body, at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'recessed paddle and drive leg', geos: pad, at: [0, 0, 0],
        explode: [[0, 0, H], [0, -(p.D + 8), 0]], jump: true },
      { part: 3, tag: 'slam bolt', geos: bolt, at: [d.slide, 0, 0], stage: 1,
        explode: [[-(p.boltL + p.eng0 + 12), 0, 0]], jump: true },
      { part: 4, tag: 'keeper staple', geos: keeper, at: [0, 0, 0], stage: 2, explode: [-(p.keeperT + 16), 0, 0] },
      { part: 5, tag: 'return spring envelope', geos: spring, at: [d.slide, 0, 0],
        explode: [0, p.D + 6, 0], stage: 1 }];
  }
  function elevation(svg, p, d) {
    const k = 3.2, X = x => 78 + x * k, Z = z => 188 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".4"/>`;
    const rect = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
    const Rr = q => rot2(q, p.px, d.pz, d.th);
    const pk0 = p.pkX, pk1 = p.pkX + p.pkW, H = d.H, state = p.s === 0 ? 'CLICK / HELD · paddle in the pocket'
      : d.eng > 0 ? 'withdrawing · ' + d.eng.toFixed(2) + ' mm still in the staple' : p.s === 1 ? 'RELEASED' : 'RELEASED · bolt clear';
    svg.setAttribute('viewBox', '0 0 360 210');
    svg.innerHTML = `${poly(rect(0, 0, p.W, p.wall), '--p3')}${poly(rect(0, H - p.wall, pk0, p.wall), '--p3')}
      ${poly(rect(pk1, H - p.wall, p.W - pk1, p.wall), '--p3')}${poly(rect(pk0, d.pz - p.wall, pk1 - pk0, p.wall), '--p3')}
      ${poly(rect(0, d.bz + p.boltH, p.wall, H - p.wall - d.bz - p.boltH), '--p3')}
      ${poly(rect(-p.eng0 - p.keeperT, d.bz - p.wall, p.keeperT, p.boltH + 2 * p.wall), '--p6')}
      ${poly(rect(-p.eng0 - p.keeperT + 0.8, d.bz - d.c, p.keeperT - 1.6, p.boltH + 2 * d.c), '--stage')}
      ${poly(rect(d.slotL + d.slide, d.bz, d.slotR - d.slotL, p.boltH), '--stage')}
      ${poly(rect(d.boltL + d.slide, d.bz, d.slotL - d.boltL, p.boltH), '--p5')}
      ${poly(rect(d.slotR + d.slide, d.bz, d.boltR - d.slotR, p.boltH), '--p5')}
      ${poly(rect(d.springX + d.slide, d.bz + p.boltH / 2 - p.springR, Math.max(0.5, d.spring), 2 * p.springR), '--p1')}
      ${poly(rect(p.px, d.pz, p.padL, p.padT).map(Rr), '--p4')}
      ${poly(rect(p.px - p.legT / 2, d.pz - p.leg, p.legT, p.leg).map(Rr), '--p4')}
      <path d="M${X(p.W + 6)} ${Z(H / 2)} h12 m-4,-3 l4,3 l-4,3" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ section · load +Y out of page · staple inner faces on the bolt · slot = leg sweep</text>
      <text x="8" y="202" font-size="9" fill="var(--ink)">${state} · recess ${d.recess.toFixed(1)} mm · spring ${d.spring.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Paddle latch', eyebrow: 'design-library / latches / paddle-latch',
    blurb: 'A paddle sitting down in a flush escutcheon pocket. Lift it and a rigid leg retracts a slam-bolt from a keeper staple.',
    meta: [['Row', 'L4-12'], ['Exemplar', 'Southco paddle / RV baggage door'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Door opening is +Y, out of the panel. The staple wraps the bolt so both opening and slamming shear on the bolt; the housing bore carries it into the escutcheon.',
      '<b>Stroke.</b> s=0 the paddle sits in the pocket, flush-mount deep. Pulling it rotates it about a real pivot at the pocket floor; a leg below the pivot drives the bolt +X out of the staple by its front corner, and the spring keeps the bolt on that corner. No flexure stand-in.',
      '<b>The slot.</b> A leg on a pivot above the bolt sweeps an arc, so the slot in the bolt is that swept envelope, computed over the whole swing, with a web behind it. A slot only the width of the leg is what the first version had, and the leg cut through the bolt at full lift.',
      '<b>Click.</b> The bolt snapping behind the staple on slam (s=0). Release is quiet. The coil only returns the bolt; force unmeasured.',
      '<b>Teaching pose.</b> The near wall of the escutcheon is cut away so the pocket, the leg and the bolt slot sit on the section face. The recess is the point of the row: a flush paddle that is not down in a pocket is a different latch. The escutcheon height is the pocket depth plus the bore stack, so a deeper pocket makes a taller escutcheon.',
      '<b>Mould / print.</b> Paddle 2-plate with ribs, parting through the side profile, land in one half. Escutcheon splits on Y=0; the pocket draws toward the face. Print the paddle on its face so the land is in the bed plane; FDM trunnions print fused, a mould wants a pin (L7-12). Body --p3 Overture red PETG; paddle --p4 Overture white PETG; bolt --p5 Overture green PETG; staple --p6 Overture black PETG; spring --p1 Anycubic grey PETG display envelope — buy a coil, none recorded.'
    ],
    public: {
      title: 'Paddle latch', eyebrow: 'Moraine Works / latches / paddle latch',
      blurb: 'A flush paddle in a recessed pocket. Lift it and a bolt behind the plate slides out of a staple.',
      meta: [['Mechanism', 'recessed paddle, slam-bolt'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> Holding a door whose latch must sit flush — baggage doors, hatches. The paddle lives down in a pocket in the escutcheon; that recess is why the latch exists.',
        '<b>How it releases.</b> Stroke lifts the paddle about a pivot at the pocket floor. A rigid leg below the pivot pushes the bolt out of the staple. A coil returns the bolt so slamming the door can snap it home.',
        '<b>The click.</b> The bolt hitting the staple on slam. Opening is quiet. This drawing does not assign a force.',
        '<b>What you are looking at.</b> The near wall of the escutcheon is cut away. You should see the paddle sitting down in the pocket, the leg behind it standing in a slot in the bolt, and the bolt in its bore. The slot is wider than the leg because a leg on a pivot sweeps an arc. Explode lifts the paddle out of the pocket and draws the bolt through the port.',
        '<b>Making it.</b> The paddle is a two-plate part. The pocket draws toward the face; the bolt bore is axial. A working coupon needs a bought return spring.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 held; 1 released', min: 0, max: 1, step: 0.01, note: 'Lifts the paddle out of the pocket and retracts the bolt from the staple.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', note: 'Pocket, bolt bore, leg slot and staple window.', affects: 'all' },
      { key: 'pkH', label: 'Pocket depth', min: 5, max: 12, step: 0.5, unit: ' mm', note: 'How far the paddle sits down from the flush face. The escutcheon grows with it. Below about 2 mm of recess the pocket will not read.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 360 210',
    readouts: (p, d) => [
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok'],
      ['Pocket recess', d.recess.toFixed(2) + ' mm below the flush face · escutcheon ' + d.H.toFixed(1) + ' mm tall', d.recess < 2 ? 'warn' : 'ok'],
      ['Staple engagement', d.eng.toFixed(2) + ' mm' + (d.eng <= 0 ? ' · clear' : ''), d.eng > 0 && d.eng < 2 ? 'warn' : 'ok'],
      ['Click vs overlap', 'close: slam at ' + d.clickAt.toFixed(2) + '; release clears at ' + (d.stuck ? 'NEVER' : d.overlapAt.toFixed(2)), d.falseClick || d.stuck ? 'warn' : 'ok'],
      ['Bolt vs staple', p.s === 0 ? 'CLICK — seated / slamming' : d.eng > 0 ? 'withdrawing' : 'RELEASED · staple empty', d.falseClick ? 'warn' : 'ok'],
      ['Swing', (d.th / rad).toFixed(1) + '° of ' + p.thMax + '° · clears at ' + d.clearDeg.toFixed(1) + '°', d.stuck ? 'warn' : 'ok'],
      ['Bolt slot', (d.slotR - d.slotL).toFixed(1) + ' mm — the leg\'s swept envelope', 'ok'],
      ['Spring', d.spring.toFixed(2) + ' mm long; rate unknown', d.spring < 1 ? 'warn' : 'ok'],
      ['Load / land', '+Y door opening · staple inner faces → bolt', 'ok']
    ],
    works: { touch: [['slam bolt', 'keeper staple'], ['recessed paddle', 'slam bolt']], moves: ['recessed paddle', 'slam bolt', 'return spring'], stays: ['sectioned escutcheon', 'keeper staple'] },
    parts: [
      { n: 1, name: 'Escutcheon — sectioned pocket and bolt bore', tok: '--p3' },
      { n: 2, name: 'Paddle', tok: '--p4' },
      { n: 3, name: 'Slam bolt', tok: '--p5' },
      { n: 4, name: 'Keeper staple', tok: '--p6' },
      { n: 5, name: 'Return spring', tok: '--p1' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [22, -3, 12], span: 72, theta: 0.95, phi: 1.15 }
  });
})();
