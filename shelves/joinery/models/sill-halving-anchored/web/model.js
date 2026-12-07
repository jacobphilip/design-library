// A10-01 · Sill halved at the corner, anchored. ✅ NLMA, House Framing Details, 7th ed. 1929, plate X detail A.
// Two sills on a masonry corner, each halved so the lap finishes flush. Choice: solid 4×6, or two 2×6 planks spiked, ends staggered.
// 1929 dressed sizes, typical, at 4 mm/in. Laid flat: 4×6 is 3⅝ deep × 5⅝ wide; a 2×6 plank is 1⅝ × 5⅝. Bolt is a ½ in square stand-in.
// LOAD −z beds both sills on the wall. Uplift +z is stopped by the nut, the bolt, and the foot plate's TOP face bearing on the masonry.
// Lap shoulders stop the sills pulling apart along their lengths. Solid: the lap gap is taken from the upper half so both bed and the tops stay level.
// Built-up: the plank joint is the lap. Every bearing face 0.20 mm. Spikes (built-up only) are ¼ in square, heavier than wire, through real holes.
// Washer drawn ¼ in thick so it reads. Explode is the raising reversed: nut and washer +z, top sill +z, bottom sill +z; bolt and wall stay.
// Choice, length and clearance rebuild. Defaults: bed and lap 0.20; solid upper half 7.05 on a 7.25 lower half.
(function () {
  const A = Atlas, P = { sc: 4, built: 0, len: 16, w6: 5.625, h4: 3.625, h2: 1.625, over: 1.5, wallH: 8, bury: 2.5,
    bolt: .5, foot: 2, footT: .25, wash: 2, washT: .25, nut: 1.75, nutT: .5, proud: .5, spike: .25, clr: .2 };
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  const uniq = a => a.sort((p, q) => p - q).filter((v, i, arr) => !i || v - arr[i - 1] > 1e-6);
  function bored(x, X, y, Y, z, Z, hs) {
    const xs = uniq([x, X, ...hs.flatMap(h => [h[0] - h[2], h[0] + h[2]])]).filter(v => v >= x - 1e-6 && v <= X + 1e-6);
    const ys = uniq([y, Y, ...hs.flatMap(h => [h[1] - h[2], h[1] + h[2]])]).filter(v => v >= y - 1e-6 && v <= Y + 1e-6), g = [];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const a = xs[i], b = xs[i + 1], c = ys[j], d = ys[j + 1], mx = (a + b) / 2, my = (c + d) / 2;
      if (b - a < .05 || d - c < .05) continue;
      if (hs.some(h => Math.abs(mx - h[0]) < h[2] - 1e-6 && Math.abs(my - h[1]) < h[2] - 1e-6)) continue;
      g.push(box(a, b, c, d, z, Z));
    }
    return g;
  }
  function derive(P) {
    const k = P.sc, c = P.clr, W = P.w6 * k, t = P.h2 * k, H = P.h4 * k, L = P.len * k, built = P.built ? 1 : 0, ox = P.over * k, wh = P.wallH * k;
    const zL0 = c, zL1 = built ? c + t : c + H / 2, zU0 = zL1 + c, top = built ? zU0 + t : c + H, zU1 = top, xS = W + c, yS = W + c, run = L - xS;
    const b = P.bolt * k, r = b / 2 + c, cx = W / 2, cy = W / 2, F = P.foot * k, ft = P.footT * k, plateZ1 = -P.bury * k, plateZ0 = plateZ1 - ft;
    const ws = P.wash * k, wt = P.washT * k, ns = P.nut * k, nt = P.nutT * k, wz0 = top + c, wz1 = wz0 + wt, nz0 = wz1 + c, nz1 = nz0 + nt;
    const boltTop = nz1 + c + P.proud * k, sp = P.spike * k, spr = sp / 2 + c, half = built ? t : H / 2 - c;
    const spikes = [], spikesU = [];
    if (built && run > 12) { spikes.push([xS + run * .38, cy], [xS + run * .74, cy]); spikesU.push([cx, yS + run * .38], [cx, yS + run * .74]); }
    const travel2 = boltTop - zL1 + 10, travel1 = travel2 + (top - c) + 12, travel0 = travel1 + 16;
    return { k, c, W, t, H, L, built, ox, wh, zL0, zL1, zU0, zU1, top, xS, yS, run, half, b, r, cx, cy, F, ft, plateZ0, plateZ1, boltTop,
      ws, wt, wz0, wz1, ns, nt, nz0, nz1, sp, spr, spikes, spikesU, travel0, travel1, travel2, nutWall: (ns - 2 * r) / 2,
      x0: -ox, y0: -ox, y1: W + ox, xWall: W + ox, xp0: cx - F / 2 - c, xp1: cx + F / 2 + c, yp0: cy - F / 2 - c, yp1: cy + F / 2 + c,
      xs0: cx - r, xs1: cx + r, ys0: cy - r, ys1: cy + r, zp0: plateZ0 - c, zp1: plateZ1 + c };
  }
  function pieces(P, D) {
    const { c, W, L, zL0, zL1, zU0, zU1, top, xS, yS, cx, cy, r, b, F, plateZ0, plateZ1, boltTop, ws, wz0, wz1, ns, nz0, nz1, sp, spr, spikes, spikesU, built,
      x0, y0, y1, xWall, wh, xp0, xp1, yp0, yp1, xs0, xs1, ys0, ys1, zp0, zp1, travel0, travel1, travel2 } = D, out = [];
    const put = (part, tag, geos, stage, explode) => out.push({ part, tag, geos, at: [0, 0, 0], stage, explode });
    const g = [], add = (x, X, y, Y, z, Z) => { if (X > x + .05 && Y > y + .05 && Z > z + .05) g.push(box(x, X, y, Y, z, Z)); };
    add(x0, xp0, y0, y1, -wh, 0); add(xp1, L, y0, y1, -wh, 0); add(xp0, xp1, y0, yp0, -wh, 0); add(xp0, xp1, yp1, y1, -wh, 0);
    add(xp0, xp1, yp0, yp1, -wh, zp0); add(xp0, xs0, yp0, yp1, zp1, 0); add(xs1, xp1, yp0, yp1, zp1, 0);
    add(xs0, xs1, yp0, ys0, zp1, 0); add(xs0, xs1, ys1, yp1, zp1, 0); add(x0, xWall, y1, L, -wh, 0);
    put(1, 'masonry wall', g, 0, [0, 0, 0]);
    const bolt = [[cx, cy, r]], sH = spikes.map(([x, y]) => [x, y, spr]), uH = spikesU.map(([x, y]) => [x, y, spr]);
    put(4, 'anchor bolt', [box(cx - F / 2, cx + F / 2, cy - F / 2, cy + F / 2, plateZ0, plateZ1), box(cx - b / 2, cx + b / 2, cy - b / 2, cy + b / 2, plateZ1, boltTop)], 0, [0, 0, 0]);
    if (!built) {
      put(2, 'bottom sill', [...bored(0, L, 0, W, zL0, zL1, bolt), box(xS, L, 0, W, zL1, top)], 2, [0, 0, travel2]);
      put(3, 'top sill', [...bored(0, W, 0, yS, zU0, top, bolt), box(0, W, yS, L, zL0, top)], 1, [0, 0, travel1]);
    } else {
      put(2, 'bottom sill', [...bored(0, L, 0, W, zL0, zL1, [...bolt, ...sH]), ...bored(xS, L, 0, W, zU0, zU1, sH)], 2, [0, 0, travel2]);
      put(3, 'top sill', [...bored(0, W, 0, L, zU0, zU1, [...bolt, ...uH]), ...bored(0, W, yS, L, zL0, zL1, uH)], 1, [0, 0, travel1]);
      put(6, 'spikes in the bottom sill', spikes.map(([x, y]) => box(x - sp / 2, x + sp / 2, y - sp / 2, y + sp / 2, zL0, zU1)), 2, [0, 0, travel2]);
      put(6, 'spikes in the top sill', spikesU.map(([x, y]) => box(x - sp / 2, x + sp / 2, y - sp / 2, y + sp / 2, zL0, zU1)), 1, [0, 0, travel1]);
    }
    put(5, 'washer', bored(cx - ws / 2, cx + ws / 2, cy - ws / 2, cy + ws / 2, wz0, wz1, bolt), 0, [0, 0, travel0]);
    put(5, 'nut', bored(cx - ns / 2, cx + ns / 2, cy - ns / 2, cy + ns / 2, nz0, nz1, bolt), 0, [0, 0, travel0]);
    return out;
  }
  function elevation(svg, P, D) {
    const { x0, L, W, wh, cx, r, xp0, xp1, zp0, zp1, plateZ0, plateZ1, b, F, zL0, zL1, zU0, zU1, top, xS, wz0, wz1, nz0, nz1, boltTop, ws, ns, built, spikes, sp, spr } = D, o = [];
    const rc = (x, X, z, Z, tok) => { if (X > x + .02 && Z > z + .02) o.push(`<rect x="${x.toFixed(2)}" y="${(-Z).toFixed(2)}" width="${(X - x).toFixed(2)}" height="${(Z - z).toFixed(2)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`); };
    const bars = (x, X, z, Z, gaps, tok) => { let u = x; for (const [a, b0] of [...gaps].sort((p, q) => p[0] - q[0])) { const a2 = Math.max(a, x), b2 = Math.min(b0, X); if (b2 <= a2) continue; if (a2 > u + .04) rc(u, a2, z, Z, tok); u = Math.max(u, b2); } if (X > u + .04) rc(u, X, z, Z, tok); };
    rc(x0, xp0, -wh, 0, '--p3'); rc(xp1, L, -wh, 0, '--p3'); rc(xp0, xp1, -wh, zp0, '--p3'); bars(xp0, xp1, zp1, 0, [[cx - r, cx + r]], '--p3');
    rc(cx - F / 2, cx + F / 2, plateZ0, plateZ1, '--p6'); rc(cx - b / 2, cx + b / 2, plateZ1, boltTop, '--p6');
    const boltG = [[cx - r, cx + r]], spG = spikes.map(([x]) => [x - spr, x + spr]);
    bars(0, L, zL0, zL1, [...boltG, ...spG], '--p4');
    if (built) bars(xS, L, zU0, zU1, spG, '--p4'); else rc(xS, L, zL1, top, '--p4');
    bars(0, W, zU0, built ? zU1 : top, boltG, '--p5');
    rc(cx - ws / 2, cx - r, wz0, wz1, '--p1'); rc(cx + r, cx + ws / 2, wz0, wz1, '--p1');
    rc(cx - ns / 2, cx - r, nz0, nz1, '--p1'); rc(cx + r, cx + ns / 2, nz0, nz1, '--p1');
    if (built) for (const [x] of spikes) rc(x - sp / 2, x + sp / 2, zL0, zU1, '--p7');
    o.push(`<path d="M${cx.toFixed(2)},${(-(boltTop + 2)).toFixed(2)} v-8 m-2,3 l2,-3 2,3" fill="none" stroke="var(--ink)" stroke-width=".35"/>`);
    o.push(`<text x="${x0.toFixed(1)}" y="${(wh + 7).toFixed(1)}" font-size="2.8" fill="var(--ink)">Uplift ↑ stopped by the nut, the bolt and the foot plate’s top. Gravity beds the sills. Shoulders lock the corner.</text>`);
    svg.setAttribute('viewBox', `${(x0 - 4).toFixed(1)} ${(-(boltTop + 16)).toFixed(1)} ${Math.max(L - x0 + 12, 168).toFixed(1)} ${(boltTop + wh + 32).toFixed(1)}`);
    svg.innerHTML = o.join('');
  }
  const src = 'https://archive.org/details/HouseFramingDetails';
  Atlas.run({
    title: 'Sill halved at the corner, anchored', eyebrow: 'design-library / joinery / sill-halving-anchored',
    blurb: 'Two light-frame sills, solid or built up of planks, halved into each other at a masonry corner and held down by an anchor bolt whose foot is buried in the wall.',
    meta: [['Index', 'A10-01'], ['Reference', '✅ NLMA, House Framing Details, 7th ed. 1929, plate X detail A'], ['Interfaces', 'lap seat · lap shoulders · bed on the wall · anchor in tension']],
    how: ['For the corner of a light frame on a masonry wall. Gravity beds both sills on the wall. Uplift is stopped by the nut bearing on the washer, the bolt, and the top face of the foot plate bearing on the masonry above it. The lap shoulders stop the two sills pulling apart along their lengths. The bolt’s sides stop the corner sliding off the wall.',
      'Raising: the anchor is set in the wall, foot plate buried; the bottom sill drops over the bolt onto the bed; the top sill drops onto the lap; the washer and nut go on. Explode runs that backwards — nut and washer up, top sill up, bottom sill up. The bolt and the wall stay. The gap under the sill is the mortar bed; mortar is not a part.',
      'Solid is one 4×6, notched half its depth, the clearance taken from the upper half so both sills still sit on the wall and the tops stay level. Built up is two 2×6 planks spiked together: one plank of each sill runs through the lap and its mate stops at the shoulder, so the end joints are staggered. The spikes are the point of that form, and only that form has them. No pegs.',
      'Plate X of <a href="' + src + '">House Framing Details</a> (1929) draws both, under the line that every sill should be bedded in mortar and anchored to the masonry. Sizes are the dressed sizes of that edition and are typical, not a schedule for one house. The bolt, washer and nut are square stand-ins so the bore is a real square void.',
      'Print each sill with the halved face up — the bottom sill on its bed face, the top sill on its top face. Stand the anchor on its foot plate. Washer and nut flat. The spikes are a thin column; lay them on their side. Watch the foot plate and the washer, both thin on purpose.',
      'Wall --p3 Overture red PETG; bottom sill --p4 Overture white; top sill --p5 Overture green; anchor --p6 Anycubic translucent clear; washer and nut --p1 Anycubic translucent purple; spikes --p7 Anycubic translucent grey. Six colours so the wall, the two sills, the anchor, the clamp and the spikes stay distinct.'],
    public: { title: 'Sill halved at the corner, anchored', eyebrow: 'Moraine Works / joinery / Sill halved at the corner',
      blurb: 'Where two sills of a light wood frame meet on a masonry wall: each is halved so they lap flush, and an anchor bolt through the lap holds them down.',
      meta: [['Reference', '✅ National Lumber Manufacturers Association, House Framing Details, 7th ed. 1929, plate X detail A'], ['Forms', 'Solid 4×6 · built up of two 2×6 planks']],
      how: ['Two sills meet at a corner of a masonry wall. Each loses half its depth over the corner so the lap finishes flush with the rest of the sill. The wall under them is the bed.',
        'Weight goes straight down onto the wall. What would lift the sill off the wall is stopped by the nut and washer on top, the bolt through the lap, and the foot plate buried in the masonry — the top of that plate bears on the wall above it. The shoulders of the lap stop the two sills pulling apart. Nothing here is a peg.',
        'One form is a single timber, notched. The other is two planks spiked together, their ends staggered so that at the corner one plank of each sill runs through and its mate stops. The spikes belong only to that built-up form. The plate draws both.',
        '<a href="' + src + '">House Framing Details</a> (1929), plate X detail A, is the drawing, with the note that sills should be bedded in mortar and anchored to the masonry. The sizes are the dressed sizes of that edition and are typical. The bolt is drawn square so the hole through the lap stays open.',
        'Explode takes the nut and washer up, then the top sill, then the bottom sill. The bolt and the wall stay. Print each sill with the halved face up, the anchor standing on its foot, the washer and nut flat, and the spikes on their sides. The page shows the geometry and the fit, not a load rating.'] },
    params: P, controls: [
      { type: 'choice', key: 'form', label: 'Sill', options: [{ label: 'Solid 4×6', set: { built: 0 } }, { label: 'Built up of two 2×6', set: { built: 1 } }], note: 'Rebuilds. Plate X draws both. The built-up planks are spiked, and their ends are staggered at the corner.', affects: 'all' },
      { key: 'len', label: 'Length from the corner', min: 12, max: 22, step: 1, unit: ' in', note: 'Rebuilds. How far each sill runs past the outer corner. Short leaves little doubled plank for the spikes.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: .05, max: .4, step: .05, unit: ' mm', note: 'Rebuilds. The gap at the bed, the lap, the shoulders, the bore, the washer, the nut and the foot plate.', affects: 'all' }],
    derive, pieces, elevation, elevationBox: '-12 -40 180 90',
    readouts: (P, D) => [['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      [D.built ? 'Plank' : 'Upper half', D.half.toFixed(1) + ' mm', D.half < 2 ? 'warn' : 'ok'],
      ['Nut wall', D.nutWall.toFixed(1) + ' mm', D.nutWall < 2 ? 'warn' : 'ok'],
      ['Past the lap', D.run.toFixed(1) + ' mm', D.run < 10 ? 'warn' : 'ok'],
      ['Sill', D.built ? 'two 2×6, staggered and spiked' : 'solid 4×6, halved'],
      ['Assembly', 'nut and washer ↑ · top sill ↑ · bottom sill ↑ · bolt and wall stay']],
    works: { stroke: 'explode', touch: [['bottom sill', 'masonry wall'], ['top sill', 'masonry wall'], ['top sill', 'bottom sill'], ['anchor bolt', 'masonry wall'], ['anchor bolt', 'bottom sill'], ['anchor bolt', 'top sill'], ['washer', 'top sill'], ['nut', 'washer']], moves: ['washer', 'nut', 'top sill', 'bottom sill'], stays: ['masonry wall', 'anchor bolt'] },
    parts: [{ n: 1, name: 'masonry wall', tok: '--p3', qty: 1, status: 'design' }, { n: 2, name: 'bottom sill', tok: '--p4', qty: 1, status: 'design' },
      { n: 3, name: 'top sill', tok: '--p5', qty: 1, status: 'design' }, { n: 4, name: 'anchor bolt', tok: '--p6', qty: 1, status: 'design' },
      { n: 5, name: 'washer and nut', tok: '--p1', qty: 1, status: 'design' }, { n: 6, name: 'spikes', tok: '--p7', qty: 4, status: 'design' }],
    view: (P, D) => ({ center: [D.L * .32, D.L * .32, (D.boltTop - D.wh) * .12], span: D.L * 1.9, theta: -.8, phi: .85 })
  });
})();
