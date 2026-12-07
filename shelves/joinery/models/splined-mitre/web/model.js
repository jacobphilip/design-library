// M19 splined-mitre — INDEX A2-15 / A1-11. Atlas display, mm, Z up. No seed.
// 45° box/frame corner, loose spline across the mitre (kerf in each face, one
// key). Choices: 20 mm square × 70, spline 3 thick × 6 into each board, through
// the height so the groove is a real void. clr 0.20/face. Not a lock-mitre or biscuit.
// Self-check defaults: spline 3.00 in groove 3.40 along the face; depth 6.00 in
// 6.20; remaining wall 7.94; mitre cheek 12.44. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { t: 20, h: 20, len: 70, spline_t: 3, spline_d: 6, clr: 0.20, open: 0 };
  const u = 1 / Math.SQRT2;

  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }

  function derive(P) {
    const T = P.t, c = P.clr, st = P.spline_t, sd = P.spline_d;
    const hw = st / 2 + c, gd = sd + c;
    const wall = T * u - gd, cheek = (T * Math.SQRT2 - st - 2 * c) / 2;
    const over = wall < 0.05 || cheek < 0.05 || st < 0.05 || sd < 0.05 || P.len <= T;
    return {
      T, hw, gd, mhw: st / 2, md: sd, wall, cheek,
      fit: st <= (st + 2 * c) - 2 * c + 1e-9,
      glue: 4 * sd * P.h + 2 * st * P.h,
      thin: wall < 3 || cheek < 3,
      over, gap: 2 * c,
      assembles: '+z spline into the grooves, or boards along their lengths onto the spline'
    };
  }

  function mitrePts(T, hw, gd, sign) {
    const mid = T / 2;
    const p1x = mid - hw * u, p1y = mid - hw * u;
    const p2x = mid + hw * u, p2y = mid + hw * u;
    const nx = sign * gd * u, ny = -sign * gd * u;
    if (sign > 0) {
      return [[0, 0], [T, 0], [T, T], [p2x, p2y], [p2x + nx, p2y + ny], [p1x + nx, p1y + ny], [p1x, p1y]];
    }
    return [[0, 0], [0, T], [T, T], [p2x, p2y], [p2x + nx, p2y + ny], [p1x + nx, p1y + ny], [p1x, p1y]];
  }

  function boardA(P, D) {
    const g = [A.extrude(A.poly(mitrePts(P.t, D.hw, D.gd, 1)), P.h, 0)];
    const b = box(P.len - P.t, P.t, P.h, P.t, 0, 0);
    if (b) g.push(b);
    return g;
  }
  function boardB(P, D) {
    const g = [A.extrude(A.poly(mitrePts(P.t, D.hw, D.gd, -1)), P.h, 0)];
    const b = box(P.t, P.len - P.t, P.h, 0, P.t, 0);
    if (b) g.push(b);
    return g;
  }
  function spline(P, D) {
    const mid = P.t / 2, ux = D.mhw * u, nx = D.md * u;
    return [A.extrude(A.poly([
      [mid - ux + nx, mid - ux - nx],
      [mid + ux + nx, mid + ux - nx],
      [mid + ux - nx, mid + ux + nx],
      [mid - ux - nx, mid - ux + nx]
    ]), P.h, 0)];
  }

  function pieces(P, D) {
    const ex = Math.max(P.len * 0.5, 28);
    return [
      { part: 1, stage: 1, tag: 'board A', geos: boardA(P, D), at: [P.open, 0, 0], explode: [ex, 0, 0] },
      { part: 2, stage: 1, tag: 'board B', geos: boardB(P, D), at: [0, P.open, 0], explode: [0, ex, 0] },
      { part: 3, stage: 0, tag: 'spline', geos: spline(P, D), at: [0, 0, P.open], explode: [0, 0, 26] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Spline / groove, along face', P.spline_t.toFixed(2) + ' / ' + (P.spline_t + 2 * P.clr).toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Spline / groove, depth', P.spline_d.toFixed(2) + ' / ' + (P.spline_d + P.clr).toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Remaining wall behind groove', mm(D.wall), D.wall < 3 || D.over ? 'warn' : 'ok'],
      ['Mitre cheek beside spline', mm(D.cheek), D.cheek < 3 || D.thin ? 'warn' : 'ok'],
      ['Glue area (spline faces)', D.glue.toFixed(0) + ' mm²'],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 300, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const T = P.t, L = P.len, k = 1.55, ox = 28, oy = 150;
    const X = x => ox + x * k, Y = y => oy - y * k;
    const r = (x0, y0, x1, y1, tok) => {
      const x = X(Math.min(x0, x1)), y = Y(Math.max(y0, y1));
      return `<rect x="${x}" y="${y}" width="${Math.abs(x1 - x0) * k}" height="${Math.abs(y1 - y0) * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const gon = (pts, tok) =>
      `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const mid = T / 2, ux = D.mhw * u, nx = D.md * u;
    const sp = [
      [mid - ux + nx, mid - ux - nx],
      [mid + ux + nx, mid + ux - nx],
      [mid + ux - nx, mid + ux + nx],
      [mid - ux - nx, mid - ux + nx]
    ];
    svg.innerHTML = `<g>
      ${r(T, 0, L, T, '--p3')}
      ${gon(mitrePts(T, D.hw, D.gd, 1), '--p3')}
      ${r(0, T, T, L, '--p4')}
      ${gon(mitrePts(T, D.hw, D.gd, -1), '--p4')}
      ${gon(sp, '--p5')}
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(T)}" y2="${Y(T)}" stroke="var(--ink)" stroke-width=".45" stroke-dasharray="3 2" opacity=".5"/>
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">PLAN · 45° MITRE · SPLINE ACROSS THE FACE</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">spline ${P.spline_t.toFixed(1)} × ${P.spline_d.toFixed(1)} into each · wall ${D.wall.toFixed(1)} · fit ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / splined-mitre',
    title: 'Splined mitre',
    blurb: 'A 45° corner with a <b>loose spline across the mitre</b>. The spline is the tension and racking the plain mitre does not have. Assembled by default; Explode pulls the boards along their lengths and the spline up out of the grooves. A red, B white, spline green.',
    meta: [['Catalogue', 'A2-15 / A1-11'], ['Coupon', '20 × 20 × 70 mm'], ['Spline', '3 × 6 mm into each face'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> A plain mitre is appearance and compression if closed — no tension, no racking (A1-11). The spline supplies both: shear through the key, some tension across the corner once glued. Dry, it locates. It is not a lock-mitre and it is not a bowtie.',
      '<b>How it goes together.</b> Groove each 45° face, drop the spline in along +z (the groove is through, so you can see it), then the boards come together along their lengths. Or seat the spline in one groove and slide the other board on. Explode is that path reversed. The groove is walls around a void, not a dark box.',
      '<b>Pine.</b> Table saw for the mitre and a centred kerf in the face. Keep the remaining wall behind the groove and the mitre cheek beside it. <b>GAP: lock-mitre bit, biscuit joiner</b> — this coupon is the spline you can cut with a saw.',
      '<b>PETG.</b> 0.20 mm/face. Print each board on its outside face so the mitre is walls of roads, not a staircase on the bed. Print the spline on its 3 mm edge so the long faces are walls — a spline standing on its end shears on a layer.',
      '<b>Colour.</b> Board A <code>--p3</code> → Overture red PETG. Board B <code>--p4</code> → Overture white. Spline <code>--p5</code> → Overture green — the third spool because it is the loose key. Two-colour without it is just a mitre that opens.',
      '<b>Watch.</b> Remaining wall under 3 mm blows out. At <code>clr = 0</code> the spline faces touch the groove; the two mitre faces themselves touch. They never cross.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / splined mitre',
      title: 'Splined mitre',
      blurb: 'Two boards meeting at 45°, with a separate strip — the spline — let into both mitre faces. A plain mitre is a show joint; the spline is what gives it something to hold. Turn it, then pull Explode: boards out along their lengths, spline up out of the grooves.',
      meta: [['Joint', '45° mitre, loose spline across the face'], ['Takes', 'alignment, shear through the key, some tension once glued'], ['Does not take', 'what a dovetail or a pegged tenon takes, dry'], ['Coupon', '20 mm square · 3 × 6 mm spline · 0.20 mm per face']],
      how: [
        '<b>What it is for.</b> Picture frames, box corners, any show mitre that would otherwise open. The two 45° faces meet; a groove in each face takes one key that sits across the joint.',
        '<b>The spline.</b> A loose strip, not grown on either board. Groove both mitres and drop it in. That is the print-friendly version — you would rather cut a kerf than leave a thin tongue on the end of a mitre.',
        '<b>Putting it together.</b> The groove runs through the height, so the spline can come in from above. Explode on this page is that motion. You can see through the slot; nothing is faked with a dark box.',
        '<b>Cutting and printing.</b> In pine, keep millimetres of wall behind the groove and beside it on the mitre face. In PETG, print the boards on their outside face and the spline on its thin edge, so the faces that take load are walls of plastic.',
        '<b>Colour.</b> Each board and the spline in its own colour, so the key is obvious when they sit together.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 't', label: 'Stock (wall)', min: 14, max: 30, step: 0.5, unit: ' mm', affects: 'all', note: 'Board thickness, and the size of the 45° face. Remaining wall behind the groove is this / √2 minus groove depth.' },
      { key: 'h', label: 'Stock height', min: 12, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Through-height of both boards and of the spline. The groove is open on both ends.' },
      { key: 'len', label: 'Board length', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'From the outside corner along each board. Must stay longer than the wall or the body vanishes.' },
      { key: 'spline_t', label: 'Spline thickness', min: 2, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Kerf width along the mitre face. Groove is this plus 2 × clearance. Under ~3 mm the key snaps in print.' },
      { key: 'spline_d', label: 'Spline depth each side', min: 3, max: 8, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the key sits into each board, perpendicular to the mitre. Deeper is more glue and a thinner wall behind.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr along the face, + clr at the groove floor. At 0 the spline touches. Mitre faces themselves touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the boards and the spline on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The three pieces',
    parts: [
      { n: 1, name: 'board A', dims: 'along +x · grooved mitre', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'board B', dims: 'along +y · grooved mitre', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'spline', dims: 'loose key across the mitre', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.len * 0.35, P.len * 0.35, P.h / 2], span: P.len + 40, theta: -0.55, phi: 1.05 }),
    elevation, elevationBox: '0 0 300 168'
  });
})();
