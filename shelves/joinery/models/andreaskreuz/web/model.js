// M56 andreaskreuz — INDEX A4-25. de. Andreaskreuz; no. andreaskors.
// Frame 80 outer, 8×12 members; 8-wide diagonals half-lapped at the crossing.
// Notch along the brace = bw + 2·clr (brace-local); nF = (bw/2+clr)/√2.
// Load: racking in XY both ways; each brace a strut; lap seat A floor / B ceiling.
// Defaults: inner 64; brace end 29.17; notch 8.40; rem 6.00; clr 0.20/face.
// Stages: braces 1 (unstack ±z), frame 2 (opens). Coupon does not tenon corners.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { outer: 80, mw: 8, t: 12, bw: 8, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function para(x0, y0, x1, y1, hw) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * hw, ny = dx / L * hw;
    return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]];
  }

  function derive(P) {
    const c = P.clr, ih = (P.outer - 2 * P.mw) / 2, hw = P.bw / 2, rem = P.t / 2;
    const a = ih - P.bw / (2 * Math.SQRT2);
    const nLen = P.bw + 2 * c, nF = (P.bw / 2 + c) / Math.SQRT2;
    const over = rem < 0.05 || a < 0.05 || nF >= a - 0.05 || P.mw * 2 >= P.outer - 2 ||
      P.bw >= P.outer - 2 * P.mw || ih < 0.05;
    return {
      ih, hw, rem, a, nLen, nF,
      aPts: para(-a, -a, a, a, hw),
      aHornN: para(-a, -a, -nF, -nF, hw),
      aHornP: para(nF, nF, a, a, hw),
      bPts: para(-a, a, a, -a, hw),
      bHornN: para(-a, a, -nF, nF, hw),
      bHornP: para(nF, -nF, a, -a, hw),
      glue: P.bw * P.bw,
      fit: P.bw <= nLen - 2 * c + 1e-9,
      thin: rem < 3 || P.mw < 3,
      over, assembles: '−z — brace B drops onto A at the crossing; frame stays'
    };
  }

  function frameGeos(P, which) {
    const g = [], O = P.outer, h = O / 2, m = P.mw, t = P.t;
    if (which === 0) add(g, O, m, t, -h, -h, 0);
    if (which === 1) add(g, O, m, t, -h, h - m, 0);
    if (which === 2) add(g, m, O - 2 * m, t, -h, -h + m, 0);
    if (which === 3) add(g, m, O - 2 * m, t, h - m, -h + m, 0);
    return g;
  }
  function braceA(P, D) {
    const g = [];
    if (D.rem >= 0.05) g.push(A.extrude(A.poly(D.aPts), D.rem, 0));
    if (D.rem >= 0.05) {
      g.push(A.extrude(A.poly(D.aHornN), D.rem, D.rem));
      g.push(A.extrude(A.poly(D.aHornP), D.rem, D.rem));
    }
    return g;
  }
  function braceB(P, D) {
    const g = [];
    if (D.rem >= 0.05) g.push(A.extrude(A.poly(D.bPts), D.rem, D.rem));
    if (D.rem >= 0.05) {
      g.push(A.extrude(A.poly(D.bHornN), D.rem, 0));
      g.push(A.extrude(A.poly(D.bHornP), D.rem, 0));
    }
    return g;
  }

  function pieces(P, D) {
    const e = 18;
    return [
      { part: 1, tag: 'bottom rail', geos: frameGeos(P, 0), at: [0, 0, 0], stage: 2, explode: [0, -e, 0] },
      { part: 1, tag: 'top rail', geos: frameGeos(P, 1), at: [0, 0, 0], stage: 2, explode: [0, e, 0] },
      { part: 1, tag: 'left stile', geos: frameGeos(P, 2), at: [0, 0, 0], stage: 2, explode: [-e, 0, 0] },
      { part: 1, tag: 'right stile', geos: frameGeos(P, 3), at: [0, 0, 0], stage: 2, explode: [e, 0, 0] },
      { part: 2, tag: 'brace A', geos: braceA(P, D), at: [0, 0, 0], stage: 1, explode: [0, 0, -14] },
      { part: 3, tag: 'brace B', geos: braceB(P, D), at: [0, 0, P.open], stage: 1, explode: [0, 0, 28] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Inner opening', (2 * D.ih).toFixed(1) + ' mm square', D.over ? 'warn' : 'ok'],
      ['Brace / notch along brace', P.bw.toFixed(2) + ' / ' + D.nLen.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Remaining cheek (half-lap)', mm(D.rem), D.thin || D.over ? 'warn' : 'ok'],
      ['Brace end (centreline)', mm(D.a), D.a < 8 || D.over ? 'warn' : 'ok'],
      ['Crossing floor', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    svg.setAttribute('viewBox', '0 0 320 168');
    const k = 130 / P.outer, px = 90, py = 88;
    const Pxy = (x, y) => [px + x * k, py - y * k];
    const r = (x, y, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      const p = Pxy(x, y + h);
      return `<rect x="${p[0]}" y="${p[1]}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const poly = (pts, tok) =>
      `<polygon points="${pts.map(p => Pxy(p[0], p[1]).join(',')).join(' ')}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    const h = P.outer / 2, m = P.mw, ih = D.ih;
    const ax = px + 118, ay = 88;
    svg.innerHTML = `<g>
      ${r(-h, -h, P.outer, m, '--p3')}
      ${r(-h, h - m, P.outer, m, '--p3')}
      ${r(-h, -ih, m, 2 * ih, '--p3')}
      ${r(h - m, -ih, m, 2 * ih, '--p3')}
      ${poly(D.aPts, '--p4')}
      ${poly(D.bPts, '--p5')}
      <path d="M${ax} ${ay - 28} L${ax + 22} ${ay - 10} M${ax} ${ay + 28} L${ax + 22} ${ay + 10}" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <path d="M${ax + 22} ${ay - 10} m-6,-2 l6,2 l-2,6 M${ax + 22} ${ay + 10} m-6,2 l6,-2 l-2,-6" fill="none" stroke="var(--ink)" stroke-width="1.1"/>
      <text x="${ax + 28}" y="${ay}" font-size="8" font-family="var(--f-mono)" fill="var(--ink)">racking both ways</text>
      <text x="90" y="14" font-size="9" font-family="var(--f-mono)" fill="var(--muted)" text-anchor="middle">PLAN · Andreaskreuz</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">inner ${ (2 * D.ih).toFixed(0) } · notch ${D.nLen.toFixed(2)} · rem ${D.rem.toFixed(1)} · clr ${P.clr.toFixed(2)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / andreaskreuz',
    title: 'Andreaskreuz',
    blurb: '<b>Andreaskreuz</b> (de.; no. <b>andreaskors</b>) — St Andrew’s cross: a rectangular frame with two diagonal braces half-lapped where they cross. Racking both ways. Frame red, brace A white, brace B green. The name is the traditional trade term as used in the catalogue.',
    meta: [['Catalogue', 'A4-25'], ['Coupon', '80 mm outer · members 8 × 12'], ['Crossing', 'half-lap · brace 8 mm'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Racking in the plane of the panel, both ways. Each brace is a strut on one diagonal; the cross is why a single Strebe is not enough. The half-lap is the seat at the crossing — A’s floor, B’s ceiling. It does not take tension along a brace (a tenon into the corner would), and it is not an out-of-plane lock.',
      '<b>How it goes together.</b> Frame butted (rails full width, stiles between). Drop A, drop B onto A at the crossing. Explode unstacks the lap first, then opens the frame. Brace ends touch the inner faces; a house tenons them into the corners — this coupon does not.',
      '<b>Pine.</b> Table saw the half-lap; the crossing is the same cut as a cross-lap, at 45°. Keep the remaining cheek. Grain along each member; the lap is short grain at the notch.',
      '<b>PETG.</b> 0.20 mm/face on the crossing cheeks. Print each brace on its remaining cheek, notch up, so the horns are walls. Print the frame on the wide face. Remaining under 3 mm peels.',
      '<b>Colour.</b> Frame <code>--p3</code> → Overture red PETG × 4. Brace A <code>--p4</code> → Overture white. Brace B <code>--p5</code> → Overture green — the third spool is the other diagonal.',
      '<b>Name.</b> de. Andreaskreuz; no. andreaskors (St Andrew’s cross). Traditional trade term as used in the catalogue for X-bracing in a Fachwerk panel or a stave-church gallery; not read off a glossary page in this file. At <code>clr = 0</code> crossing cheeks touch.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / andreaskreuz',
      title: 'Andreaskreuz — St Andrew’s cross',
      blurb: 'A rectangular frame with two diagonals that cross in the middle, each notched halfway so they sit in one plane. One brace stops the panel racking one way; the other stops it the other way. German <b>Andreaskreuz</b>, Norwegian <b>andreaskors</b> — St Andrew’s cross. The name is the traditional trade term as used in the catalogue. Turn it, then explode — the upper brace lifts off the lower one.',
      meta: [['Joint', 'Andreaskreuz / andreaskors · X bracing'], ['Takes', 'racking in the plane, both ways'], ['Does not take', 'tension along a brace; out-of-plane load'], ['Coupon', '80 mm frame · 8 mm braces · half-lap crossing']],
      how: [
        '<b>What it is for.</b> A panel that must not parallelogram. A single diagonal is a one-way strut; the cross is both ways. Fachwerk infill, gallery fronts, a gate.',
        '<b>The name.</b> German Andreaskreuz, Norwegian andreaskors. Traditional trade term as used in the catalogue; not verified here against a particular glossary page.',
        '<b>Putting it together.</b> The frame stands. The lower brace drops in, then the upper brace drops onto it at the crossing. Explode on this page unstacks that lap, then opens the frame.',
        '<b>Cutting and printing.</b> In pine the crossing is a half-lap at 45°. Printed: each brace on its remaining cheek so the notch is a wall of plastic. This coupon’s braces bear on the inner faces; a house would tenon them into the corners.',
        '<b>Colour.</b> Frame one colour, each brace its own — the crossing is the seam you can read. The arrows on the drawing are the racking.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'outer', label: 'Frame outer', min: 64, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Square outside. Inner is this minus two member widths. Brace ends follow the inner faces.' },
      { key: 'mw', label: 'Member width', min: 6, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Frame rails and stiles in plan. Wider eats the opening the braces sit in.' },
      { key: 't', label: 'Thickness', min: 8, max: 18, step: 1, unit: ' mm', affects: 'all', note: 'Frame and both braces. Half-lap remaining is half of this. Flush on both faces.' },
      { key: 'bw', label: 'Brace width', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Diagonal bar. Crossing notch along the brace is this + 2·clr. Wider eats the horns.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'On the crossing cheeks along the brace (2·clr). At 0 the faces touch. Floors of the lap meet.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts brace B on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Frame and braces',
    parts: [
      { n: 1, name: 'frame', dims: 'four members · butted corners', qty: 4, status: 'design', tok: '--p3' },
      { n: 2, name: 'brace A', dims: 'main diagonal · remaining below · notch from above', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'brace B', dims: 'counter diagonal · remaining above · notch from below', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P) => ({ center: [0, 0, P.t / 2], span: P.outer + 36, theta: -0.45, phi: 1.15 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
