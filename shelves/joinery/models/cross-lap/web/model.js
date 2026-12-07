// Cross-lap — M07, INDEX A1-02 / A2-04.
// Seed: boys-loft-beds (¾″ ACX carcase; catalogue names the crossing with both
// horns showing) and floating-bed v4 (corners became cross-laps with both horns
// showing). v4 walls, 2026-09-13, cut the lap from the TOP of the supporting
// member; a wood contact can only push, so the rim was a shelf under the slat
// and the perimeter dropped. Rule used here: notch the underside of the piece
// above — member A notch-down (lower), member B notch-up (upper).
// Choice: 20 mm square × 80 mm coupon (spec allows 20×40; w and t are sliders).
// Half-lap default. Only ½-lap is flush on both faces; other fractions lift or
// drop B so the lap floors still meet and nothing interpenetrates.
// Self-check, defaults L=80 w=20 t=20 lap_frac=0.5 clr=0.20:
// … 5 more header lines (self-check sweep tables) moved to models/cross-lap/HEADER-HISTORY.md — R1 2026-09-17
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 80, w: 20, t: 20, lap_frac: 0.5, clr: 0.20, open: 0 };

  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }
  const pack = xs => xs.filter(Boolean);

  function derive(P) {
    const nW = P.w + 2 * P.clr, lap = P.t * P.lap_frac, rem = P.t - lap;
    const horn = (P.len - nW) / 2, bLift = P.t - 2 * lap;
    const floor = P.w * P.w, cheeks = 4 * P.w * lap;
    const over = rem < 0.05 || horn < 0.05 || lap < 0.05 || lap >= P.t;
    return {
      nW, lap, rem, horn, bLift, floor, cheeks, glue: floor + cheeks,
      fit: P.w <= nW - 2 * P.clr + 1e-9,
      flush: Math.abs(bLift) < 1e-6,
      thin: rem < 3 || horn < 2,
      over,
      gap: 2 * P.clr,
      assembles: '+z — B drops onto A'
    };
  }

  function memberA(P, D) {
    const w = P.w, t = P.t, L = P.len, nW = D.nW, h = D.horn;
    return pack([
      box(h, w, t, -L / 2, -w / 2, 0),
      box(h, w, t, nW / 2, -w / 2, 0),
      box(nW, w, D.rem, -nW / 2, -w / 2, 0)
    ]);
  }
  function memberB(P, D) {
    const w = P.w, t = P.t, L = P.len, nW = D.nW, h = D.horn;
    return pack([
      box(w, h, t, -w / 2, -L / 2, 0),
      box(w, h, t, -w / 2, nW / 2, 0),
      box(w, nW, D.rem, -w / 2, -nW / 2, D.lap)
    ]);
  }

  function elevation(svg, P, D) {
    const k = 90 / P.len, W = 300, H = 168, px = 88, py = 84, sx0 = 210, sz0 = 130;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const Px = x => px + x * k, Py = y => py - y * k;
    const Sx = x => sx0 + x * k, Sz = z => sz0 - z * k;
    const r = (x, y, w, h, tok) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".4"/>`;
    function prect(x0, y0, x1, y1, tok) {
      const x = Px(Math.min(x0, x1)), y = Py(Math.max(y0, y1));
      return r(x, y, Math.abs(x1 - x0) * k, Math.abs(y1 - y0) * k, tok);
    }
    function srect(x0, z0, x1, z1, tok) {
      const x = Sx(Math.min(x0, x1)), y = Sz(Math.max(z0, z1));
      return r(x, y, Math.abs(x1 - x0) * k, Math.abs(z1 - z0) * k, tok);
    }
    const L = P.len, w = P.w, t = P.t, nW = D.nW, rem = D.rem, lift = D.bLift;
    const bTop = t + lift, bCeil0 = D.lap + lift;
    svg.innerHTML = `<g>
      ${prect(-L / 2, -w / 2, -nW / 2, w / 2, '--p3')}
      ${prect(nW / 2, -w / 2, L / 2, w / 2, '--p3')}
      ${prect(-nW / 2, -w / 2, nW / 2, w / 2, '--p3')}
      ${prect(-w / 2, -L / 2, w / 2, -nW / 2, '--p4')}
      ${prect(-w / 2, nW / 2, w / 2, L / 2, '--p4')}
      ${prect(-w / 2, -nW / 2, w / 2, nW / 2, '--p4')}
      <line x1="${Px(-L / 2)}" y1="${Py(0)}" x2="${Px(L / 2)}" y2="${Py(0)}" stroke="var(--ink)" stroke-width=".4" stroke-dasharray="3 2" opacity=".45"/>
      <line x1="${Px(0)}" y1="${Py(-L / 2)}" x2="${Px(0)}" y2="${Py(L / 2)}" stroke="var(--ink)" stroke-width=".4" stroke-dasharray="3 2" opacity=".45"/>
      <text x="88" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · both horns showing</text>
      ${srect(-L / 2, 0, -nW / 2, t, '--p3')}
      ${srect(nW / 2, 0, L / 2, t, '--p3')}
      ${srect(-nW / 2, 0, nW / 2, rem, '--p3')}
      ${srect(-w / 2, bCeil0, w / 2, bTop, '--p4')}
      <text x="210" y="12" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">SECTION y=0 · A floor, B ceiling</text>
      <text x="10" y="160" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">lap ${D.lap.toFixed(1)} · rem ${D.rem.toFixed(1)} · notch ${D.nW.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / cross-lap',
    title: 'Cross-lap',
    blurb: 'Two members crossing with a half-lap, <b>both horns showing</b>. Assembled by default; Explode lifts the upper piece off the lower one — that drop is how it goes together. Member A is red, member B is white.',
    meta: [['Catalogue', 'A1-02 / A2-04'], ['Coupon', '20 × 20 × 80 mm'], ['Fit', '0.20 mm/face'], ['Status', 'design — display geometry']],
    how: [
      '<b>What it takes.</b> Shear in the lap plane, and racking if both horns stay. Compression through the remaining cheek. <b>Not tension along either member</b> — a cross-lap does not pull like a dovetail or a pegged tenon.',
      '<b>How it goes together.</b> Member B drops onto A along +z. The notch is in the underside of the piece above. Invert that and the remaining wood is a shelf under the upper member: it pushes the upper piece up and holds the lower one up with nothing. That is how a bed rail ends up on the floor.',
      '<b>Pine.</b> Table saw, two passes to width, depth = half the stock. Keep the remaining cheek; it is the wall. Horns are what stop the joint walking in plan.',
      '<b>PETG.</b> Same geometry, 0.20 mm/face (the cooling-pad number). Remaining cheek under 3 mm is a peel. Print each member on its remaining cheek, pocket facing up, so the horns are walls and the lap floor is the bed.',
      '<b>Colour.</b> A (notch down, lower) is <code>--p3</code> → Overture red PETG. B (notch up, upper) is <code>--p4</code> → Overture white PETG. Two colours so the lap floor is obvious when they sit together.',
      '<b>FDM watch.</b> Elephant foot on the remaining cheek binds the drop-in. A brim on the horns is fine; a brim in the notch is not.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / cross-lap',
      title: 'Cross-lap',
      blurb: 'Two pieces of stock crossing, each notched halfway so they sit in one plane, with the uncut ends — the horns — still showing. Drag to orbit, pull Explode to lift the upper piece off the lower one. That drop is the joint.',
      meta: [['Joint', 'Cross-lap, both horns showing'], ['Stock', '20 mm square coupon'], ['Fit', '0.20 mm per face'], ['Print', 'two colours, PETG']],
      how: [
        '<b>What it is for.</b> A grid, a rim, a crossing of two members that must stay in one thickness. It takes shear in the lap and some racking through the horns. It does not take tension along either piece.',
        '<b>How it goes together.</b> The lower piece is notched from the top; the upper piece is notched from the bottom. Drop the upper one on. Notch the wrong face and the remaining wood is a shelf that holds nothing up.',
        '<b>The horns.</b> Everything past the crossing is full thickness. Those four ends are what you see, and they are what stop the joint sliding in plan.',
        '<b>Two colours.</b> Each member in its own colour — the lap floor is the seam between them. Print each piece on its remaining cheek, notch facing up.',
        '<b>A printed coupon proves geometry, not strength.</b> Wood takes the shear in the grain; PETG takes it in the walls you drew.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Member length', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Horn length is (length − notch width) / 2. Shorten it and the horns vanish.' },
      { key: 'w', label: 'Stock width', min: 12, max: 36, step: 1, unit: ' mm', affects: 'all', note: 'Width of each member, and of the crossing. The notch is this plus 2 × clearance.' },
      { key: 't', label: 'Stock thickness', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Both members. Remaining cheek = thickness × (1 − lap fraction).' },
      { key: 'lap_frac', label: 'Lap fraction', min: 0.25, max: 0.75, step: 0.05, unit: '', affects: 'all', note: 'Half is flush on both faces. Deeper drops the upper piece; shallower lifts it. The floors still meet.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Added to both cheeks of each notch. At 0 the faces touch. 0.20 mm is a printed PETG starting point.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive,
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', P.clr > 0.45 ? 'warn' : 'ok'],
      ['Male width / notch', P.w.toFixed(2) + ' / ' + D.nW.toFixed(2) + ' mm', D.fit ? 'ok' : 'warn'],
      ['Remaining cheek', D.rem.toFixed(1) + ' mm', D.rem < 3 || D.over ? 'warn' : 'ok'],
      ['Horn each side', D.horn.toFixed(1) + ' mm', D.horn < 2 || D.over ? 'warn' : 'ok'],
      ['Flush faces', D.flush ? 'yes — ½-lap' : 'no — B lift ' + D.bLift.toFixed(1) + ' mm', D.flush ? 'ok' : 'warn'],
      ['Glue area', D.floor.toFixed(0) + ' mm² floor + ' + D.cheeks.toFixed(0) + ' mm² cheeks', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ],
    partsTitle: 'The two members',
    parts: [
      { n: 1, name: 'member A (notch down)', dims: 'lower piece · remaining cheek on the bed', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'member B (notch up)', dims: 'upper piece · remaining cheek on the bed', qty: 1, status: 'design', tok: '--p4' }
    ],
    pieces: (P, D) => [
      { part: 1, tag: 'member A', geos: memberA(P, D), at: [0, 0, 0], explode: [0, 0, -22] },
      { part: 2, tag: 'member B', geos: memberB(P, D), at: [0, 0, D.bLift + P.open], explode: [0, 0, 36] }
    ],
    view: { center: [0, 0, 10], span: 130, theta: -0.85, phi: 0.95 },
    elevation, elevationBox: '0 0 300 168'
  });
})();
