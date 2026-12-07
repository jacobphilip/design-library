// M2-11 gudgeon-on-stone — the inboard end of Betz's Mill's water-wheel shaft (HAER PA-64, c. 1770): a cast-iron cross gudgeon in the
// end grain of the wooden shaft, its neck running in a saddle cut in a stone set into a wooden head block. Built in inches, drawn 1:5.
// Measured (sheet 2, 1/4 in = 1 ft): neck 5 in across, 8 in out of the shaft end; the banded shaft end 21 in across; the head block 12 in
// along the shaft, 27 in across. Drawn as sheets 6 and 7 do: the shaft 16-faced, its end turned round under iron bands, the gudgeon's four
// wings showing as a cross in the end grain (sheet 7). ESTIMATED: the wings 1¼ in thick, 7 in out from the axis, 12 in deep; three bands
// 2 in wide; the block 12 in deep; the stone 10 x 8 x 4 in in a pocket; the block's two iron plates (sheet 7 draws them, says nothing).
// A wood row, not SOLID-SPEC: nothing here is printed; the deliverable is this page and the numbers. Travel is a rigid rotation only;
// the dimension sliders rebuild the display geometry. LOAD: the shaft's and the wheel's weight acts −z through the neck onto the
// bottom of the stone's saddle (the neck sits clr off it there, 3·clr at the top); the stone bears on its pocket's floor; the block on
// the spur block (not drawn). The wings carry the shaft's torque and weight into the neck through the end grain, and the bands keep
// that grain from splitting. Default gaps: clr per face everywhere (wings in their slots, bands on the round, stone in its pocket).
(function () {
  const A = Atlas, PI = Math.PI;
  const P = {
    k: 5.08,                       // mm per inch: 1:5
    shaft_d: 21, faces: 16, shaft_len: 40, round_len: 14,
    neck_d: 5, neck_len: 8,
    wing_t: 1.25, wing_r: 7, wing_depth: 12,
    band_w: 2, band_t: 0.5, bands: 3,
    block_l: 12, block_w: 27, block_d: 12, block_gap: 0.5,
    stone_l: 10, stone_w: 8, stone_d: 4, stone_proud: 1.0, plate: 1.25,
    rpm: 10, turn_deg: 120, clr: 0.20, s: 0
  };
  const NS = 64;
  const ring = (r, n = NS, cx = 0, cy = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i * 2 * PI / n), cy + r * Math.sin(a0 + i * 2 * PI / n)]);
  const shape = (o, holes = []) => { const s = A.poly(o); holes.forEach(h => s.holes.push(A.poly(h))); return s; };
  // a (y, z) profile extruded along +x from x0 by len
  const yz = (s, len, x0) => A.extrude(s, len).rotateX(PI / 2).rotateZ(PI / 2).translate(x0, 0, 0);
  const box = (x0, y0, z0, x1, y1, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const cross = (h, L) => [[h, -h], [L, -h], [L, h], [h, h], [h, L], [-h, L], [-h, h], [-L, h], [-L, -h], [-h, -h], [-h, -L], [h, -L]];

  function derive(P) {
    const c = P.clr / P.k;                                            // the model gap, in inches
    const R = P.shaft_d / 2, Rn = P.neck_d / 2, R16 = R / Math.cos(PI / P.faces);
    const sadR = Rn + 2 * c;                                          // the saddle: neck radius + 2 gaps
    const zAx = 0;                                                    // the shaft's axis
    const zSad = zAx + c;                                             // the saddle's centre: the neck sits c off its bottom
    const zStoneTop = zAx - Rn + 0.75;                                // the saddle cut ¾ in into the stone's top (ESTIMATED)
    const zBlockTop = zStoneTop - P.stone_proud, zBlockBot = zBlockTop - P.block_d;
    const zPocket = zStoneTop - P.stone_d - c;                        // the pocket's floor
    const b0 = P.block_gap, b1 = b0 + P.block_l;
    const sx0 = b0 + (P.block_l - P.stone_l) / 2, sx1 = sx0 + P.stone_l;
    const a = P.s * P.turn_deg * PI / 180;
    const speed = PI * P.neck_d * P.rpm / 60;                         // in/s at the neck's surface
    const bandX = i => -P.round_len + 1 + i * (P.round_len - 2 - P.band_w) / Math.max(1, P.bands - 1);   // the bands spread over the turned end
    return { c, R, Rn, R16, sadR, zAx, zSad, zStoneTop, zBlockTop, zBlockBot, zPocket, b0, b1, sx0, sx1, a, speed, bandX,
      bear: Math.max(0, Math.min(P.neck_len, sx1) - Math.max(0, sx0)), clear: zAx - Rn - zBlockTop };
  }

  function pieces(P, D) {
    const { c, R, Rn, R16, sadR, zAx, zSad, zStoneTop, zBlockTop, zBlockBot, zPocket, b0, b1, sx0, sx1, a } = D;
    const k = P.k, sc = g => g.scale(k, k, k), turn = g => g.rotateX(a).translate(0, 0, zAx);
    const w = P.wing_t / 2;
    // the shaft: 16 faces back from the turned end; the turned end round, the gudgeon's cross slot cut in its last wing_depth
    const x16 = -P.shaft_len, xr = -P.round_len, xs = -P.wing_depth;
    const shaft = [
      yz(shape(ring(R16, P.faces, 0, 0, PI / P.faces)), xr - x16, x16),
      yz(shape(ring(R)), xs - xr, xr),
      yz(shape(ring(R), [cross(w + c, P.wing_r + c)]), -xs, xs)
    ].map(g => sc(turn(g)));
    // the gudgeon: four wings in the slot (one cross section, one solid with the neck), the neck out past the end grain
    const gud = [yz(shape(cross(w, P.wing_r)), P.wing_depth, xs), yz(shape(ring(Rn)), P.neck_len, 0)].map(g => sc(turn(g)));
    // three iron bands on the turned end
    const bands = [];
    for (let i = 0; i < P.bands; i++) bands.push(sc(turn(yz(shape(ring(R + c + P.band_t), [ring(R + c)]), P.band_w, D.bandX(i)))));
    // the stone: a saddle cut in its top, the neck's radius plus two gaps, centred zSad
    const yh = P.stone_w / 2, sb = zStoneTop - P.stone_d;
    const sad = Array.from({ length: 33 }, (_, i) => { const t = PI + i * PI / 32; return [sadR * Math.cos(t), zSad + sadR * Math.sin(t)]; })
      .filter(p => p[1] <= zStoneTop + 1e-9);
    const yTop = Math.sqrt(Math.max(0, sadR * sadR - (zStoneTop - zSad) ** 2));
    const stoneProf = [[-yh, sb], [yh, sb], [yh, zStoneTop], [yTop, zStoneTop],
      ...sad.filter(p => Math.abs(p[0]) < yTop).slice().reverse(), [-yTop, zStoneTop], [-yh, zStoneTop]];
    const stone = [sc(yz(shape(stoneProf), sx1 - sx0, sx0))];
    // the head block, emitted as pieces that miss the stone's pocket (floor slab, two cheeks, two ends)
    const pw = P.block_w / 2, py = yh + c, px0 = sx0 - c, px1 = sx1 + c;
    const block = [
      box(b0, -pw, zBlockBot, b1, pw, zPocket),
      box(b0, -pw, zPocket, b1, -py, zBlockTop), box(b0, py, zPocket, b1, pw, zBlockTop),
      box(b0, -py, zPocket, px0, py, zBlockTop), box(px1, -py, zPocket, b1, py, zBlockTop)
    ].map(sc);
    const plates = [-1, 1].map(sy => sc(box(b1 - 3 - P.plate, sy * (pw - 3.5) - P.plate / 2, zBlockTop, b1 - 3, sy * (pw - 3.5) + P.plate / 2, zBlockTop + 0.4)));
    const at = [0, 0, 0];
    return [
      { part: 1, tag: 'wooden shaft end · 16 faces, turned under the bands', geos: shaft, at, explode: [0, 0, 30 * k] },
      { part: 2, tag: 'cast-iron cross gudgeon · wings and neck', geos: gud, at, union: true, explode: [0, 0, 30 * k] },
      { part: 3, tag: 'iron bands on the shaft end', geos: bands, at, explode: [0, 0, 30 * k] },
      { part: 4, tag: 'stone bearing with its saddle', geos: stone, at, explode: [0, 0, 10 * k] },
      { part: 5, tag: 'wooden head block with the stone pocket', geos: block, at, explode: [0, 0, 0] },
      { part: 7, tag: 'iron plates on the head block', geos: plates, at, explode: [0, 0, 5 * k] }
    ];
  }

  const inch = x => (+x).toFixed(2).replace(/\.?0+$/, '') + ' in', mm = x => x.toFixed(2) + ' mm';
  function readouts(P, D) {
    return [
      ['Neck · across × out of the end', inch(P.neck_d) + ' × ' + inch(P.neck_len), 'ok'],
      ['Shaft end · across', inch(P.shaft_d) + ' · ' + P.faces + ' faces behind the bands', 'ok'],
      ['Neck : shaft', (P.neck_d / P.shaft_d).toFixed(3), 'ok'],
      ['Neck surface speed at ' + P.rpm + ' rpm', D.speed.toFixed(2) + ' in/s · ' + (D.speed * 25.4).toFixed(0) + ' mm/s', 'ok'],
      ['Neck on the stone (length)', inch(D.bear), D.bear < P.neck_d ? 'warn' : 'ok'],
      ['Head block top under the neck', inch(D.clear), D.clear <= D.c ? 'warn' : 'ok'],
      ['Wing out from the axis / shaft radius', inch(P.wing_r) + ' / ' + inch(D.R), P.wing_r > D.R - 2 ? 'warn' : 'ok'],
      ['Gap per face (drawn)', mm(P.clr) + ' · neck ' + mm(P.clr) + ' off the saddle bottom', 'ok'],
      ['Turned', (P.s * P.turn_deg).toFixed(0) + '°', 'ok'],
      ['Scale', '1:' + (25.4 / P.k).toFixed(0), 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const b = [], s = 6.2, ox = 300, oy = 150;          // the section on the shaft's axis (x, z) and an end view (y, z)
    const X = x => ox + x * s, Z = z => oy - z * s;
    const rect = (x0, z0, x1, z1, tok) => b.push(`<rect x="${X(Math.min(x0, x1))}" y="${Z(Math.max(z0, z1))}" width="${Math.abs(x1 - x0) * s}" height="${Math.abs(z1 - z0) * s}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".6"/>`);
    const text = (x, y, t, a = 'start') => b.push(`<text x="${x}" y="${y}" font-size="11" text-anchor="${a}" fill="var(--ink)">${t}</text>`);
    const { R, Rn, zBlockTop, zBlockBot, zPocket, zStoneTop, b0, b1, sx0, sx1, sadR, zSad } = D, w = P.wing_t / 2;
    rect(-26, -R, -P.wing_depth, R, '--p3');
    rect(-P.wing_depth, w, 0, R, '--p3'); rect(-P.wing_depth, -R, 0, -w, '--p3');
    rect(-P.wing_depth, -w, 0, w, '--p4'); rect(0, -Rn, P.neck_len, Rn, '--p4');
    for (let i = 0; i < P.bands; i++) { const x0 = D.bandX(i); rect(x0, R, x0 + P.band_w, R + P.band_t, '--p5'); rect(x0, -R - P.band_t, x0 + P.band_w, -R, '--p5'); }
    rect(b0, zBlockBot, b1, zPocket, '--p1'); rect(b0, zPocket, sx0, zBlockTop, '--p1'); rect(sx1, zPocket, b1, zBlockTop, '--p1');
    rect(sx0, zStoneTop - P.stone_d, sx1, zSad - sadR, '--p6');
    b.push(`<path d="M ${X(P.neck_len / 2)} ${Z(R + 3)} V ${Z(Rn + 0.5)} l -5 -9 m 5 9 l 5 -9" fill="none" stroke="var(--ink)" stroke-width="2"/>`);
    text(X(P.neck_len / 2) + 8, Z(R + 2), 'load −z');
    text(14, 18, 'SECTION ON THE SHAFT’S AXIS · looking south · the neck on the stone’s saddle');
    text(14, 286, 'Wood shaft --p3 · iron gudgeon --p4 · bands --p5 · stone --p6 · head block --p1');
    text(14, 302, 'Neck ' + P.neck_d + ' in × ' + P.neck_len + ' in on a stone saddle; the wings take the torque in the end grain.');
    // end view of the shaft (looking west), the cross in the end grain turned by Travel
    const ex = 560, ez = 150, es = 4.2, a = D.a;
    const pt = (y, z) => [ex + (y * Math.cos(a) - z * Math.sin(a)) * es, ez - (y * Math.sin(a) + z * Math.cos(a)) * es];
    const pl = (pts, tok) => b.push(`<polygon points="${pts.map(p => pt(...p).join(',')).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".6"/>`);
    pl(ring(R, 48), '--p3'); pl(cross(w, P.wing_r), '--p4'); pl(ring(Rn, 32), '--p4');
    text(ex, 290 - 140 + R * es + 18, 'END VIEW · turned ' + (P.s * P.turn_deg).toFixed(0) + '°', 'middle');
    svg.innerHTML = b.join('');
  }

  Atlas.run({
    title: 'Gudgeon on a stone', eyebrow: 'design-library / motion / gudgeon-on-stone',
    blurb: 'The inboard end of a mill’s wooden water-wheel shaft: an iron cross gudgeon in the end grain, its neck running in a saddle cut in a stone set into a wooden head block. Travel turns the shaft.',
    meta: [['Row', 'M2-11'], ['Source', 'HAER PA-64, Betz’s Mill c. 1770'], ['Scale', '1:5 · built in inches'], ['Material', 'oak, cast iron, stone']],
    how: [
      '<b>What it is for.</b> Carrying a heavy wooden shaft on a small iron neck, so the friction acts at 5 in instead of 21 in. The shaft at Betz’s Mill turned at 10 rpm (sheet 6), so the neck’s surface moves about 2.6 in a second on the stone. The wings hold the gudgeon in the end grain; the bands keep the grain from splitting round them.',
      '<b>How it goes together.</b> Saw the four slots into the shaft’s end grain, drive the gudgeon’s wings in, and shrink the iron bands on hot over the turned end. Set the stone into its pocket in the head block, cut the saddle to the neck, and lower the shaft onto it. The head block sits on the spur block and can be packed or moved to line the shaft up.',
      '<b>What to watch.</b> The neck runs dry or greased on the stone; a groove worn in the saddle is the wear to look for. The saddle cradles only the bottom of the neck: nothing holds the shaft down but its own and the wheel’s weight. The wings must stop short of the shaft’s surface or the end grain splits.',
      '<b>From the drawings.</b> Sheet 2 (1/4 in = 1 ft) gives the neck (5 in by 8 in), the banded end (21 in) and the block (12 in by 27 in); sheet 7 draws the cross in the end grain, the bands and the half-round neck in its trough. The wings’ size, the band count, the block’s depth and the stone’s size are this page’s estimates.',
      '<b>Colours.</b> Shaft --p3 (oak), gudgeon --p4 and bands --p5 (iron), stone --p6, head block --p1, the block’s two iron plates --p7. A wood row: nothing is printed. To see the joint, isolate the shaft: the cross slot runs 12 in into its end.'
    ],
    public: {
      title: 'Gudgeon on a stone bearing', eyebrow: 'Moraine Works / motion / gudgeon on stone',
      blurb: 'How an eighteenth-century mill carried its wooden water-wheel shaft: an iron gudgeon set into the shaft’s end, its neck turning in a saddle cut in stone. Move Travel to turn the shaft.',
      meta: [['Row', 'M2-11'], ['Neck', '5 in × 8 in'], ['Shaft', '21 in, 16 faces'], ['Source', 'HAER PA-64, 1981–83']],
      how: [
        '<b>Why a gudgeon.</b> A wooden shaft two feet across cannot run in a bearing of its own size: the friction would waste the wheel’s work. A cast-iron gudgeon set into its end gives it a neck only 5 in across, which turns on a stone. At 10 rpm the neck’s surface moves about 2.6 in a second.',
        '<b>How it is fixed.</b> The gudgeon has four flat wings in a cross. They are driven into slots sawn in the shaft’s end grain, and iron bands are shrunk on round the turned end so the grain cannot split. The wings carry the turning force; the bands hold the wood together.',
        '<b>The bearing.</b> A stone block sits in a pocket in a wooden head block. Its top is cut to a half-round saddle the shape of the neck. The shaft’s weight holds the neck down in the saddle; nothing else does.',
        '<b>From the record.</b> HAER PA-64, Betz’s Mill (Lehigh County, Pennsylvania, c. 1770), measured 1981. The plan gives the neck, the shaft end and the block; the isometric shows the cross in the end grain and the bands. The wings, the bands’ number, the block’s depth and the stone’s size are estimates.',
        '<b>Reading the model.</b> Each role has its own fill: shaft, gudgeon, bands, stone and head block. Travel turns the shaft and its gudgeon 120°; the stone and block stay. The drawn gaps are display clearances.'
      ]
    },
    params: P, controlsTitle: 'Travel and size',
    controls: [
      { key: 's', label: 'Travel', min: 0, max: 1, step: 0.01, affects: 'all', note: 'MOTION: turns the shaft, gudgeon and bands 0–120° on the stone; the stone and block stay.' },
      { key: 'neck_d', label: 'Neck across', min: 3, max: 7, step: 0.25, unit: ' in', affects: 'all', note: 'DIMENSION: the neck and the saddle cut to it; 5 in measured on sheet 2.' },
      { key: 'wing_r', label: 'Wing reach', min: 4, max: 9, step: 0.25, unit: ' in', affects: 'all', note: 'DIMENSION: how far the wings run out into the end grain; warns near the surface.' },
      { key: 'clr', label: 'Model gap per face', min: 0.05, max: 0.5, step: 0.05, unit: ' mm', affects: 'all', note: 'DIMENSION: display clearance only.' }
    ],
    works: {
      touch: [['cast-iron cross gudgeon', 'stone bearing'], ['stone bearing', 'wooden head block'], ['cast-iron cross gudgeon', 'wooden shaft end'], ['iron bands', 'wooden shaft end'], ['iron plates', 'wooden head block']],
      moves: ['wooden shaft end', 'cast-iron cross gudgeon', 'iron bands'], stays: ['stone bearing', 'wooden head block', 'iron plates']
    },
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'Shaft end', dims: 'oak · 21 in, 16 faces, turned under the bands', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'Gudgeon', dims: 'cast iron · four wings, 5 in neck', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'Bands', dims: 'wrought iron · shrunk on', qty: 3, status: 'design', tok: '--p5' },
      { n: 4, name: 'Stone bearing', dims: 'stone · saddle cut to the neck', qty: 1, status: 'design', tok: '--p6' },
      { n: 5, name: 'Head block', dims: 'oak · 12 × 27 in, a pocket for the stone', qty: 1, status: 'design', tok: '--p1' },
      { n: 7, name: 'Plates', dims: 'iron · on the block top (sheet 7)', qty: 2, status: 'design', tok: '--p7' }
    ],
    view: P => ({ center: [0, 0, -2 * P.k], span: 60 * P.k, theta: -0.75, phi: 1.1 }),
    elevation, elevationBox: '0 0 680 320'
  });
})();
