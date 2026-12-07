// L6-11 — Belleville washer stack; disc spring, unmeasured coupon.
// Load −Z on the load plate; each cone carries it into the next land and into the seat.
// ⛔ Do not mould the washer — buy it; this page is the seat. Force unknown.
// Click: none by design (snap variants exist; this stack is a spring). clickAt null.
// Stroke reaches flat at s=1; fixed axial thickness is a display approximation, not elasticity.
// Defaults: clr .20; cone h 4.0 mm; 4 washers. Series travel × n, parallel force × n.
// A choice control switches the arrangement; a readout names what each buys.
// Choice: zero bearing gaps; clr is radial guide/plate fit only. Pin carries no axial load.
// Teaching pose: +Y half; closed radial-sector lofts preserve the bore and disc thickness.
// Seat and plate: two-plate mould, parting at the section, no side action; buy the discs.
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { s: 0, clr: 0.20, arr: 0, h: 4, t: 2.2, ri: 7, ro: 18, floor: 2.4, plate: 2.4, wall: 2.4, cup: 28, exZ: 36, exY: 36 };
  const halfD = r => A.poly(Array.from({ length: 17 }, (_, i) => [r * Math.cos(i * PI / 16), r * Math.sin(i * PI / 16)]));
  function washer(p, zIn, zOut) {
    const n = 16, geos = [], a = PI / (2 * n);
    // Loft radially between rectangular rim faces, then turn the radial axis into XY.
    const rim = (r, z) => [[-z, -r * Math.sin(a)], [-z, r * Math.sin(a)],
      [-z - p.t, r * Math.sin(a)], [-z - p.t, -r * Math.sin(a)]];
    for (let i = 0; i < n; i++) {
      geos.push(A.loft(rim(p.ri, zIn), p.ri * Math.cos(a),
        rim(p.ro, zOut), p.ro * Math.cos(a), true, true)
        .rotateY(PI / 2).rotateZ((2 * i + 1) * a));
    }
    return geos;
  }
  function place(p, h, z0) {
    const n = 4, nest = p.t, w = [];
    let z = z0;
    if (p.arr === 1) {
      for (let i = 0; i < n; i++) w.push({ zIn: z + i * nest, zOut: z + i * nest + h });
    } else if (p.arr === 2) {
      for (let i = 0; i < 2; i++) w.push({ zIn: z + i * nest, zOut: z + i * nest + h });
      z += 2 * nest + h;
      for (let i = 0; i < 2; i++) w.push({ zOut: z + i * nest, zIn: z + i * nest + h });
    } else {
      for (let i = 0; i < n; i++) {
        if (i % 2 === 0) w.push({ zIn: z, zOut: z + h });
        else w.push({ zOut: z, zIn: z + h });
        z += h + p.t;
      }
    }
    const top = Math.max(...w.map(q => Math.max(q.zIn, q.zOut) + p.t));
    const mult = p.arr === 1 ? 1 : p.arr === 2 ? 2 : 4;
    return { w, top, nest, travel: (p.h - h) * mult, forceN: p.arr === 1 ? 4 : p.arr === 2 ? 2 : 1 };
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), hNow = p.h * (1 - p.s), zLand = p.floor;
    const pl = place(p, hNow, zLand);
    const rWall = p.ro + c + 0.6, rOut = rWall + p.wall;
    return { c, hNow, zLand, rWall, rOut, clickAt: null, overlapAt: null, falseClick: false,
      shallow: p.h < 1.2, plateZ: pl.top, seatH: p.cup, ...pl };
  }
  function pieces(p, d) {
    const floor = A.extrude(A.arcSector(d.rOut, p.ri, 0, PI), p.floor, 0);
    const wall = A.extrude(A.arcSector(d.rOut, d.rWall, 0, PI), p.cup, p.floor);
    const pin = A.extrude(halfD(p.ri - d.c), p.cup + p.floor + p.plate, 0);
    const plate = A.extrude(A.arcSector(d.rWall - d.c, p.ri, 0, PI), p.plate, d.plateZ);
    const path = [[0, 0, p.exZ], [0, p.exY, 0]];
    const out = [
      { part: 1, tag: 'sectioned seat / housing cup', geos: [floor, wall], at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'load plate', geos: [plate], at: [0, 0, 0], explode: path },
      { part: 3, tag: 'guide pin', geos: [pin], at: [0, 0, 0], explode: [0, 0, -p.exZ] }
    ];
    d.w.forEach((q, i) => out.push({ part: 4, tag: 'disc ' + (i + 1) + ' / cone',
      geos: washer(p, q.zIn, q.zOut), at: [0, 0, 0], explode: path }));
    return out;
  }
  function elevation(svg, p, d) {
    const k = 3.6, X = x => 160 + x * k, Z = z => 250 - z * k;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, z]) => X(x).toFixed(1) + ',' + Z(z).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    let bits = '';
    for (const sg of [-1, 1]) {
      bits += poly([[sg * p.ri, 0], [sg * d.rOut, 0], [sg * d.rOut, p.floor + p.cup],
        [sg * d.rWall, p.floor + p.cup], [sg * d.rWall, p.floor], [sg * p.ri, p.floor]], '--p3');
      bits += poly([[sg * p.ri, d.plateZ], [sg * (d.rWall - d.c), d.plateZ],
        [sg * (d.rWall - d.c), d.plateZ + p.plate], [sg * p.ri, d.plateZ + p.plate]], '--p4');
    }
    bits += poly([[-p.ri + d.c, 0], [p.ri - d.c, 0],
      [p.ri - d.c, p.floor + p.cup + p.plate], [-p.ri + d.c, p.floor + p.cup + p.plate]], '--p6');
    for (const q of d.w) for (const sg of [-1, 1])
      bits += poly([[sg * p.ri, q.zIn], [sg * p.ro, q.zOut],
        [sg * p.ro, q.zOut + p.t], [sg * p.ri, q.zIn + p.t]], '--p1');
    const buy = p.arr === 1 ? 'PARALLEL · travel × 1, force × 4' : p.arr === 2 ? '2×2 · travel × 2, force × 2' : 'SERIES · travel × 4, force × 1';
    svg.setAttribute('viewBox', '0 0 340 270');
    svg.innerHTML = bits + `<path d="M${X((p.ri + p.ro) / 2)} ${Z(d.plateZ + p.plate + 6)} v10 m-3,-4 l3,4 l3,-4" fill="none" stroke="var(--ink)"/>
      <text x="8" y="14" font-size="9" fill="var(--ink)">XZ · +Y half · load −Z · ${buy}</text>
      <text x="8" y="262" font-size="9" fill="var(--ink)">cone ${d.hNow.toFixed(2)} mm · stack travel ${d.travel.toFixed(2)} mm · force unmeasured</text>`;
  }
  Atlas.run({
    title: 'Belleville stack', eyebrow: 'design-library / latches / belleville-stack',
    blurb: 'Coned washers stacked in series and in parallel. Series multiplies travel; parallel multiplies force. Stroke flattens the cones.',
    meta: [['Row', 'L6-11'], ['Exemplar', 'disc / Belleville stack'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Push −Z on the load plate. Each cone carries it into the next land (OD or ID) and into the seat floor. The guide pin only locates.',
      '<b>Stroke.</b> 0 is free cone height; 1 is flat, with each disc retaining its axial thickness. Drawn states, not an elastic solution. Force unknown — do not read a rate off this page.',
      '<b>Arrangement.</b> Series (alternating cones) multiplies travel. Parallel (nested the same way) multiplies force. 2×2 is two parallel pairs in series, and buys some of both.',
      '<b>Click.</b> None by design. Snap-through variants of a single dish live on L6-07; this stack is a return spring.',
      '<b>Mould.</b> ⛔ Do not mould the washer. Buy the discs; mould the seat and plate open-shut with the parting line at the section plane. Side action N.',
      '<b>Colour / print.</b> Seat --p3 Overture red PETG; load plate --p4 Overture white PETG; pin --p6 Overture black PETG; discs --p1 Anycubic grey PETG. Print the seat on its cut face. Buy the metal washers; a printed cone is geometry only.'
    ],
    public: {
      title: 'Belleville stack', eyebrow: 'Moraine Works / latches / Belleville stack',
      blurb: 'Coned washers stacked in series and in parallel. Series multiplies travel; parallel multiplies force.',
      meta: [['Spring', 'disc / Belleville'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A short, stiff return spring that fits under a plate. Four washers, rearranged, change what the stack buys.',
        '<b>Stroke.</b> The cones flatten. Series stacks travel farther; parallel stacks take more load for the same travel. Force is unmeasured here.',
        '<b>What you are looking at.</b> The near half of the seat is cut away so the cone profile of each washer is the cut face. A pin through the holes locates the stack.',
        '<b>Making it.</b> Buy the washers. The seat is a cup with a bore; do not mould the disc. A printed cone is a shape coupon, not a spring.'
      ]
    },
    params: P,
    controls: [
      { key: 's', label: 'Stroke — 0 free cone; 1 flattened', min: 0, max: 1, step: 0.01, note: 'Flattens every cone. Series moves the plate farther than parallel.', affects: 'all' },
      { type: 'choice', key: 'stack', label: 'Stack arrangement',
        options: [
          { label: 'Series — travel × n', set: { arr: 0 } },
          { label: 'Parallel — force × n', set: { arr: 1 } },
          { label: '2×2 series-parallel', set: { arr: 2 } }
        ],
        custom: 'custom', note: 'Series multiplies travel; parallel multiplies force. Force unmeasured.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Radial fit at the guide pin and plate rim. Bearing faces stay in contact.', affects: 'all' },
      { key: 'h', label: 'Cone height', min: 1.2, max: 6, step: 0.1, unit: ' mm', note: 'Free height of one washer above its thickness. Too small and the cone will not read.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 270',
    readouts: (p, d) => [
      ['Arrangement', p.arr === 1 ? 'PARALLEL — travel × 1, force × 4' : p.arr === 2 ? '2×2 — travel × 2, force × 2' : 'SERIES — travel × 4, force × 1', 'ok'],
      ['What it buys', p.arr === 1 ? 'force × 4, same travel as one disc' : p.arr === 2 ? 'travel × 2 and force × 2' : 'travel × 4, same force as one disc', 'ok'],
      ['Stack travel', d.travel.toFixed(2) + ' mm of plate motion', 'ok'],
      ['Cone now', d.hNow.toFixed(2) + ' mm (free ' + p.h.toFixed(1) + ' mm)', d.shallow ? 'warn' : 'ok'],
      ['Force', 'unmeasured · parallel multiplies it, series does not', 'ok'],
      ['Click vs overlap', 'no click — by design; clickAt null, overlapAt null', 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm radial; bearing gaps 0', 'ok']
    ],
    works: { touch: [['disc 1', 'seat'], ['disc 1', 'disc 2'], ['disc 2', 'disc 3'], ['disc 3', 'disc 4'], ['disc 4', 'load']],
      moves: ['load plate', 'disc 1', 'disc 2', 'disc 3', 'disc 4'], stays: ['sectioned seat', 'guide pin'] },
    parts: [
      { n: 1, name: 'Seat cup — sectioned housing', tok: '--p3', qty: 1 },
      { n: 2, name: 'Load plate', tok: '--p4', qty: 1 },
      { n: 3, name: 'Guide pin', tok: '--p6', qty: 1 },
      { n: 4, name: 'Belleville discs — bought', tok: '--p1', qty: 4 }
    ].map(x => ({ status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [0, 6, 14], span: 56, theta: -0.95, phi: 1.1 }
  });
})();
