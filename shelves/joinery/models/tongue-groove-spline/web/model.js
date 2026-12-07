// M10 tongue-groove-spline — INDEX A1-06 / A2-14. Atlas display geometry, mm, Z up.
// Seed: water-scrubber v2 demister T&G (README finding 23; scad tg_p=3.0, tg_cl=0.4 total
// = 0.20/face, seam_w=5.5 so 2.3 mm stays behind a 3.2 mm groove, 31 mm radial key).
// Choices (stdin closed): coupon 20×40×70, not a 90° sector; tongue_t=6 (~⅓ of 20 mm stock)
// and tongue_p=6 (seed 3 mm was forced by a 5.5 mm seam wall — too stubby on this section);
// default seam = integral T&G; loose spline is the choice control; spline omitted from
// pieces() in integral mode. Explode: integral slides ±x along the groove; boards part ±y first, then the spline lifts +z.
// Self-check at defaults: male tongue 6.00 Z × 6.00 Y; female groove 6.40 Z × 6.20 Y;
// gap 0.20/face (Z) and 0.20 at the floor (Y). Cheeks 6.80 mm, wall behind groove 33.80 mm.
// Spline mode: spline 12.00 Y in a 12.40 opening (0.20 per floor). At clr=0 faces touch.
// Slider ends: warn when cheek < 3 mm or groove breaks through; cubes clamped at 0.05 mm.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    stock_t: 20, stock_w: 40, stock_l: 70,
    tongue_t: 6, tongue_p: 6, clr: 0.20, open: 0, kind: 0,
    seam: 'integral T&G'
  };
  const pos = n => Math.max(n, 0.05);
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const integral = P.kind === 0;
    const grooveH = P.tongue_t + 2 * P.clr, grooveD = P.tongue_p + P.clr;
    const cheek = (P.stock_t - grooveH) / 2, tongueZ = (P.stock_t - P.tongue_t) / 2;
    const back = P.stock_w - grooveD;
    const fitZ = grooveH - P.tongue_t, fitY = grooveD - P.tongue_p;
    const wallOk = cheek >= 2 && back >= 2;
    const coherent = cheek > 0 && back > 0 && P.tongue_t > 0 && P.tongue_p > 0;
    const glue = integral
      ? 2 * P.stock_l * P.tongue_p
      : 4 * P.stock_l * P.tongue_p;
    return {
      integral, grooveH, grooveD, cheek, tongueZ, back, fitZ, fitY, wallOk, coherent, glue,
      splineY: 2 * P.tongue_p, splineOpen: 2 * grooveD
    };
  }

  function boardA(P, D) {
    const g = [], L = P.stock_l, W = P.stock_w, T = P.stock_t;
    if (D.integral) {
      add(g, L, W, T, 0, -W, 0);
      add(g, L, P.tongue_p, P.tongue_t, 0, 0, D.tongueZ);
      return g;
    }
    add(g, L, W, pos(D.cheek), 0, -W, 0);
    add(g, L, W, pos(D.cheek), 0, -W, D.cheek + D.grooveH);
    add(g, L, pos(W - D.grooveD), pos(D.grooveH), 0, -W, D.cheek);
    return g;
  }

  function boardB(P, D) {
    const g = [], L = P.stock_l, W = P.stock_w;
    add(g, L, W, pos(D.cheek), 0, 0, 0);
    add(g, L, W, pos(D.cheek), 0, 0, D.cheek + D.grooveH);
    add(g, L, pos(W - D.grooveD), pos(D.grooveH), 0, D.grooveD, D.cheek);
    return g;
  }

  function spline(P, D) {
    const g = [];
    add(g, P.stock_l, D.splineY, P.tongue_t, 0, -P.tongue_p, D.tongueZ);
    return g;
  }

  function pieces(P, D) {
    const ex = Math.max(P.stock_l * 0.55, 28);
    const ey = Math.max(P.stock_w * 0.7, 22);
    const out = D.integral
      ? [
        { part: 1, stage: 0, tag: 'board A · tongue', geos: boardA(P, D), at: [-P.open, 0, 0], explode: [-ex, 0, 0] },
        { part: 2, stage: 0, tag: 'board B · groove', geos: boardB(P, D), at: [P.open, 0, 0], explode: [ex, 0, 0] }
      ]
      : [
        { part: 1, stage: 0, tag: 'board A · groove', geos: boardA(P, D), at: [0, -P.open, 0], explode: [0, -ey, 0] },
        { part: 2, stage: 0, tag: 'board B · groove', geos: boardB(P, D), at: [0, P.open, 0], explode: [0, ey, 0] },
        { part: 3, stage: 1, tag: 'spline', geos: spline(P, D), at: [0, 0, Math.max(0, P.open - P.tongue_p - P.clr)], explode: [0, 0, 26] }
      ];
    return out;
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    const warnWall = !D.wallOk || D.cheek < 3;
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fitZ >= 0 && D.fitY >= 0 ? 'ok' : 'warn'],
      ['Male / female, thickness', `${P.tongue_t.toFixed(2)} / ${D.grooveH.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Male / female, depth', `${P.tongue_p.toFixed(2)} / ${D.grooveD.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Remaining wall (cheeks)', mm(D.cheek), warnWall ? 'warn' : 'ok'],
      ['Wall behind groove', mm(D.back), D.back < 3 ? 'warn' : 'ok'],
      ['Glue area (tongue faces)', `${D.glue.toFixed(0)} mm²`],
      ['Seam', D.integral ? 'integral T&G' : 'loose spline ' + D.splineY.toFixed(2) + ' in ' + D.splineOpen.toFixed(2) + ' mm'],
      ['Assembles along', D.integral ? '+x, slide along the groove' : 'spline −z between open boards, then close boards ∓y', D.coherent ? 'ok' : 'warn']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 280, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const yMin = -P.stock_w - 4, yMax = P.stock_w + 4, zMin = -2, zMax = P.stock_t + 10;
    const k = Math.min(230 / (yMax - yMin), 118 / (zMax - zMin));
    const x0 = vbW / 2 - (yMin + yMax) * k / 2, zBase = 28 + zMax * k;
    const X = y => x0 + y * k, Zt = z => zBase - z * k;
    const bits = [];
    const rect = (y, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return;
      bits.push('<rect x="' + X(y) + '" y="' + Zt(z + h) + '" width="' + (w * k) + '" height="' + (h * k) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>');
    };
    const T = P.stock_t, W = P.stock_w;
    if (D.integral) {
      rect(-W, 0, W, T, '--p3');
      rect(0, D.tongueZ, P.tongue_p, P.tongue_t, '--p3');
    } else {
      rect(-W, 0, W, pos(D.cheek), '--p3');
      rect(-W, D.cheek + D.grooveH, W, pos(D.cheek), '--p3');
      rect(-W, D.cheek, pos(W - D.grooveD), pos(D.grooveH), '--p3');
      rect(-P.tongue_p, D.tongueZ, D.splineY, P.tongue_t, '--p5');
    }
    rect(0, 0, W, pos(D.cheek), '--p4');
    rect(0, D.cheek + D.grooveH, W, pos(D.cheek), '--p4');
    rect(D.grooveD, D.cheek, pos(W - D.grooveD), pos(D.grooveH), '--p4');
    bits.push('<line x1="' + X(0) + '" y1="' + Zt(-2) + '" x2="' + X(0) + '" y2="' + Zt(T + 4) +
      '" stroke="var(--ink)" stroke-width=".6" stroke-dasharray="3 2"/>');
    bits.push('<text x="14" y="16" font-size="10" font-family="var(--f-mono)" fill="var(--muted)">YZ SECTION · GRAIN ALONG X</text>');
    bits.push('<text x="14" y="' + (vbH - 10) + '" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">cheek ' +
      D.cheek.toFixed(1) + ' · fit ' + P.clr.toFixed(2) + ' / face · ' + (D.integral ? 'integral' : 'spline') + '</text>');
    svg.innerHTML = '<g>' + bits.join('') + '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / tongue-groove-spline',
    title: 'Tongue & groove / loose spline',
    blurb: 'Edge joint for a panel or a ring that has to close on itself. <b>Integral T&G</b> grows the tongue on board A; <b>loose spline</b> grooves both boards and drops in a third piece — the print-friendly one. Alignment and in-plane shear; not tension unless glued. Explode to slide it apart.',
    meta: [
      ['Index', 'A1-06 / A2-14'],
      ['Seed', 'scrubber v2 T&G, 0.20 mm/face'],
      ['Stock', '20 × 40 × 70 mm'],
      ['Fit', '0.20 mm per face'],
      ['Material', 'PETG coupon']
    ],
    how: [
      '<b>What it takes.</b> Alignment and shear in the plane of the panel. A ring can close on itself from above. It does <b>not</b> take tension across the seam unless the glue (or a wedge) does — a dry T&G pulls apart along the tongue.',
      '<b>How it goes together.</b> Integral: the tongue slides +x along the groove, the same way a floorboard does. Loose spline: lower the spline between separated boards, then close the boards onto it. Explode separates boards in stage 0, then lifts the freed spline in stage 1. Open also waits for the boards to clear before lifting the spline. The groove is open at both ends so you can see through it — not a dark pocket.',
      '<b>Pine and PETG.</b> Table-saw T&G in pine wants a tongue about ⅓ the stock and a remaining wall behind the groove of several millimetres or the cheek blows out. Printed PETG copies the scrubber lesson: a flat butt is a bypass path with nothing to glue; the glue sits in a groove. Print each board on its 70 × 40 face so the tongue root is a wall of roads, not a barb across layers — a tongue standing up shears on a layer line.',
      '<b>Colour.</b> Board A Overture red (<code>--p3</code>), board B Overture white (<code>--p4</code>), spline Overture green (<code>--p5</code>). Two-colour for integral; the spline is the third spool because it is the loose key. Dry-fit first — at 0.20 mm/face the joint should slide, not press.',
      '<b>The seed.</b> Scrubber demister quadrants, 2026-09-09: 3.0 mm tongue, 0.20 mm/face, 5.5 mm seam wall, 2.3 mm left behind the groove, 31 mm of engagement, dropped in from above. This coupon keeps the clearance and the “glue in a groove” idea, scaled to 20 mm stock.',
      '<b>Watch.</b> Slider the tongue thicker than the stock minus 2 mm and the cheeks vanish — the readout goes red. At <code>clr = 0</code> the faces touch; they never cross.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / tongue and groove',
      title: 'Tongue and groove',
      blurb: 'Two boards meeting on an edge, located by a ridge in a matching slot — or by a separate strip (a <b>loose spline</b>) in grooves on both boards. The joint lines the panel up and takes shear along the seam. It is not a lock against being pulled apart unless it is glued. Turn it, then pull the explode slider to slide the tongue out of the groove.',
      meta: [
        ['Family', 'A1-06 / A2-14 · integral T&G and loose spline'],
        ['Takes', 'alignment, in-plane shear'],
        ['Does not take', 'tension across the seam, unless glued'],
        ['Coupon', '20 × 40 × 70 mm · 0.20 mm per face']
      ],
      how: [
        '<b>What it is for.</b> Flooring, panelling, any run of boards that must stay in plane, and printed kits whose parts have to close a ring on themselves. The tongue stops the seam stepping; the long faces are the glue area.',
        '<b>Two ways to cut it.</b> Integral: one board grows the tongue, the other takes the groove. Loose spline: both boards get a groove and a third strip fills both — useful when you would rather groove than leave a thin tongue on a printed part.',
        '<b>Putting it together.</b> A through groove assembles by sliding along its length. Integral Explode follows that slide. For the loose spline, stage 0 separates the boards across the seam; stage 1 lifts the spline clear of their roofs. The opening is drawn as real walls around a void, so you can see through the groove from the end.',
        '<b>Cutting and printing.</b> In pine, keep about a third of the thickness as tongue and several millimetres of wall behind the groove or the cheek splits. In PETG, print each board on its face so the tongue is a wall of roads, not a hook across layers.',
        '<b>Colour.</b> Tongue board, groove board and — when the loose-spline preset is on — the spline, each in their own colour. Two colours if you print the integral pair.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      {
        type: 'choice', key: 'seam', label: 'Seam',
        options: [
          { label: 'integral T&G', set: { kind: 0 } },
          { label: 'loose spline', set: { kind: 1 } }
        ],
        custom: 'custom', affects: 'all',
        note: 'Integral grows the tongue on board A. Loose spline grooves both boards and adds a third piece — the print-friendly variant.'
      },
      { key: 'stock_t', label: 'Stock thickness', min: 12, max: 30, step: 0.5, unit: ' mm', affects: 'all', note: 'Panel thickness. Cheeks are (thickness − tongue − 2·clearance) / 2.' },
      { key: 'stock_w', label: 'Board width', min: 20, max: 60, step: 1, unit: ' mm', affects: 'all', note: 'Distance from the seam to the far edge. Wall behind the groove shrinks as the tongue stands proud.' },
      { key: 'stock_l', label: 'Board length', min: 40, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Along the groove — the slide axis, and the glue length.' },
      { key: 'tongue_t', label: 'Tongue thickness', min: 3, max: 16, step: 0.5, unit: ' mm', affects: 'all', note: 'Through the panel. About ⅓ of stock is the usual rule; thicker eats the cheeks.' },
      { key: 'tongue_p', label: 'Tongue projection', min: 2, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tongue stands proud. Deeper is more glue and a thinner wall behind the groove.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr on the cheeks, + clr at the groove floor. At 0 the faces touch, never cross.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the joint apart on screen. Changes nothing about the part. Explode does the same along the real slide.' }
    ],
    derive, readouts, pieces,
    counts: (P, D) => ({ 3: D.integral ? 0 : 1 }),
    parts: [
      { n: 1, name: 'board A', dims: 'tongue or groove, by preset', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'board B', dims: 'groove', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'spline', dims: 'loose key, spline preset only', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [P.stock_l / 2, 0, P.stock_t / 2], span: Math.max(P.stock_l, P.stock_w * 2) + 36, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 280 168'
  });
})();
