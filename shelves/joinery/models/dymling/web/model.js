// M82 dymling — INDEX A4-08. se. dymling, vertical log dowels.
// Two octagonal logs (20 AF) of one wall; two Ø16 dowels in blind square bays.
// Blind floors at mating ± hole (the slider); spare = floor − peg end.
// Load −Z stopped by the mating flats; shear through the dymling.
// Defaults: peg Ø16.00 in 16.40 bay; peg 16 in 10+10 holes (2 mm spare);
// wall 1.80 (warn). Stages: dymling 0 (stay), upper log 1, lower 2.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, af: 20, peg: 16, hole: 10, pegL: 16, clr: 0.20, open: 0 };
  const tan8 = Math.tan(Math.PI / 8);
  const octPts = af => {
    const r = af / (2 * Math.cos(Math.PI / 8)), p = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      p.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return p;
  };
  const octYZ = (af, zc) => octPts(af).map(p => [p[0], p[1] + zc]);
  const logX = (af, x0, x1, zc) => {
    const L = x1 - x0; if (L < 0.05) return null;
    return A.extrude(A.poly(octPts(af).map(p => [p[0], p[1] + zc])), L, 0)
      .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  };
  const bandX = (pts, x0, x1) => {
    const L = x1 - x0; if (L < 0.05 || !pts || pts.length < 3) return null;
    return A.extrude(A.poly(pts), L, 0)
      .rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  };
  const push = (g, geo) => { if (geo) g.push(geo); };
  function clip(pts, inside, lerp) {
    const o = [];
    for (let i = 0; i < pts.length; i++) {
      const A = pts[i], B = pts[(i + 1) % pts.length], ain = inside(A);
      if (ain) o.push(A);
      if (ain !== inside(B)) o.push(lerp(A, B));
    }
    return o;
  }
  function clipZ(pts, z, ge) {
    return clip(pts, p => ge ? p[1] >= z - 1e-12 : p[1] <= z + 1e-12, (A, B) => {
      const t = (z - A[1]) / ((B[1] - A[1]) || 1);
      return [A[0] + t * (B[0] - A[0]), z];
    });
  }
  function clipY(pts, y, ge) {
    return clip(pts, p => ge ? p[0] >= y - 1e-12 : p[0] <= y + 1e-12, (A, B) => {
      const t = (y - A[0]) / ((B[0] - A[0]) || 1);
      return [y, A[1] + t * (B[1] - A[1])];
    });
  }

  function derive(P) {
    const c = P.clr, a = P.af / 2, rF = P.peg / 2 + c, wall = a - rF;
    const pitch = P.len / 4, hxs = [-pitch, pitch];
    const loFloor = P.af - P.hole, hiFloor = P.af + P.hole, pegZ = P.af - P.pegL / 2;
    const spare = Math.min(pegZ - loFloor, hiFloor - (pegZ + P.pegL));
    const over = P.hole < 0.05 || P.pegL < 0.05 || spare < -1e-9 ||
      rF >= a - 0.01 || pitch - rF < 0.05 || P.len / 2 - pitch - rF < 0.05;
    return {
      a, rF, wall, pitch, hxs, spare, pegZ, loFloor, hiFloor, bay: P.peg + 2 * c,
      glue: 2 * Math.PI * (P.peg / 2) * P.pegL,
      thin: wall < 2 || spare < 1, over,
      assembles: '−z — upper log drops onto the dymling; spare in the holes is settlement'
    };
  }

  function logGeos(P, D, upper) {
    const g = [], zc = P.af / 2 + (upper ? P.af : 0), L2 = P.len / 2, rF = D.rF;
    const zF = upper ? D.hiFloor : D.loFloor, oct = octYZ(P.af, zc);
    const cuts = [-L2].concat(D.hxs.flatMap(hx => [hx - rF, hx + rF])).concat([L2]);
    cuts.sort((x, y) => x - y);
    for (let i = 0; i < cuts.length - 1; i++) {
      const x0 = cuts[i], x1 = cuts[i + 1], mid = (x0 + x1) / 2;
      if (x1 - x0 < 0.05) continue;
      if (D.hxs.some(hx => Math.abs(mid - hx) < rF - 1e-9)) {
        push(g, bandX(clipZ(oct, zF, upper), x0, x1));
        push(g, bandX(clipZ(clipY(oct, rF, true), zF, !upper), x0, x1));
        push(g, bandX(clipZ(clipY(oct, -rF, false), zF, !upper), x0, x1));
      } else push(g, logX(P.af, x0, x1, zc));
    }
    return g;
  }

  function pieces(P, D) {
    const e = 28, r = P.peg / 2;
    return [
      { part: 1, tag: 'lower log', geos: logGeos(P, D, false), at: [0, 0, 0], stage: 2, explode: [0, 0, 0] },
      { part: 2, tag: 'upper log', geos: logGeos(P, D, true), at: [0, 0, P.open], stage: 1, explode: [0, 0, e] },
      { part: 3, tag: 'dymling L', geos: [A.cyl(r, r, P.pegL, -D.pitch, 0, D.pegZ)], at: [0, 0, 0], stage: 0, explode: [0, 0, 0] },
      { part: 3, tag: 'dymling R', geos: [A.cyl(r, r, P.pegL, D.pitch, 0, D.pegZ)], at: [0, 0, 0], stage: 0, explode: [0, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Peg / bay', 'Ø' + P.peg.toFixed(2) + ' in ' + D.bay.toFixed(2) + ' sq', D.over ? 'warn' : 'ok'],
      ['Peg / holes (Z)', P.pegL.toFixed(2) + ' in ' + (D.hiFloor - D.loFloor).toFixed(2) + ' mm', D.spare < 0 || D.over ? 'warn' : 'ok'],
      ['Settlement spare each end', mm(D.spare), D.spare < 1 || D.over ? 'warn' : 'ok'],
      ['Wall beside the bay', mm(D.wall), D.thin || D.over ? 'warn' : 'ok'],
      ['Shear area (two pegs)', D.glue.toFixed(0) + ' mm² cylinder', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = Math.min(220 / P.len, 90 / (2 * P.af + 8));
    const X = x => 160 + x * k, Z = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const L = P.len, a = P.af, hx = D.pitch, bay = D.bay;
    svg.innerHTML = `<g>
      ${r(-L / 2, 0, L, a, '--p3')}
      ${r(-L / 2, a, L, a, '--p4')}
      ${r(-hx - P.peg / 2, D.pegZ, P.peg, P.pegL, '--p5')}
      ${r(hx - P.peg / 2, D.pegZ, P.peg, P.pegL, '--p5')}
      ${r(-hx - bay / 2, D.loFloor, bay, 0.6, '--ink')}
      ${r(hx - bay / 2, D.loFloor, bay, 0.6, '--ink')}
      ${r(-hx - bay / 2, D.hiFloor - 0.6, bay, 0.6, '--ink')}
      ${r(hx - bay / 2, D.hiFloor - 0.6, bay, 0.6, '--ink')}
      <path d="M${X(L / 2 + 4)} ${Z(2 * a + 6)} L${X(L / 2 + 4)} ${Z(a)} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${X(L / 2 + 8)}" y="${Z(a * 1.5)}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="160" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">XZ · flats bear · dymling takes shear · spare is settlement</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">peg Ø${P.peg.toFixed(1)}/${D.bay.toFixed(2)} · spare ${D.spare.toFixed(2)} · wall ${D.wall.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / dymling',
    title: 'Dymling',
    blurb: '<b>Dymling</b> (se.) — two courses of one wall pinned by vertical wooden dowels. The stack bears on the flats; the dymling takes the shear that would slide a course. Holes run deeper than the peg so the wall can settle. Lower red, upper white, dymling green.',
    meta: [['Catalogue', 'A4-08'], ['Coupon', 'octagon 20 AF × 80 · two courses'], ['Dymling', 'Ø16 × 16 · two, blind'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Compression −Z at the mating flats — those flats are the stopping face. Shear ±X/±Y through the two dymling. It does not take tension along the wall (that is laxknut). Open +Z is deliberate: the holes are deeper than the peg so a settling course can drop.',
      '<b>How it goes together.</b> Stand the dymling in the lower holes, drop the upper course onto them. Explode lifts the upper log off the pegs; the pegs stay. Square bays (side = peg+2·clr) stand in for round holes so the octagon can miss the void without CSG.',
      '<b>Pine.</b> Drill press, the holes stopped. Grain of the logs along X; dymling grain along Z. Leave the spare — a peg that bottoms both holes will bind when the wall shrinks in height.',
      '<b>PETG.</b> 0.20 mm on the bay (2·clr). At defaults the remaining wall is 1.80 mm — it warns. Print each log on a long flat; the bay is a tunnel, watch the roof. Print each dymling standing so shear is in-plane of the layers.',
      '<b>Colour.</b> Lower log <code>--p3</code> → Overture red PETG. Upper log <code>--p4</code> → Overture white. Dymling <code>--p5</code> → Overture green, qty 2. Pegs in the third colour so the pin is the seam.',
      '<b>Name.</b> se. dymling (wooden dowel between log courses). no. dymling / treplugg; de. Holzdübel in a log wall. Traditional trade term as used in the catalogue. At <code>clr = 0</code> the peg touches the bay on four meridians.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / dymling',
      title: 'Dymling — vertical log dowels',
      blurb: 'Two courses of a log wall, pinned to each other by a pair of vertical wooden dowels. The flats take the weight; the dowels take the slide. The holes are drilled deeper than the peg so the wall can settle without splitting. Swedish <b>dymling</b>. Turn it, then explode — the upper log lifts off the pegs.',
      meta: [['Joint', 'dymling · vertical log dowels'], ['Takes', 'bearing of the stack on the flats; shear through the pegs'], ['Does not take', 'tension along the wall; a peg that fills both holes to the floor'], ['Coupon', '20 mm octagon · Ø16 pegs · spare in the holes']],
      how: [
        '<b>What it is for.</b> Keeping one log from sliding on the one below, while still letting the wall shrink in height as the timber dries. The spare at each end of the peg is the settlement.',
        '<b>The name.</b> Swedish dymling — a wooden dowel between courses. The lower course, the upper course, and the two dowels.',
        '<b>Putting it together.</b> Set the dowels in the lower holes, drop the upper log onto them. Explode on this page is that drop run backwards. The pegs stay; the upper log leaves.',
        '<b>Cutting and printing.</b> In pine the holes are stopped on a drill press. Printed: logs on a long flat, pegs standing. The remaining wall beside a Ø16 in a 20 mm log is thin — that is the coupon, not a house.',
        '<b>Colour.</b> Each course its own colour, the dowels a third, so the pin is the seam you can read. The arrow on the drawing is the load, onto the flats.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Log length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Both courses. Pegs sit at ± length/4.' },
      { key: 'af', label: 'Across flats', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Regular octagon. Wall beside the bay is (this − peg − 2·clr) / 2.' },
      { key: 'peg', label: 'Dymling Ø', min: 10, max: 18, step: 0.5, unit: ' mm', affects: 'all', note: 'Round peg in a square bay of side peg+2·clr. Default 16 as the brief.' },
      { key: 'hole', label: 'Hole depth each log', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Blind, from the mating face. Floors sit at mating ± this. Must exceed half the peg so the wall can settle.' },
      { key: 'pegL', label: 'Peg length', min: 10, max: 22, step: 0.5, unit: ' mm', affects: 'all', note: 'Centred on the mating plane. Spare each end is the gap from the peg end to that floor.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the bay (2·clr). At 0 the peg touches four meridians.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the upper log on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Two courses and two dowels',
    parts: [
      { n: 1, name: 'lower log', dims: 'octagon along X · blind bays on top', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'upper log', dims: 'octagon along X · blind bays on the underside', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'dymling', dims: 'round peg · spare in both holes', qty: 2, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, P.af], span: P.len + 36, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
