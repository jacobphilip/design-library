// M45 birdsmouth-rafter — INDEX A2-18. Seat + heel on a plate. No seed.
// Eave −x, ridge +x, Z up. Pitch rise:12 (default 6:12). Heel at plate OUTER
// face (x=0). Gravity −z onto the SEAT (plate top). Down-slope compression
// (ridge → eave) is delivered INTO the HEEL; the overhang bears +x on that
// outer face. A −x move of the rafter OPENS the heel — it is not a hook
// toward the eave. No uplift. ⅓-depth: bm = seat·sinθ ≤ d/3.
// Defaults: seat 12, bm 5.37 in d=20 (⅓=6.67); heel 6.00; clr 0.20.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    d: 20, rt: 12, rise: 6, seat: 12, plate_t: 20, plate_h: 20, plate_w: 40,
    oh: 18, run: 48, clr: 0.20, open: 0
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const rad = Math.atan2(P.rise, 12), s = Math.sin(rad), c = Math.cos(rad), t = P.rise / 12;
    const zSeat = P.plate_h + P.clr, xHeel = -P.clr, xSeat = P.seat;
    const xEave = -P.oh, xRidge = P.seat + P.run;
    const zBot = x => zSeat + (x - xSeat) * t, zTop = x => zBot(x) + P.d / Math.max(c, 0.05);
    const bm = P.seat * s, third = P.d / 3, rem = P.d - bm;
    const over = rem < 0.05 || zTop(xHeel) < zSeat + 0.05 || P.seat > P.plate_t + 1e-9 ||
      P.seat < 0.05 || P.oh < 0.05 || P.d < 0.05;
    return {
      rad, s, c, t, zSeat, xHeel, xSeat, xEave, xRidge,
      zBE: zBot(xEave), zTE: zTop(xEave), zBH: zBot(xHeel), zTH: zTop(xHeel),
      zBS: zBot(xSeat), zTS: zTop(xSeat), zBR: zBot(xRidge), zTR: zTop(xRidge),
      bm, third, rem, heel: P.seat * t,
      glue: P.seat * P.rt,
      thin: rem < 3 || P.plate_h < 3,
      over, thirdWarn: bm > third + 1e-9,
      assembles: '−z onto the plate; seat bears gravity; heel takes down-slope thrust'
    };
  }

  function rafterGeos(P, D) {
    const y0 = -P.rt / 2, y1 = P.rt / 2, g = [];
    const push = pts => { const e = xz(pts, y0, y1); if (e) g.push(e); };
    push([[D.xEave, D.zBE], [D.xHeel, D.zBH], [D.xHeel, D.zTH], [D.xEave, D.zTE]]);
    if (D.zTH - D.zSeat >= 0.05)
      push([[D.xHeel, D.zSeat], [D.xSeat, D.zSeat], [D.xSeat, D.zTS], [D.xHeel, D.zTH]]);
    push([[D.xSeat, D.zBS], [D.xRidge, D.zBR], [D.xRidge, D.zTR], [D.xSeat, D.zTS]]);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'rafter', geos: rafterGeos(P, D), at: [0, 0, P.open], stage: 1, explode: [0, 0, 36] },
      { part: 2, tag: 'plate', geos: [A.cube(P.plate_t, P.plate_w, P.plate_h, 0, -P.plate_w / 2, 0)], at: [0, 0, 0], stage: 2, explode: [0, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Pitch', P.rise + ':12', ''],
      ['Seat / plate', P.seat.toFixed(2) + ' / ' + P.plate_t.toFixed(2) + ' mm', P.seat > P.plate_t || D.over ? 'warn' : 'ok'],
      ['Heel (plumb)', mm(D.heel), D.over ? 'warn' : 'ok'],
      ['Heel loaded by', 'overhang +x into the outer face', D.over ? 'warn' : 'ok'],
      ['Birdsmouth depth', mm(D.bm), D.thirdWarn || D.over ? 'warn' : 'ok'],
      ['⅓ of rafter', mm(D.third), D.thirdWarn || D.over ? 'warn' : 'ok'],
      ['Remaining (perp)', mm(D.rem), D.thin || D.over ? 'warn' : 'ok'],
      ['Seat area', D.glue.toFixed(0) + ' mm² (the bearing)', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 180');
    const xMin = D.xEave - 6, xMax = Math.max(D.xRidge, P.plate_t) + 10;
    const zMin = Math.min(0, D.zBE) - 6, zMax = D.zTR + 10;
    const k = Math.min(270 / (xMax - xMin), 138 / (zMax - zMin));
    const X = x => 20 + (x - xMin) * k, Z = z => 160 - (z - zMin) * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(${tok})" opacity=".9" stroke="var(--ink)" stroke-width=".35"/>`;
    const seatX = X(P.seat / 2), seatZ = Z(P.plate_h + 2);
    const ax = D.xSeat + Math.min(24, P.run * 0.5);
    const az = D.zSeat + (ax - D.xSeat) * D.t + 5;
    const heelMidZ = P.plate_h - Math.max(D.heel, 2) / 2;
    svg.innerHTML = `<g>
      ${r(0, 0, P.plate_t, P.plate_h, '--p4')}
      ${poly([[D.xEave, D.zBE], [D.xHeel, D.zBH], [D.xHeel, D.zTH], [D.xEave, D.zTE]], '--p3')}
      ${poly([[D.xHeel, D.zSeat], [D.xSeat, D.zSeat], [D.xSeat, D.zTS], [D.xHeel, D.zTH]], '--p3')}
      ${poly([[D.xSeat, D.zBS], [D.xRidge, D.zBR], [D.xRidge, D.zTR], [D.xSeat, D.zTS]], '--p3')}
      <path d="M${seatX},${seatZ - 20} v20 m-3,-3 l3,3 l3,-3" fill="none" stroke="var(--ink)" stroke-width=".8"/>
      <text x="${seatX + 6}" y="${seatZ + 14}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">gravity</text>
      <path d="M${X(ax)},${Z(az)} L${X(D.xHeel + 2)},${Z(D.zSeat + 4)}" fill="none" stroke="var(--ink)" stroke-width=".8"/>
      <text x="${X(ax) - 4}" y="${Z(az) - 6}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">down-slope</text>
      <path d="M${X(D.xHeel - 14)},${Z(heelMidZ)} h14 m-3,-3 l3,3 l-3,3" fill="none" stroke="var(--ink)" stroke-width=".8"/>
      <text x="${X(D.xHeel - 56)}" y="${Z(heelMidZ) - 6}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">heel +x</text>
      <text x="16" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · eave −x · heel on OUTER face · ${P.rise}:12</text>
      <text x="10" y="174" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">seat ${P.seat.toFixed(1)} · bm ${D.bm.toFixed(2)} / ⅓ ${D.third.toFixed(2)} · heel ${D.heel.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / birdsmouth-rafter',
    title: 'Birdsmouth rafter',
    blurb: 'A rafter with a <b>birdsmouth</b> seated on a top plate. 6:12 default. The <b>seat cut</b> (level) takes gravity; down-slope compression is delivered into the <b>heel cut</b> (plumb, outer face) — the overhang bears +x into that face. Not uplift — there is no fastener. Rafter red, plate white.',
    meta: [['Catalogue', 'A2-18'], ['Coupon', 'rafter d 20 × 12 · plate 20 × 20 × 40'], ['Pitch', '6:12'], ['Seat', '12 mm · ⅓ rule'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Gravity (−z) onto the seat — the level cut on the plate top. The rafter is in compression down-slope (ridge toward eave); that thrust is delivered into the heel cut against the plate’s <b>outer</b> face. The overhang bears +x into that face — a −x move of the rafter opens the heel, it does not load it. Walls want to spread: the plate running outward is what bears on the heel. No uplift without a toenail or tie, and it is not a scarf.',
      '<b>How it goes together.</b> Drop the rafter −z onto the plate until the seat lands and the heel comes home on the outer face. Explode is that drop reversed; the plate stays. An inner-face heel would catch a slide toward the eave — that is a different cut, not this coupon.',
      '<b>Pine.</b> Circular saw + framing square. Seat and heel are one notch; the plumb cut is the wall, the level cut is the plate top. Grain along the rafter. The ⅓-depth rule: birdsmouth (perp to the rafter) stays ≤ one-third of d, or the remaining horn splits.',
      '<b>PETG.</b> 0.20 mm on the seat and the heel. Print the rafter on its side so the cuts are walls. Print the plate on its bottom. Remaining under 3 mm peels. A printed coupon does not carry a roof.',
      '<b>Colour.</b> Rafter <code>--p3</code> → Overture red PETG. Plate <code>--p4</code> → Overture white. Two colours so the seat is the seam.',
      '<b>Watch.</b> Full-width seat at 6:12 in this stock breaks ⅓ (that is the slider). Steeper pitch eats the rule faster. At <code>clr = 0</code> faces touch. No hurricane tie on this coupon.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / birdsmouth',
      title: 'Birdsmouth — rafter on a plate',
      blurb: 'The end of a rafter is notched to sit on the wall’s top plate: a flat seat takes the weight, and a square heel against the outside of the plate receives the thrust running down the rafter. The overhang bears into that outer face; sliding the rafter toward the eave leaves the plate. It will lift off — nothing here ties it down. Turn it, then explode: the rafter lifts straight up.',
      meta: [['Joint', 'Birdsmouth · seat cut and heel cut'], ['Takes', 'gravity on the seat; down-slope thrust into the outer heel'], ['Does not take', 'uplift — no fastener; an eave-ward slide of the rafter'], ['Coupon', '20 mm rafter · 6:12 · 12 mm seat · ⅓-depth rule']],
      how: [
        '<b>What it is for.</b> Land a rafter on a wall. The notch is the birdsmouth: seat on the plate takes the weight; the heel against the outside receives the thrust running down the rafter. A pair of rafters wants to kick the walls out — the plate running out is what bears on the heel. The rafter can still slide off toward the eave and can still lift off; nothing here ties it down.',
        '<b>Putting it together.</b> Lower the rafter onto the plate. The flat cut lands; the square cut comes home on the outer face. Explode on this page is that drop. The heel is loaded by the overhang pushing into the wall, not by shoving the rafter toward the eave.',
        '<b>Cutting and printing.</b> In pine, a circular saw and a square; do not cut more than a third of the rafter’s depth. Printed: rafter on its side, plate on its bottom. The page warns when the notch is deeper than one-third.',
        '<b>Colour.</b> Rafter one colour, plate the other — the seat is the seam between them.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'd', label: 'Rafter depth', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Perpendicular to the length. ⅓ of this is the birdsmouth limit.' },
      { key: 'rise', label: 'Pitch (n:12)', min: 4, max: 12, step: 1, unit: '', affects: 'all', note: 'Rise per 12 of run. 6 is 6:12. Steeper makes a deeper birdsmouth for the same seat.' },
      { key: 'seat', label: 'Seat cut', min: 8, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'Level cut along the plate top, from the outer face. Greedy seats break the ⅓ rule.' },
      { key: 'plate_t', label: 'Plate thickness', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'X of the plate (into the building). Seat cannot exceed this.' },
      { key: 'plate_h', label: 'Plate height', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Z of the plate. The seat sits on top of this.' },
      { key: 'oh', label: 'Overhang', min: 10, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Horizontal eave, past the outer face. The rafter continues downhill.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the seat (Z) and the heel (X). At 0 the faces touch. Gravity closes this in use.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the rafter on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Rafter and plate',
    parts: [
      { n: 1, name: 'rafter', dims: 'birdsmouth · seat + heel · 6:12', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'plate', dims: 'top plate · receives the seat', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [P.seat, 0, (P.plate_h + D.zTR) / 2], span: D.xRidge - D.xEave + 36, theta: -1.25, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
