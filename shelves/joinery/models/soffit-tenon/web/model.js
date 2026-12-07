// A6-16 · Soffit tenon · ✅ Timber Framers Guild glossary, as INDEX A6-16 records it; extends A2-07.
// Horizontal stub tenon: the bottom cheek is the joist underside, so there is no lower shoulder.
// Coupon of a 2×4 (thickness:depth 1:2.33) into a deeper girder; stock 20 mm is the thickness.
// The girder drops below that soffit and the drop is the mortise floor — a coplanar girder soffit
// would leave no wood under the tenon, and the shear path named in the row would have nothing to bear on.
// LOAD −z on the joist. Stopping face: the mortise floor, up against the tenon soffit. Side cheeks only locate.
// Housing defaults to 0, so only the tenon soffit bears; raise it and the full soffit bears on the housing floor.
// Centred is the contrast the row asks for, not the joint: its lower shoulder bears only when housed.
// Peg driven from above retains along x and is not the shear path. Blind mortise. Every face 0.20 mm apart.
// Explode is the raising reversed: peg +z stage 0, joist −x stage 1, girder stays. Sliders rebuild; Withdraw peg is view-only.
(function () {
  const A = Atlas;
  const P = {stock:20, soffit:1, ten_h:.4, house:0, joist_h:2.33, joist_l:3, under:.4,
    girder_t:1.8, girder_h:3.15, girder_l:3.6, ten_w:.45, ten_l:.7, peg:.16, peg_proud:.35, clr:.2, open:0};
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  function derive(P) {
    const s = P.stock, c = P.clr, soffit = P.soffit > 0;
    const Gw = P.girder_t * s, Gy = P.girder_l * s / 2, Hg = P.girder_h * s, jw = s, Hj = P.joist_h * s, Jl = P.joist_l * s;
    const jb = P.under * s, jt = jb + Hj, tw = P.ten_w * s, th = P.ten_h * Hj, tl = P.ten_l * s, h = P.house * s;
    const tz0 = soffit ? jb : jb + (Hj - th) / 2, tz1 = tz0 + th, shX = h > 0 ? h : -c, tx0 = shX, tx1 = shX + tl;
    const mx0 = h > 0 ? h + c : 0, mx1 = tx1 + c, mz0 = tz0 - c, mz1 = tz1 + c, hz0 = jb - c, hz1 = jt + c, hy = jw / 2 + c;
    const p = P.peg * s, r = p / 2 + c, proud = P.peg_proud * s, px = (mx0 + tx1) / 2;
    return {s, c, soffit, Gw, Gy, Hg, jw, Hj, Jl, jb, jt, tw, th, tl, h, tz0, tz1, shX, tx0, tx1, mx0, mx1, mz0, mz1, hz0, hz1, hy, p, r, proud, px,
      above: Hg - mz1, below: mz0, back: Gw - mx1, low: tz0 - jb, up: jt - tz1, pegWall: (tw - 2 * r) / 2, housed: h > 0};
  }
  function pieces(P, D) {
    const {c, s, Gw, Gy, Hg, Jl, jw, jb, jt, tw, tz0, tz1, shX, tx0, tx1, mx0, mx1, mz0, mz1, hz0, hz1, hy, h, p, r, proud, px} = D;
    const out = [], stay = [0, 0, 0], jEx = [-(tx1 + s), 0, 0], pEx = [0, 0, Hg];
    const pc = (part, tag, geos, stage, explode, at) => out.push({part, tag, geos, at: at || [0, 0, 0], stage, explode});
    if (h > 0) {
      pc(1, 'girder housing floor', [box(0, mx0, -Gy, Gy, 0, hz0)], 0, stay);
      pc(1, 'girder housing roof', [box(0, mx0, -Gy, Gy, hz1, Hg)], 0, stay);
      pc(1, 'girder housing near', [box(0, mx0, -Gy, -hy, hz0, hz1)], 0, stay);
      pc(1, 'girder housing far', [box(0, mx0, hy, Gy, hz0, hz1)], 0, stay);
    }
    pc(1, 'girder mortise floor', [box(mx0, mx1, -Gy, Gy, 0, mz0)], 0, stay);
    pc(1, 'girder over left', [box(mx0, px - r, -Gy, Gy, mz1, Hg)], 0, stay);
    pc(1, 'girder over right', [box(px + r, mx1, -Gy, Gy, mz1, Hg)], 0, stay);
    pc(1, 'girder over near', [box(px - r, px + r, -Gy, -r, mz1, Hg)], 0, stay);
    pc(1, 'girder over far', [box(px - r, px + r, r, Gy, mz1, Hg)], 0, stay);
    pc(1, 'girder mortise near', [box(mx0, mx1, -Gy, -tw / 2 - c, mz0, mz1)], 0, stay);
    pc(1, 'girder mortise far', [box(mx0, mx1, tw / 2 + c, Gy, mz0, mz1)], 0, stay);
    pc(1, 'girder back', [box(mx1, Gw, -Gy, Gy, 0, Hg)], 0, stay);
    pc(2, 'joist', [box(-Jl, shX, -jw / 2, jw / 2, jb, jt)], 1, jEx);
    pc(2, 'tenon root', [box(tx0, px - r, -tw / 2, tw / 2, tz0, tz1)], 1, jEx);
    pc(2, 'tenon end', [box(px + r, tx1, -tw / 2, tw / 2, tz0, tz1)], 1, jEx);
    pc(2, 'tenon near', [box(px - r, px + r, -tw / 2, -r, tz0, tz1)], 1, jEx);
    pc(2, 'tenon far', [box(px - r, px + r, r, tw / 2, tz0, tz1)], 1, jEx);
    pc(3, 'peg', [box(px - p / 2, px + p / 2, -p / 2, p / 2, tz0, Hg + proud)], 0, pEx, [0, 0, P.open]);
    return out;
  }
  function elevation(svg, P, D) {
    const {Gw, Hg, Jl, jb, jt, tz0, tz1, shX, tx0, tx1, mx0, px, r, p, mz0, mz1, h, hz0, hz1, proud, soffit} = D, o = [];
    const rc = (x, X, z, Z, tok) => o.push('<polygon points="' + x + ',' + (-Z) + ' ' + X + ',' + (-Z) + ' ' + X + ',' + (-z) + ' ' + x + ',' + (-z) + '" fill="var(' + tok + ')" stroke="var(--ink)" stroke-width=".15"/>');
    const ln = (x, X, z) => o.push('<line x1="' + x.toFixed(2) + '" y1="' + (-z).toFixed(2) + '" x2="' + X.toFixed(2) + '" y2="' + (-z).toFixed(2) + '" stroke="var(--ink)" stroke-width=".55"/>');
    if (h > 0) { rc(0, mx0, 0, hz0, '--p3'); rc(0, mx0, hz1, Hg, '--p3'); ln(0, mx0, hz0); }
    rc(mx0, D.mx1, 0, mz0, '--p3'); rc(mx0, px - r, mz1, Hg, '--p3'); rc(px + r, D.mx1, mz1, Hg, '--p3'); rc(D.mx1, Gw, 0, Hg, '--p3');
    rc(-Jl, shX, jb, jt, '--p4'); rc(tx0, px - r, tz0, tz1, '--p4'); rc(px + r, tx1, tz0, tz1, '--p4');
    rc(px - p / 2, px + p / 2, tz0, Hg + proud, '--p5');
    ln(mx0, tx1, mz0);
    const ax = -Jl * 0.55, tip = jt + 3, tail = jt + 12;
    o.push('<path d="M' + ax.toFixed(1) + ',' + (-tail).toFixed(1) + ' V' + (-tip).toFixed(1) + ' m-1.5,-2.2 l1.5,2.6 1.5,-2.6" fill="none" stroke="var(--ink)" stroke-width=".4"/>');
    o.push('<text x="' + (-Jl).toFixed(1) + '" y="8" font-size="3">' + (soffit
      ? 'Load ↓ on the joist. Heavy line: mortise floor, the face that stops it. No lower shoulder.'
      : 'Centred contrast. Load ↓ still stops on the floor. Lower shoulder bears only if housed.') + '</text>');
    const top = Math.max(Hg + proud, tail) + 6;
    svg.setAttribute('viewBox', (-Jl - 4).toFixed(1) + ' ' + (-top).toFixed(1) + ' ' + (Jl + Gw + 12).toFixed(1) + ' ' + (top + 16).toFixed(1));
    svg.innerHTML = o.join('');
  }
  Atlas.run({
    title: 'Soffit tenon',
    eyebrow: 'design-library / joinery / soffit-tenon',
    blurb: 'A joist or purlin end whose tenon is cut flush with the underside, so the soffit runs straight into the girder and there is no lower shoulder to bear.',
    meta: [['Index', 'A6-16'], ['Name', '✅ soffit tenon — Timber Framers Guild glossary'], ['Extends', 'A2-07; the tenon sits low, which is the whole difference'], ['Timber', '2×4 coupon; a floor joist is often a 2×8 or 2×10, same cut']],
    how: [
      'For a joist or a purlin that must keep a flush underside where it enters a girder or a principal. Gravity on the beam (−z) is stopped by the mortise floor pressing up on the tenon soffit. The side cheeks only stop the beam shifting sideways. It does not take tension along the beam — the peg does that, and only as a retainer.',
      'There is no lower shoulder. Wood beside the tenon ends at the girder face and carries nothing, unless the end is housed: then the whole soffit, tenon and the wood beside it, bears on the housing floor. Do not draw a bearing ledge the cut does not have.',
      'Together: the girder is already up; the joist slides in along its axis, tenon into the blind mortise; the peg is driven down through the girder into the tenon and stops short of the soffit, so the underside stays whole. Explode runs the raising backwards — peg up, then the joist back out. The girder stays.',
      'The centred tenon is the contrast, not a second joint. It leaves a lower shoulder, and that shoulder bears only when the end is housed. Unhoused, the mortise floor under the tenon is still the only stop. What changes is the wood left above the mortise, which the readout gives.',
      'Lay the tenon out from the soffit, not from mid-depth. The coupon is a 2×4 proportion (thickness to depth 1:2.33) into a deeper girder; a 2×8 or 2×10 floor joist is the same cut with more depth. GAP: framing chisels are not recorded. The printed coupon is the point.',
      'Girder --p3 Overture red PETG; joist --p4 Overture white PETG; peg --p5 Anycubic translucent purple PETG. Print the girder with the mortise opening upward, the joist on a side face, the peg lengthwise. The floor under the mortise is the bearing, and it is the thin part.'
    ],
    public: {
      title: 'Soffit tenon',
      eyebrow: 'Moraine Works / joinery / Soffit tenon',
      blurb: 'A beam end whose tenon is flush with the underside, so a ceiling can run straight to the girder. There is no lower shoulder.',
      meta: [['Name', 'Soffit tenon — Timber Framers Guild glossary'], ['Extends', 'The ordinary mortise and tenon; what changes is how low the tenon sits'], ['Use', 'Joists and purlins that need a flush underside']],
      how: [
        'A soffit tenon is a horizontal tenon cut so its bottom cheek is the beam underside. It joins a joist or a purlin to a girder where the underside must stay flush. Because the tenon is the bottom of the beam, there is no lower shoulder.',
        'The weight of the beam is stopped by the floor of the mortise, bearing up on that bottom cheek. The cheeks at the sides only keep the beam from shifting sideways. A peg driven down through the girder keeps the tenon from pulling out. The peg does not carry the weight, and it does not break the underside.',
        'Housed, the whole end of the beam enters a shallow recess and the full underside bears on the housing floor. Unhoused, only the tenon bears, and the wood beside it stops at the girder face.',
        'The other setting raises the same tenon to mid-depth. That leaves a lower shoulder, and the shoulder carries nothing unless the end is housed. The soffit tenon is the joint. The centred one shows what the low position changes, including how much of the girder remains above the mortise.',
        'The girder is drawn deeper than the beam, so a floor of wood remains under the tenon. That floor is the face that stops the load. Proportions are a 2×4; a deeper floor joist is the same cut. The page shows geometry and fit, not a capacity.',
        'The slider reverses the raising: the peg lifts out, then the beam slides back along the way it was inserted. The girder stays. Print the girder with the mortise opening up, the beam on a side, the peg along its length.'
      ]
    },
    params: P,
    controls: [
      {type: 'choice', key: 'form', label: 'Tenon', options: [
        {label: 'Soffit — bottom cheek flush', set: {soffit: 1}},
        {label: 'Centred — the contrast', set: {soffit: 0}}],
        note: 'Soffit is the joint. Centred raises the same tenon so a lower shoulder appears.', affects: 'all'},
      {key: 'stock', label: 'Joist thickness', min: 15, max: 40, step: 1, unit: ' mm', note: 'Scales every timber. 20 mm stands for the thickness of a 2×4.', affects: 'all'},
      {key: 'ten_h', label: 'Tenon height / depth', min: .3, max: .6, step: .05, note: 'Share of the joist depth cut as tenon. Taller leaves less girder above the mortise.', affects: 'all'},
      {key: 'house', label: 'Housing / thickness', min: 0, max: .35, step: .05, note: '0: only the tenon soffit bears. Raised: the end is housed and the full soffit bears.', affects: 'all'},
      {key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Gap on every mating face and in the peg bore.', affects: 'all'},
      {key: 'open', label: 'Withdraw peg', min: 0, max: 8, step: .5, unit: ' mm', note: 'View only. The joist stays seated.', affects: 'all'}
    ],
    derive: derive, pieces: pieces, elevation: elevation, elevationBox: '-70 -90 170 110',
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Wood above the mortise', D.above.toFixed(1) + ' mm', D.above < 3 ? 'warn' : 'ok'],
      ['Floor under the tenon', D.below.toFixed(1) + ' mm', D.below < 2 ? 'warn' : 'ok'],
      ['Lower shoulder', D.soffit ? 'none — bottom cheek is the soffit' : D.low.toFixed(1) + ' mm; bears only if housed', 'ok'],
      ['Upper shoulder', D.up.toFixed(1) + ' mm', D.up < 2 ? 'warn' : 'ok'],
      ['Back wall past the tenon', D.back.toFixed(1) + ' mm', D.back < 2 ? 'warn' : 'ok'],
      ['Tenon beside the peg', D.pegWall.toFixed(1) + ' mm', D.pegWall < 2 ? 'warn' : 'ok'],
      ['What bears', D.housed ? 'full soffit on the housing floor' : 'tenon soffit on the mortise floor'],
      ['Assembly order', 'joist slides in +x, then peg down']
    ],
    works: {stroke: 'explode', touch: [['tenon root', 'girder mortise floor'], ['tenon end', 'girder mortise floor'], ['peg', 'tenon near'], ['peg', 'girder over near']],
      moves: ['joist', 'tenon root', 'peg'], stays: ['girder back', 'girder mortise floor']},
    parts: [
      {n: 1, name: 'girder', tok: '--p3', qty: 1, status: 'design'},
      {n: 2, name: 'joist', tok: '--p4', qty: 1, status: 'design'},
      {n: 3, name: 'peg', tok: '--p5', qty: 1, status: 'design'}
    ],
    view: (P, D) => ({center: [(D.Gw - D.Jl) / 2, 0, D.Hg * 0.42], span: 0.7 * Math.hypot(D.Jl + D.Gw, 2 * D.Gy, D.Hg + D.proud), theta: -2.3, phi: 1.2})
  });
})();
